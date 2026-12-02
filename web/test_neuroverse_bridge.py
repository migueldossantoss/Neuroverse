import importlib.util
import json
import threading
import unittest
import urllib.request
import urllib.error
from unittest.mock import patch
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

spec = importlib.util.spec_from_file_location("bridge", Path(__file__).with_name("neuroverse-bridge.py"))
bridge = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bridge)

class FakeOllama(BaseHTTPRequestHandler):
    def log_message(self, *args): pass
    def do_GET(self):
        data = {"models": [{"name":"qwen2.5-coder:7b"},{"name":"external:cloud"},{"name":"other:7b"}]} if self.path == "/api/tags" else {"models":[{"name":"qwen2.5-coder:7b","size":100,"size_vram":50}]}
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
    def do_POST(self):
        payload = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        assert self.path == "/api/chat" and payload["stream"] is True
        assert payload["messages"][-1]["content"] == "teste"
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"message":{"content":"Resposta "},"done":false}\n{"message":{"content":"local"},"done":true}\n')

class BridgeTests(unittest.TestCase):
    def setUp(self):
        self.mock = ThreadingHTTPServer(("127.0.0.1",0), FakeOllama)
        self.mock.daemon_threads = True
        self.ollama = patch.object(bridge,"UPSTREAM","http://127.0.0.1:"+str(self.mock.server_port))
        self.ollama.start()
        self.server = bridge.Bridge(("127.0.0.1",0),"x"*43,["qwen2.5-coder:7b"])
        for srv in (self.mock,self.server):
            threading.Thread(target=srv.serve_forever,daemon=True).start()
        self.url = "http://127.0.0.1:"+str(self.server.server_port)
    def tearDown(self):
        for srv in (self.server,self.mock):
            srv.shutdown()
            srv.server_close()
        self.ollama.stop()
    def request(self,path,origin=bridge.ORIGIN,token="x"*43,body=None,method=None,headers=None):
        h={"Origin":origin,"Authorization":"Bearer "+token,"Content-Type":"application/json"}
        h.update(headers or {})
        req=urllib.request.Request(self.url+path,data=None if body is None else json.dumps(body).encode(),headers=h,method=method)
        try: return urllib.request.urlopen(req,timeout=15)
        except urllib.error.HTTPError as e: return e
    def test_security(self):
        for kwargs in ({"origin":"https://evil.example"},{"token":"wrong"},{"headers":{"Host":"evil.example"}}):
            with self.request("/status",**kwargs) as res:
                self.assertEqual(res.status,403)
        with self.request("/status",method="OPTIONS",headers={"Access-Control-Request-Method":"GET","Access-Control-Request-Headers":"authorization"}) as res:
            self.assertEqual(res.status,204)
            self.assertEqual(res.headers["Access-Control-Allow-Origin"],bridge.ORIGIN)
        with self.request("/status",origin="https://evil.example",method="OPTIONS") as res:
            self.assertEqual(res.status,403)
            self.assertIsNone(res.headers.get("Access-Control-Allow-Origin"))
    def test_status_chat(self):
        with self.request("/status") as res:
            data=json.load(res)
            self.assertEqual(data["models"],["qwen2.5-coder:7b"])
        body={"model":"qwen2.5-coder:7b","messages":[{"role":"user","content":"teste"}]}
        with self.request("/chat",body=body) as res:
            self.assertEqual(res.status,200)
            lines=[json.loads(x) for x in res]
            self.assertEqual("".join(x.get("delta","") for x in lines),"Resposta local")
            self.assertTrue(lines[-1]["done"])
        for invalid in ({**body,"model":"other:7b"},{**body,"messages":[{"role":"system","content":"teste"}]},{**body,"url":"http://example.com"}):
            with self.request("/chat",body=invalid) as res: self.assertEqual(res.status,400)

if __name__ == "__main__":
    unittest.main()
