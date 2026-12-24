package com.myshelf.gurefinery;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;

public class MainActivity extends Activity {
  private ValueCallback<Uri[]> chooser;
  private Uri photo;
  private String backup;
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    WebView web = new WebView(this);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.setWebViewClient(new WebViewClient() {
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!"appassets.androidplatform.net".equals(u.getHost())) return null;
        String p = u.getPath().substring(1);
        String type = p.endsWith(".js") ? "text/javascript" : p.endsWith(".html") ? "text/html" : p.endsWith(".wasm") ? "application/wasm" : "application/octet-stream";
        try { return new WebResourceResponse(type, type.startsWith("text") ? "UTF-8" : null, getAssets().open(p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0])); }
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (chooser != null) chooser.onReceiveValue(null);
        chooser = cb;
        photo = null;
        try {
          Intent i;
          if (p.isCaptureEnabled()) {
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Images.Media.DISPLAY_NAME, "shelf-" + System.currentTimeMillis() + ".jpg");
            cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            photo = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
            i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo);
            i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
          } else {
            i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE);
            String[] t = p.getAcceptTypes();
            i.setType(t.length > 0 && t[0].startsWith("image") ? "image/*" : "*/*");
          }
          startActivityForResult(i, 1);
          return true;
        } catch (Exception e) {
          chooser = null;
          toast("No app available for that");
          return false;
        }
      }
    });
    web.addJavascriptInterface(new Object() {
      @JavascriptInterface public void copy(String text) {
        ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("prompt", text));
      }
      @JavascriptInterface public void save(final String json) {
        runOnUiThread(new Runnable() { public void run() {
          backup = json;
          Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
          i.setType("application/json");
          i.putExtra(Intent.EXTRA_TITLE, "myriad-scroll-gu-backup.json");
          startActivityForResult(i, 2);
        }});
      }
    }, "Android");
    setContentView(web);
    web.loadUrl("https://appassets.androidplatform.net/index.html");
  }
  private void toast(String m) { Toast.makeText(this, m, Toast.LENGTH_LONG).show(); }
  protected void onActivityResult(int code, int result, Intent data) {
    if (code == 1 && chooser != null) {
      Uri u = null;
      if (result == RESULT_OK) u = photo != null ? photo : data != null ? data.getData() : null;
      else if (photo != null) getContentResolver().delete(photo, null, null);
      chooser.onReceiveValue(u == null ? null : new Uri[]{u});
      chooser = null;
      photo = null;
    } else if (code == 2 && result == RESULT_OK && data != null && backup != null) {
      try (OutputStream o = getContentResolver().openOutputStream(data.getData(), "wt")) {
        o.write(backup.getBytes("UTF-8"));
        toast("Backup saved");
      } catch (Exception e) { toast("Backup failed. Please try again."); }
    }
  }
}
