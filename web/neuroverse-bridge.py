#!/usr/bin/env python3
"""Ponte local Neuroverse: Python 3, sem dependências externas."""
import argparse
import hmac
import json
import os
import re
import secrets
import socket
import subprocess
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ORIGIN = "https://neuroverse-d2lw.onrender.com"
HOST = "127.0.0.1"
PORT = 8765
UPSTREAM = "http://127.0.0.1:11434"
MAX_BODY = 64000
MAX_OUTPUT = 50000
MODEL_RE = re.compile(r"[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+)?")

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise RuntimeError("Redirecionamento recusado.")

OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())

def allowed_model(name):
    return isinstance(name, str) and MODEL_RE.fullmatch(name) and "cloud" not in name.lower()

def upstream(path, payload=None, timeout=10):
    if path not in ("/api/tags", "/api/ps", "/api/chat"):
        raise ValueError("Rota inválida")
    data = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(UPSTREAM + path, data=data, headers={"Content-Type": "application/json"})
    return OPENER.open(req, timeout=timeout)

def query(path):
    with upstream(path) as res:
        data = res.read(1000001)
    if len(data) > 1000000:
        raise ValueError("Resposta grande demais")
    return json.loads(data)

def local_models(allowlist):
    return sorted({m["name"] for m in query("/api/tags").get("models", [])
                   if isinstance(m, dict) and allowed_model(m.get("name"))
                   and m["name"] in allowlist and not m.get("remote_host") and not m.get("remote_model")})

def validate_chat(obj, models):
    if not isinstance(obj, dict) or set(obj) != {"model", "messages"}:
        raise ValueError("Solicitação inválida.")
    if not isinstance(obj["model"], str) or obj["model"] not in models:
        raise ValueError("Modelo não autorizado ou não instalado.")
    msgs = obj["messages"]
    if not isinstance(msgs, list) or not 1 <= len(msgs) <= 15 or len(msgs) % 2 != 1:
        raise ValueError("Histórico inválido.")
    total = 0
    for i, m in enumerate(msgs):
        if not isinstance(m, dict) or set(m) != {"role", "content"}:
            raise ValueError("Mensagem inválida.")
        if m["role"] != ("user" if i % 2 == 0 else "assistant") or not isinstance(m["content"], str):
            raise ValueError("Mensagem inválida.")
        if not m["content"].strip() or len(m["content"]) > 16000:
            raise ValueError("Mensagem vazia ou longa demais.")
        total += len(m["content"])
    if total > 24000:
        raise ValueError("Histórico longo demais.")
    return {"model": obj["model"], "stream": True,
            "messages": [{"role": "system", "content":
              "Assistente científico em português brasileiro. Diferencie fatos e hipóteses, não invente referências nem resultados. Indique limitações e verificações. Não execute ações externas."}] + msgs,
            "options": {"num_ctx": 4096, "num_predict": 1024}}

def machine_status(allowlist):
    models = local_models(allowlist)
    loaded = []
    for m in query("/api/ps").get("models", []):
        if isinstance(m, dict) and m.get("name") in models:
            size, vram = m.get("size", 0), m.get("size_vram", 0)
            if type(size) is int and type(vram) is int and 0 <= vram <= size:
                loaded.append({"name": m["name"], "size": size, "vram": vram})
    ram = {}
    try:
        with open("/proc/meminfo", encoding="ascii") as f:
            for line in f:
                if line.startswith(("MemTotal:", "MemAvailable:")):
                    k, v = line.split(":", 1)
                    ram[k] = int(v.split()[0]) * 1024
    except (OSError, ValueError):
        pass
    gpu = []
    try:
        result = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.used,memory.total,utilization.gpu,temperature.gpu",
            "--format=csv,noheader,nounits"], capture_output=True, text=True, timeout=4, check=True)
        for line in result.stdout.splitlines()[:8]:
            name, used, total, util, temp = [s.strip() for s in line.split(",")]
            gpu.append({"name": name, "used_mib": int(used), "total_mib": int(total),
                        "util_pct": int(util), "temp_c": int(temp)})
    except (OSError, ValueError, subprocess.SubprocessError):
        pass
    return {"models": models, "loaded": loaded, "ram": ram, "gpu": gpu, "cpu_count": os.cpu_count()}

class Bridge(ThreadingHTTPServer):
    daemon_threads = True
    def __init__(self, address, token, models, origin=ORIGIN):
        self.token = token
        self.models = frozenset(models)
        self.origin = origin
        self.chat_lock = threading.Lock()
        super().__init__(address, Handler)
    def get_request(self):
        sock, addr = super().get_request()
        sock.settimeout(15)
        return sock, addr

