package com.dax.phone;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.DownloadListener;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.widget.Toast;
import java.net.URLDecoder;

public class MainActivity extends Activity {
    private WebView webView;
    private static final String BASE = "https://dax-ai-v12-2.onrender.com/android/";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        webView = new WebView(this);
        setContentView(webView);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setSupportMultipleWindows(false);
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return routeUrl(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return routeUrl(Uri.parse(url));
            }
        });
        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, length) -> downloadFile(url, contentDisposition, mimeType));
        webView.loadUrl(BASE);
    }

    private boolean routeUrl(Uri uri) {
        String url = uri.toString();
        if ("daxphone".equals(uri.getScheme())) {
            String action = uri.getHost();
            try {
                if ("games".equals(action)) {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/games")));
                } else if ("downloads".equals(action)) {
                    startActivity(new Intent(DownloadManager.ACTION_VIEW_DOWNLOADS));
                } else if ("files".equals(action)) {
                    Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    picker.setType("*/*");
                    picker.addCategory(Intent.CATEGORY_OPENABLE);
                    startActivity(picker);
                } else if ("settings".equals(action)) {
                    startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS));
                } else if ("camera".equals(action)) {
                    startActivity(new Intent("android.media.action.IMAGE_CAPTURE"));
                } else if ("calendar".equals(action)) {
                    startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_APP_CALENDAR));
                }
            } catch (ActivityNotFoundException e) {
                Toast.makeText(this, "That app is not available on this tablet.", Toast.LENGTH_SHORT).show();
            }
            return true;
        }
        if (url.startsWith("https://play.google.com/store") || url.startsWith("market://")) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
            catch (ActivityNotFoundException e) { Toast.makeText(this, "Google Play Store is not available on this device.", Toast.LENGTH_LONG).show(); }
            return true;
        }
        if (url.startsWith("https://dax-ai-v12-2.onrender.com/") || url.startsWith("https://dax-ai-browser-beta.onrender.com/")) return false;
        if (url.startsWith("https://") || url.startsWith("http://")) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
            catch (ActivityNotFoundException e) { Toast.makeText(this, "No app can open this link.", Toast.LENGTH_SHORT).show(); }
            return true;
        }
        return true;
    }

    private void downloadFile(String url, String disposition, String mimeType) {
        try {
            Uri uri = Uri.parse(url);
            String path = uri.getLastPathSegment() == null ? "" : uri.getLastPathSegment().toLowerCase();
            if (path.endsWith(".apk") || path.endsWith(".xapk") || path.endsWith(".apks")) {
                Toast.makeText(this, "App installations are handled through Google Play for safety.", Toast.LENGTH_LONG).show();
                return;
            }
            if (!"https".equalsIgnoreCase(uri.getScheme())) {
                Toast.makeText(this, "Only secure HTTPS downloads are allowed.", Toast.LENGTH_LONG).show();
                return;
            }
            DownloadManager.Request request = new DownloadManager.Request(uri);
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setTitle(path.isEmpty() ? "Dax Phone download" : path);
            request.setDescription("Downloading with Dax Phone");
            request.setAllowedOverMetered(true);
            request.setAllowedOverRoaming(false);
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, path.isEmpty() ? "download" : path);
            ((DownloadManager)getSystemService(DOWNLOAD_SERVICE)).enqueue(request);
            Toast.makeText(this, "Download started. Check notifications.", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Could not start this download.", Toast.LENGTH_LONG).show();
        }
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
    @Override protected void onDestroy() {
        if (webView != null) webView.destroy();
        super.onDestroy();
    }
}
