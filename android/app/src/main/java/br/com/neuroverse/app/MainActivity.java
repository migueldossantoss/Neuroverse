package br.com.neuroverse.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.os.Bundle;
import android.graphics.Color;
import android.net.Uri;
import android.print.PrintManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.*;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

public final class MainActivity extends Activity {
 private static final String HOME="https://appassets.androidplatform.net/assets/index.html";
 private static final int EXPORT=101;
 private WebView web, printWeb;
 private TextToSpeech tts;
 private boolean ttsReady;
 private String pendingExport;
 @Override public void onCreate(Bundle saved) {
  super.onCreate(saved);
  web=new WebView(this); web.setBackgroundColor(Color.rgb(12,19,32));
  FrameLayout frame=new FrameLayout(this); frame.setBackgroundColor(Color.rgb(16,26,42));
  frame.addView(web,new FrameLayout.LayoutParams(-1,-1)); setContentView(frame);
  if(android.os.Build.VERSION.SDK_INT>=30) {
   getWindow().setDecorFitsSystemWindows(false);
   frame.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets sys=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime()); v.setPadding(sys.left,sys.top,sys.right,sys.bottom); return i;}); frame.requestApplyInsets();
  }
  WebSettings settings=web.getSettings(); settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true); settings.setAllowFileAccess(false); settings.setAllowContentAccess(false); settings.setAllowFileAccessFromFileURLs(false); settings.setAllowUniversalAccessFromFileURLs(false); settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); settings.setSupportMultipleWindows(false); settings.setJavaScriptCanOpenWindowsAutomatically(false);
  WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r){Uri u=r.getUrl(); if("https".equals(u.getScheme())&&"appassets.androidplatform.net".equals(u.getHost())) {WebResourceResponse res=loader.shouldInterceptRequest(u); if(res!=null)return res;} return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",java.util.Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !HOME.equals(r.getUrl().toString());}
  });
  web.setWebChromeClient(new WebChromeClient()); web.addJavascriptInterface(new NativeBridge(),"NeuroverseNative");
  tts=new TextToSpeech(this,status->{ttsReady=status==TextToSpeech.SUCCESS;});
  web.loadUrl(HOME);
 }
 private void message(String s){Toast.makeText(this,s,Toast.LENGTH_SHORT).show();}
 public final class NativeBridge {
  @JavascriptInterface public void openCloud(){runOnUiThread(()->{if(BuildConfig.CLOUD_URL.isEmpty()){message("Configure a URL HTTPS no projeto Android antes de compilar.");return;}try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(BuildConfig.CLOUD_URL)));}catch(Exception e){message("Navegador indisponível.");}});}

  @JavascriptInterface public void copy(String value){runOnUiThread(()->{ClipboardManager c=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE); c.setPrimaryClip(ClipData.newPlainText("Neuroverse",value)); message("Texto copiado.");});}
  @JavascriptInterface public void speak(String value){runOnUiThread(()->{if(!ttsReady||tts==null){message("Leitura em voz alta indisponível.");return;} Voice offline=null; if(tts.getVoices()!=null) for(Voice voice:tts.getVoices()){if(!voice.isNetworkConnectionRequired()&&"pt".equals(voice.getLocale().getLanguage())&&"BR".equals(voice.getLocale().getCountry())){offline=voice;break;}} if(offline==null||tts.setVoice(offline)!=TextToSpeech.SUCCESS){message("Instale uma voz de português brasileiro que funcione offline.");return;} if(tts.speak(value,TextToSpeech.QUEUE_FLUSH,null,"neuroverse-message")==TextToSpeech.ERROR)message("Não foi possível ler a mensagem.");});}
  @JavascriptInterface public void exportJson(String value){runOnUiThread(()->{if(pendingExport!=null)return;if(value.length()>8_000_000){message("Arquivo muito grande.");return;}new AlertDialog.Builder(MainActivity.this).setTitle("Exportar dados pessoais?").setMessage("O arquivo JSON não será criptografado. Escolha um local seguro.").setNegativeButton("Cancelar",null).setPositiveButton("Continuar",(d,w)->{pendingExport=value;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("application/json");i.putExtra(Intent.EXTRA_TITLE,"neuroverse-dados.json");try{startActivityForResult(i,EXPORT);}catch(Exception e){pendingExport=null;message("Seletor de arquivos indisponível.");}}).show();});}
  @JavascriptInterface public void printCard(String value){runOnUiThread(()->{try{JSONObject p=new JSONObject(value);StringBuilder h=new StringBuilder("<html lang='pt-BR'><meta charset='utf-8'><body style='font:18px sans-serif;color:#111'><h1>Minhas necessidades de acessibilidade</h1>");String[][] keys={{"communication","Comunicação"},{"sensory","Estímulos"},{"support","Apoio"},{"boundaries","Limites"}};for(String[] k:keys){String s=p.optString(k[0],"");if(!s.isEmpty())h.append("<h2>").append(k[1]).append("</h2><p style='white-space:pre-wrap'>").append(android.text.TextUtils.htmlEncode(s)).append("</p>");}h.append("</body></html>");if(printWeb!=null)printWeb.destroy();printWeb=new WebView(MainActivity.this);printWeb.setWebViewClient(new WebViewClient(){boolean done=false;@Override public void onPageFinished(WebView v,String url){if(done)return;done=true;PrintManager pm=(PrintManager)getSystemService(PRINT_SERVICE);pm.print("Neuroverse — cartão de apoio",v.createPrintDocumentAdapter("Neuroverse"),null);}});printWeb.loadDataWithBaseURL(null,h.toString(),"text/html","UTF-8",null);}catch(Exception e){message("Não foi possível preparar a impressão.");}});}
 }
 @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request!=EXPORT)return;String value=pendingExport;pendingExport=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&value!=null){try(OutputStream out=getContentResolver().openOutputStream(data.getData())){if(out==null)throw new java.io.IOException();out.write(value.getBytes(StandardCharsets.UTF_8));message("Arquivo exportado.");}catch(Exception e){message("Não foi possível exportar.");}}}
 @Override public void onBackPressed(){web.evaluateJavascript("(()=>{if(document.getElementById('protection').classList.contains('open')){protectClose();return true;}if(document.getElementById('sidebar').classList.contains('open')){document.getElementById('sidebar').classList.remove('open');document.getElementById('menuBtn').setAttribute('aria-expanded','false');return true;}if(current!=='home'){go('home');return true;}return false;})()",result->{if("false".equals(result))finish();});}
 @Override protected void onStop(){super.onStop();if(tts!=null)tts.stop();}
 @Override protected void onDestroy(){if(tts!=null){tts.stop();tts.shutdown();}if(printWeb!=null)printWeb.destroy();if(web!=null){web.removeJavascriptInterface("NeuroverseNative");((ViewGroup)web.getParent()).removeView(web);web.destroy();}super.onDestroy();}
}