class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"
    def log_message(self, *args):
        pass
    def trusted_origin(self):
        return (self.client_address[0] == HOST and self.headers.get_all("Host") ==
                [HOST + ":" + str(self.server.server_port)] and
                self.headers.get_all("Origin") == [self.server.origin])
    def authorized(self):
        headers = self.headers.get_all("Authorization") or []
        return self.trusted_origin() and len(headers) == 1 and hmac.compare_digest(
            headers[0], "Bearer " + self.server.token)
    def headers_for(self, status, content_type, length=None):
        self.send_response(status)
        if self.trusted_origin():
            self.send_header("Access-Control-Allow-Origin", self.server.origin)
            self.send_header("Vary", "Origin")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Type", content_type)
        if length is not None:
            self.send_header("Content-Length", str(length))
        self.end_headers()
    def reply(self, status, obj):
        data = json.dumps(obj, ensure_ascii=False).encode()
        self.headers_for(status, "application/json; charset=utf-8", len(data))
        self.wfile.write(data)
    def do_OPTIONS(self):
        if not self.trusted_origin() or self.path not in ("/status", "/chat"):
            return self.reply(403, {"error": "Origem recusada."})
        expected = "GET" if self.path == "/status" else "POST"
        requested = {x.strip().lower() for x in self.headers.get("Access-Control-Request-Headers", "").split(",") if x.strip()}
        if self.headers.get("Access-Control-Request-Method") != expected or not requested <= {"authorization", "content-type"}:
            return self.reply(403, {"error": "Preflight recusado."})
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", self.server.origin)
        self.send_header("Access-Control-Allow-Methods", expected)
        self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        if self.headers.get("Access-Control-Request-Private-Network") == "true":
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Vary", "Origin, Access-Control-Request-Method, Access-Control-Request-Headers")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
    def do_GET(self):
        if not self.authorized():
            return self.reply(403, {"error": "Acesso recusado."})
        if self.path != "/status":
            return self.reply(404, {"error": "Rota inválida."})
        try:
            self.reply(200, machine_status(self.server.models))
        except Exception:
            self.reply(503, {"error": "Ollama indisponível."})
    def do_POST(self):
        if not self.authorized():
            return self.reply(403, {"error": "Acesso recusado."})
        if self.path != "/chat":
            return self.reply(404, {"error": "Rota inválida."})
        if self.headers.get("Transfer-Encoding") or self.headers.get_content_type() != "application/json":
            return self.reply(415, {"error": "Envie JSON."})
        lengths = self.headers.get_all("Content-Length") or []
        if len(lengths) != 1 or not lengths[0].isdigit() or not 1 <= int(lengths[0]) <= MAX_BODY:
            return self.reply(413, {"error": "Solicitação grande ou inválida."})
        if not self.server.chat_lock.acquire(blocking=False):
            return self.reply(429, {"error": "Já existe uma geração em andamento."})
        try:
            try:
                obj = json.loads(self.rfile.read(int(lengths[0])))
                payload = validate_chat(obj, local_models(self.server.models))
            except (ValueError, TypeError):
                return self.reply(400, {"error": "Modelo ou histórico inválido."})
            except Exception:
                return self.reply(503, {"error": "Ollama indisponível."})
            try:
                upstream_response = upstream("/api/chat", payload, timeout=180)
            except Exception:
                return self.reply(503, {"error": "Não foi possível iniciar a geração local."})
            with upstream_response as source:
                self.headers_for(200, "application/x-ndjson; charset=utf-8")
                def emit(obj):
                    self.wfile.write((json.dumps(obj, ensure_ascii=False) + "\n").encode())
                    self.wfile.flush()
                used = 0
                deadline = time.monotonic() + 300
                try:
                    while time.monotonic() < deadline:
                        line = source.readline(65537)
                        if not line or len(line) > 65536:
                            break
                        obj = json.loads(line)
                        if obj.get("error"):
                            break
                        content = obj.get("message", {}).get("content", "")
                        if not isinstance(content, str):
                            break
                        used += len(content.encode("utf-8"))
                        if used > MAX_OUTPUT:
                            break
                        if content:
                            emit({"delta": content})
                        if obj.get("done") is True:
                            emit({"done": True, "reason": str(obj.get("done_reason", ""))[:50]})
                            return
                    emit({"error": "Resposta interrompida ou limite atingido."})
                except (BrokenPipeError, ConnectionResetError, socket.timeout):
                    return
                except Exception:
                    try:
                        emit({"error": "Falha na geração local."})
                    except OSError:
                        pass
        finally:
            self.server.chat_lock.release()

def main():
    p = argparse.ArgumentParser(description="Ponte local, sem acesso pela rede.")
    p.add_argument("--model", action="append", help="Modelo instalado autorizado; repita para vários.")
    args = p.parse_args()
    models = args.model or ["qwen2.5-coder:7b"]
    if any(not allowed_model(m) for m in models):
        p.error("Use apenas nomes de modelos locais, sem modelos cloud.")
    token = secrets.token_urlsafe(32)
    with Bridge((HOST, PORT), token, models) as server:
        print("Neuroverse — ponte local em 127.0.0.1:8765", flush=True)
        print("Código de conexão (não compartilhe): " + token, flush=True)
        print("Cole o código no perfil privado. Ctrl+C encerra e invalida o código.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nPonte encerrada.")

if __name__ == "__main__":
    main()
