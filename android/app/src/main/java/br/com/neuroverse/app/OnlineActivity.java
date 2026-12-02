package br.com.neuroverse.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.browser.customtabs.CustomTabColorSchemeParams;

/**
 * Opens the current deployed HTTPS site in the user's browser context.
 * The legacy offline WebView and its storage are separate and never load remote JS.
 */
public final class OnlineActivity extends Activity {
 private static final String HOST="neuroverse-d2lw.onrender.com";
 private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
 @Override public void onCreate(Bundle saved){
  super.onCreate(saved);
  ScrollView scroll=new ScrollView(this);
  LinearLayout panel=new LinearLayout(this);
  panel.setOrientation(LinearLayout.VERTICAL);panel.setGravity(Gravity.CENTER_HORIZONTAL);
  panel.setPadding(dp(24),dp(32),dp(24),dp(32));panel.setBackgroundColor(Color.rgb(12,19,32));
  TextView title=new TextView(this);title.setText("Neuroverse");title.setTextSize(30);title.setTextColor(Color.rgb(120,221,199));panel.addView(title);
  TextView text=new TextView(this);text.setText("A versão online é carregada diretamente do servidor. As atualizações do site ficam disponíveis ao reabrir ou atualizar a página. Seus registros antigos continuam no modo local.");text.setTextSize(16);text.setTextColor(Color.rgb(230,237,246));text.setPadding(0,dp(16),0,dp(16));panel.addView(text);
  addButton(panel,"Abrir Neuroverse online",this::openOnline);
  addButton(panel,"Abrir registros locais antigos",()->new AlertDialog.Builder(this).setTitle("Modo local antigo").setMessage("Esta área mantém os registros salvos no aplicativo anterior. Ela não é sincronizada automaticamente com o navegador. Exporte seus dados antes de desinstalar ou trocar a assinatura do APK.").setNegativeButton("Cancelar",null).setPositiveButton("Abrir modo local",(d,w)->startActivity(new Intent(this,MainActivity.class))).show());
  scroll.addView(panel,new ScrollView.LayoutParams(-1,-2));setContentView(scroll);
  if(saved==null)openOnline();
 }
 private void addButton(LinearLayout panel,String label,Runnable action){
  Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setMinHeight(dp(48));b.setOnClickListener(v->action.run());LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.WRAP_CONTENT);lp.topMargin=dp(10);panel.addView(b,lp);
 }
 private void openOnline(){
  Uri uri=Uri.parse(BuildConfig.CLOUD_URL);
  if(!"https".equals(uri.getScheme())||!HOST.equals(uri.getHost())||uri.getUserInfo()!=null||uri.getPort()!=-1){showFailure();return;}
  Uri target=uri.buildUpon().appendQueryParameter("app","android").build();
  try {
   CustomTabColorSchemeParams colors=new CustomTabColorSchemeParams.Builder().setToolbarColor(Color.rgb(12,19,32)).build();
   new CustomTabsIntent.Builder().setDefaultColorSchemeParams(colors).setShowTitle(true).build().launchUrl(this,target);
  } catch(Exception e){
   try{startActivity(new Intent(Intent.ACTION_VIEW,target));}catch(Exception ignored){showFailure();}
  }
 }
 private void showFailure(){new AlertDialog.Builder(this).setTitle("Conexão indisponível").setMessage("Abra https://neuroverse-d2lw.onrender.com em um navegador compatível ou use os registros locais antigos.").setPositiveButton("OK",null).show();}
}
