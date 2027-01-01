package it.golfpop.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Il gioco sta tutto negli assets: la WebView lo legge da un indirizzo interno, senza rete. */
public class Gioco extends Activity {
  // dominio riservato da Android per i file interni alle app
  private static final String SITO = "appassets.androidplatform.net";
  private WebView web;
  private ImageView copertina;
  private final long avvio = System.currentTimeMillis();

  @Override protected void onCreate(Bundle stato) {
    super.onCreate(stato);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) try { // usa anche lo spazio accanto alla fotocamera
      WindowManager.LayoutParams p = getWindow().getAttributes();
      WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1);
      getWindow().setAttributes(p);
    } catch (Exception e) { /* resta la fascia nera */ }
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    web.setBackgroundColor(0xff4b3a9a);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Ponte(), "Ponte");
    web.setWebViewClient(new Interno());
    copertina = new ImageView(this);
    copertina.setImageResource(R.drawable.copertina);
    copertina.setScaleType(ImageView.ScaleType.CENTER_CROP);
    FrameLayout tutto = new FrameLayout(this);
    int m = ViewGroup.LayoutParams.MATCH_PARENT;
    tutto.addView(web, new FrameLayout.LayoutParams(m, m));
    tutto.addView(copertina, new FrameLayout.LayoutParams(m, m));
    setContentView(tutto);
    web.loadUrl("https://" + SITO + "/index.html");
    togliCopertina(25000); // se il gioco non risponde, la copertina non resta per sempre
  }

  private void togliCopertina(long fra) {
    web.postDelayed(new Runnable() { public void run() {
      if (copertina == null) return;
      final ImageView c = copertina;
      copertina = null;
      c.animate().alpha(0).setDuration(450).withEndAction(new Runnable() { public void run() {
        ((ViewGroup) c.getParent()).removeView(c);
      } });
    } }, fra);
  }

  public class Ponte {
    @JavascriptInterface public void pronto() {
      togliCopertina(Math.max(0, 2000 - (System.currentTimeMillis() - avvio)));
    }
  }

  private class Interno extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl();
      if (!SITO.equals(u.getHost())) return null;
      String f = u.getPath().substring(1);
      try {
        return new WebResourceResponse(tipo(f), testo(f) ? "utf-8" : null, getAssets().open("gioco/" + f));
      } catch (IOException e) {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Non trovato", null, new ByteArrayInputStream(new byte[0]));
      }
    }
    // i collegamenti esterni (crediti delle mappe) si aprono nel browser
    // senza @Override: il metodo esiste da Android 7, qui si compila con le librerie di Android 6
    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (SITO.equals(r.getUrl().getHost())) return false;
      try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* nessun browser */ }
      return true;
    }
  }

  private static boolean testo(String f) { return !f.endsWith(".woff2"); }
  private static String tipo(String f) {
    return f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : f.endsWith(".html") ? "text/html" : f.endsWith(".woff2") ? "font/woff2" : "text/plain";
  }

  @Override public void onWindowFocusChanged(boolean attiva) {
    super.onWindowFocusChanged(attiva);
    if (attiva) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.__indietro?window.__indietro():0", new ValueCallback<String>() { public void onReceiveValue(String v) {
      if (!"1".equals(v)) moveTaskToBack(true);
    } });
  }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
