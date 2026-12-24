package com.kodofox.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.ViewTreeObserver;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;

import javax.net.ssl.HttpsURLConnection;

/**
 * Kodo on Android: one full-screen web view that shows the copy of src/ packed inside the app, so every lesson
 * works offline. Only those packed files are ever loaded; any other address opens in the phone's browser.
 * host.js is the page's side of this class.
 */
public class MainActivity extends Activity {
    /* A name Google reserves for files packed in an app. Progress is stored under this address: never change it. */
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final String LATEST = "https://api.github.com/repos/cbevss/kodo/releases/latest";
    private static final String APK_SUFFIX = "-android.apk";
    private static final int ASK_EXPORT = 1;
    private static final int ASK_IMPORT = 2;
    private static final int MAX_SAVE = 5000000;
    private static final int MAX_TEXT_ZOOM = 120;
    private static final int MIN_WEBVIEW = 111; /* the first with every CSS feature styles.css uses */

    private final Handler main = new Handler(Looper.getMainLooper());
    private FrameLayout root;
    private WebView web;
    private boolean shown;
    private int exportId;
    private int importId;
    private String exportText;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        /* the page scrolls its own parts; Android's bars would only show over the blank page while it loads */
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        fitToBars();
        holdFirstFrame();
        setUpWeb();
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        web.loadUrl(HOME);
    }

    /* Kodo is drawn by Android System WebView, which the Play Store updates. A very old one cannot draw it properly. */
    private void warnIfWebViewIsOld() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        if (p == null || p.versionName == null || !p.versionName.matches("\\d{1,4}\\..*")) return;
        if (Integer.parseInt(p.versionName.substring(0, p.versionName.indexOf('.'))) >= MIN_WEBVIEW) return;
        new AlertDialog.Builder(this)
            .setTitle("Update needed")
            .setMessage("Kodo needs a newer version of Android System WebView, so some screens may look wrong. You can update it in the Play Store.")
            .setPositiveButton("Open Play Store", (d, b) -> openOutside(Uri.parse("https://play.google.com/store/apps/details?id=" + p.packageName)))
            .setNegativeButton("Not now", null)
            .show();
    }

    private void setUpWeb() {
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        /* follow the phone's font size, up to the point where the lesson screens still fit */
        s.setTextZoom(Math.min(s.getTextZoom(), MAX_TEXT_ZOOM));
        web.addJavascriptInterface(new Host(), "KodoAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return HOST.equals(r.getUrl().getHost()) ? packed(r.getUrl().getPath()) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme())) openOutside(u);
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                /* the phone reclaimed the page's memory: progress is already stored, so start the page again */
                root.removeView(web);
                web.destroy();
                recreate();
                return true;
            }
        });
    }

    /* ---------- the packed files ---------- */

    private WebResourceResponse packed(String path) {
        try {
            if (path == null || path.contains("..")) throw new IOException("bad path");
            InputStream in = getAssets().open("www" + path);
            String type = typeOf(path);
            boolean text = type.startsWith("text/") || type.endsWith("json");
            return new WebResourceResponse(type, text ? "utf-8" : null, in);
        } catch (IOException e) {
            Map<String, String> none = Collections.emptyMap();
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", none, new ByteArrayInputStream(new byte[0]));
        }
    }

    private static String typeOf(String path) {
        String ext = path.substring(path.lastIndexOf('.') + 1);
        switch (ext) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "png": return "image/png";
            case "svg": return "image/svg+xml";
            case "woff": return "font/woff";
            case "woff2": return "font/woff2";
            case "webmanifest": return "application/manifest+json";
            default: return "text/plain";
        }
    }

    private void openOutside(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
        catch (ActivityNotFoundException e) { /* no browser on this phone */ }
    }

    /* ---------- the window ---------- */

    /* Keeps the page clear of the status bar, the navigation bar, a camera cut-out and the keyboard. */
    private void fitToBars() {
        if (Build.VERSION.SDK_INT < 30) return; /* older Android does this by itself */
        getWindow().setDecorFitsSystemWindows(false);
        getWindow().setNavigationBarContrastEnforced(false);
        root.setOnApplyWindowInsetsListener((v, all) -> {
            Insets i = all.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsets.CONSUMED;
        });
    }

    /* The purple start screen stays until the page is ready, so there is no blank flash. */
    private void holdFirstFrame() {
        root.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override
            public boolean onPreDraw() {
                if (!shown) return false;
                root.getViewTreeObserver().removeOnPreDrawListener(this);
                return true;
            }
        });
        main.postDelayed(this::show, 10000);
    }

    private void show() {
        if (shown) return;
        shown = true;
        root.invalidate();
        warnIfWebViewIsOld();
    }

    private void paintBars(int color) {
        root.setBackgroundColor(color);
        boolean light = Color.luminance(color) > 0.5;
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setStatusBarColor(Color.TRANSPARENT);
            w.setNavigationBarColor(Color.TRANSPARENT);
            int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            WindowInsetsController c = w.getInsetsController();
            if (c != null) c.setSystemBarsAppearance(light ? mask : 0, mask);
        } else {
            w.setStatusBarColor(color);
            w.setNavigationBarColor(color);
            w.getDecorView().setSystemUiVisibility(light ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
        }
    }

    /* ---------- back, pause and resume ---------- */

    /* Back closes a dialog, asks before leaving a lesson, or returns to the map. On the map it leaves the app. */
    private void back() {
        web.evaluateJavascript("window.kodoBack ? window.kodoBack() : false", (handled) -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }

    @Override
    public void onBackPressed() { back(); }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        main.removeCallbacksAndMessages(null);
        web.destroy();
        super.onDestroy();
    }

    /* ---------- answers for the page ---------- */

    private void reply(int id, JSONObject result) {
        main.post(() -> web.evaluateJavascript("window.kodoReply(" + id + "," + JSONObject.quote(result.toString()) + ")", null));
    }

    private static JSONObject result(Object... pairs) {
        JSONObject o = new JSONObject();
        try { for (int i = 0; i < pairs.length; i += 2) o.put((String) pairs[i], pairs[i + 1]); }
        catch (org.json.JSONException e) { throw new IllegalArgumentException(e); }
        return o;
    }

    private static byte[] readAll(InputStream in, int max) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        for (int n; (n = in.read(buf)) > 0; ) {
            out.write(buf, 0, n);
            if (out.size() > max) throw new IOException("File too large");
        }
        return out.toByteArray();
    }

    @Override
    protected void onActivityResult(int ask, int code, Intent data) {
        super.onActivityResult(ask, code, data);
        Uri file = code == RESULT_OK && data != null ? data.getData() : null;
        if (ask == ASK_EXPORT) {
            String text = exportText;
            exportText = null;
            if (file == null || text == null) { reply(exportId, result("ok", false)); return; }
            try (OutputStream out = getContentResolver().openOutputStream(file, "wt")) {
                out.write(text.getBytes(StandardCharsets.UTF_8));
                reply(exportId, result("ok", true));
            } catch (IOException | RuntimeException e) {
                reply(exportId, result("ok", false, "error", "the file could not be written."));
            }
        } else if (ask == ASK_IMPORT) {
            if (file == null) { reply(importId, result("ok", false)); return; }
            try (InputStream in = getContentResolver().openInputStream(file)) {
                reply(importId, result("ok", true, "text", new String(readAll(in, MAX_SAVE), StandardCharsets.UTF_8)));
            } catch (IOException | RuntimeException e) {
                reply(importId, result("ok", false, "error", "File too large".equals(e.getMessage()) ? "File too large" : "the file could not be read."));
            }
        }
    }

    /* The newest release that has an Android file. The page decides when to ask. */
    private JSONObject latest() {
        HttpsURLConnection c = null;
        try {
            c = (HttpsURLConnection) new URL(LATEST).openConnection();
            c.setConnectTimeout(10000);
            c.setReadTimeout(10000);
            c.setRequestProperty("Accept", "application/vnd.github+json");
            c.setRequestProperty("User-Agent", "Kodo");
            if (c.getResponseCode() != 200) return result("error", String.valueOf(c.getResponseCode()));
            JSONObject release = new JSONObject(new String(readAll(c.getInputStream(), 2000000), StandardCharsets.UTF_8));
            JSONArray files = release.getJSONArray("assets");
            for (int i = 0; i < files.length(); i++) {
                if (files.getJSONObject(i).getString("name").endsWith(APK_SUFFIX)) return result("version", release.getString("tag_name"));
            }
            return result("version", "");
        } catch (IOException e) {
            return result("error", "ERR_NETWORK");
        } catch (org.json.JSONException e) {
            return result("error", "bad answer");
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private String version() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
        catch (android.content.pm.PackageManager.NameNotFoundException e) { return ""; }
    }

    /* What host.js can call. These run on the web view's own thread. */
    /** Plays [[ms, strength 0-255], ...] on the vibration motor. False when it cannot vary its strength. */
    private boolean feel(String steps) {
        try {
            Vibrator v = getSystemService(Vibrator.class);
            if (v == null || !v.hasAmplitudeControl()) return false;
            JSONArray a = new JSONArray(steps);
            int n = Math.min(a.length(), 120);
            if (n == 0) return false;
            long[] ms = new long[n];
            int[] strength = new int[n];
            for (int i = 0; i < n; i++) {
                ms[i] = Math.max(0, Math.min(1000, a.getJSONArray(i).getLong(0)));
                strength[i] = Math.max(0, Math.min(255, a.getJSONArray(i).getInt(1)));
            }
            v.vibrate(VibrationEffect.createWaveform(ms, strength, -1));
            return true;
        } catch (JSONException | RuntimeException e) {
            return false;
        }
    }

    private class Host {
        @JavascriptInterface
        public String version() { return MainActivity.this.version(); }

        @JavascriptInterface
        public void ready() {
            /* written is not yet drawn: wait until the next frame really holds the page */
            main.post(() -> web.postVisualStateCallback(1, new WebView.VisualStateCallback() {
                @Override
                public void onComplete(long id) { show(); }
            }));
        }

        @JavascriptInterface
        public void bars(String hex) {
            if (hex != null && hex.matches("#[0-9a-fA-F]{6}")) main.post(() -> paintBars(Color.parseColor(hex)));
        }

        @JavascriptInterface
        public boolean feel(String steps) { return MainActivity.this.feel(steps); }

        @JavascriptInterface
        public void latest(int id, String unused) { new Thread(() -> reply(id, MainActivity.this.latest())).start(); }

        @JavascriptInterface
        public void exportSave(int id, String text) {
            if (text == null || text.length() > MAX_SAVE) { reply(id, result("ok", false)); return; }
            main.post(() -> {
                exportId = id;
                exportText = text;
                pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE, "kodo-progress.json"), ASK_EXPORT, id);
            });
        }

        @JavascriptInterface
        public void importSave(int id, String unused) {
            main.post(() -> {
                importId = id;
                pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), ASK_IMPORT, id);
            });
        }
    }

    private void pick(Intent i, int ask, int id) {
        try { startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE), ask); }
        catch (ActivityNotFoundException e) { reply(id, result("ok", false, "error", "this phone has no file picker.")); }
    }
}
