package fr.lvo.mobile;
import android.app.Activity;import android.content.Intent;import android.content.res.AssetFileDescriptor;import android.net.Uri;import android.os.*;import android.view.*;import android.webkit.*;import android.widget.Toast;
import java.io.*;import java.util.*;
/** Lille Ville Ouverte pour téléphone Android : affiche en plein écran le jeu contenu dans l'application. Aucune autorisation, aucun accès à internet. */
public class Jeu extends Activity{
 private static final String HOTE="appassets.androidplatform.net";private WebView vue;private long retour;
 @Override protected void onCreate(Bundle b){super.onCreate(b);Window w=getWindow();w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);w.getDecorView().setBackgroundColor(0xff0d1216);
  if(Build.VERSION.SDK_INT>=28)try{WindowManager.LayoutParams p=w.getAttributes();p.getClass().getField("layoutInDisplayCutoutMode").setInt(p,1);w.setAttributes(p);}catch(Exception e){}
  vue=new WebView(this);vue.setBackgroundColor(0xff0d1216);vue.setOverScrollMode(View.OVER_SCROLL_NEVER);WebSettings s=vue.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setTextZoom(100);
  vue.setWebChromeClient(new WebChromeClient());vue.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){Uri u=r.getUrl();return HOTE.equals(u.getHost())?fichier(u.getPath()):null;}
   @Override public boolean shouldOverrideUrlLoading(WebView v,String a){if(HOTE.equals(Uri.parse(a).getHost()))return false;try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(a)));}catch(Exception e){}return true;}});
  setContentView(vue);plein();vue.loadUrl("https://"+HOTE+"/jeu/index.html");}
 private static String type(String c){if(c.endsWith(".html"))return"text/html";if(c.endsWith(".js"))return"text/javascript";if(c.endsWith(".webp"))return"image/webp";if(c.endsWith(".png"))return"image/png";return"application/octet-stream";}
 private WebResourceResponse fichier(String c){Map<String,String>h=new HashMap<String,String>();try{if(c==null||c.contains(".."))throw new FileNotFoundException();AssetFileDescriptor d=getAssets().openFd(c.substring(1));h.put("Content-Length",String.valueOf(d.getLength()));h.put("Cache-Control","no-store");String t=type(c);return new WebResourceResponse(t,t.startsWith("text")?"utf-8":null,200,"OK",h,d.createInputStream());}
  catch(IOException e){return new WebResourceResponse("text/plain","utf-8",404,"Absent",h,new ByteArrayInputStream(new byte[0]));}}
 private void plein(){vue.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
 private void menu(){vue.evaluateJavascript("window.__retour&&window.__retour()",null);}
 @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)plein();}
 @Override protected void onPause(){menu();vue.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();vue.onResume();plein();}
 @Override public void onBackPressed(){long t=SystemClock.uptimeMillis();if(t-retour<2500){finish();return;}retour=t;menu();Toast.makeText(this,"Appuie encore sur Retour pour quitter",Toast.LENGTH_SHORT).show();}
 @Override protected void onDestroy(){vue.destroy();super.onDestroy();}
}
