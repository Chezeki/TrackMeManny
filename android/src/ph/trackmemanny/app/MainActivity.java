package ph.trackmemanny.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

/** Shows the screens (assets/app.html) and does what they can't: files, sync, reminders and the lock. */
public class MainActivity extends Activity {
    static final int PICK = 1, SAVE = 2, UNLOCK = 3;
    /* One thread for files keeps saves in order. Network work has its own. */
    final ExecutorService files = Executors.newSingleThreadExecutor(), net = Executors.newCachedThreadPool();
    WebView web; File dir, photos; SharedPreferences prefs;
    ValueCallback<Uri[]> picking; Uri camera; String saveId, saveText, saveKind, savePhotos;
    boolean unlocking; long left;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        dir = new File(getFilesDir(), "data"); photos = new File(dir, "photos"); photos.mkdirs(); prefs = getSharedPreferences("app", 0);
        secure();
        setTheme(dark() ? R.style.Dark : R.style.App); web = new WebView(this); paint(dark()); WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setAllowFileAccess(false); s.setSaveFormData(false);
        web.setWebViewClient(new WebViewClient() {
            /** app.invalid is not a real place: these files come from inside the app, and nothing else is answered. */
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl(); if (!"app.invalid".equals(u.getHost())) return null; java.util.Map<String, String> h = new java.util.HashMap<String, String>(); h.put("Access-Control-Allow-Origin", "*");
                try { String n = u.getLastPathSegment(); return new WebResourceResponse(n.endsWith(".wasm") ? "application/wasm" : n.endsWith(".onnx") ? "application/octet-stream" : "text/plain", n.endsWith(".js") || n.endsWith(".txt") ? "UTF-8" : null, 200, "OK", h, getAssets().open("read/" + new File(n).getName())); }
                catch (IOException e) { return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", h, new ByteArrayInputStream(new byte[0])); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
        });
        web.setWebChromeClient(new WebChromeClient() { @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return pick(cb, p); } });
        web.addJavascriptInterface(new Bridge(), "TMM"); setContentView(web);
        if (prefs.getBoolean("lock", false)) lock();
        web.loadUrl("file:///android_asset/app.html");
    }

    /* ---------- light or dark ---------- */
    boolean night(Configuration c) { return (c.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }
    boolean dark() { String l = prefs.getString("look", "auto"); return l.equals("dark") || (l.equals("auto") && night(getResources().getConfiguration())); }
    /** Colors the parts around the screens: status bar, navigation bar, and what shows while loading or locked. */
    void paint(boolean d) {
        Window w = getWindow(); int back = d ? 0xFF111814 : Color.WHITE; setTheme(d ? R.style.Dark : R.style.App);
        w.setStatusBarColor(d ? 0xFF0F6B39 : 0xFF107C41); w.setNavigationBarColor(back); w.getDecorView().setSystemUiVisibility(d ? 0 : 0x10); w.setBackgroundDrawable(new ColorDrawable(back)); web.setBackgroundColor(back);
    }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); js("window.hostEvent&&hostEvent('look',''," + (night(c) ? "'1'" : "'0'") + ")"); }

    /* ---------- answers to the screens ---------- */
    final class Bridge {
        /** Asked before the first drawing, so there is no white flash. */
        @JavascriptInterface public String look() { return prefs.getString("look", "auto") + "|" + (night(getResources().getConfiguration()) ? "1" : "0"); }
        @JavascriptInterface public void call(final String id, final String name, final String args) {
            final String[] a; try { JSONArray j = new JSONArray(args); a = new String[j.length()]; for (int i = 0; i < a.length; i++) a[i] = j.getString(i); } catch (JSONException e) { return; }
            boolean far = name.equals("send") || name.equals("find");
            (far ? net : files).execute(new Runnable() { @Override public void run() { try { String r = work(id, name, a); if (r != null) reply(id, true, r); } catch (Throwable e) { reply(id, false, String.valueOf(e.getMessage())); } } });
        }
    }
    void js(final String code) { runOnUiThread(new Runnable() { @Override public void run() { if (web != null) web.evaluateJavascript(code, null); } }); }
    void reply(String id, boolean ok, String text) { js("hostReply(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(text) + ")"); }

    /** null means the answer comes later. */
    String work(final String id, String name, final String[] a) throws Exception {
        switch (name) {
            case "load": return read(new File(dir, "data.json"));
            case "loadPrev": return read(new File(dir, "data.prev.json"));
            case "seed": try (InputStream in = getAssets().open("seed.json")) { return text(in); } catch (FileNotFoundException e) { return ""; }
            case "save": write("data", a[0]); return "ok";
            case "keepBroken": keepBroken(); return "ok";
            /* If the phone died between two steps of a save, the copy from the save before is still there. */
            case "metaGet": { String m = read(new File(dir, "meta.json")); return m.isEmpty() ? read(new File(dir, "meta.prev.json")) : m; }
            case "metaSet": write("meta", a[0]); return "ok";
            case "photoList": { JSONArray j = new JSONArray(); String[] l = photos.list(); if (l != null) for (String f : l) if (!f.endsWith(".tmp")) j.put(f); return j.toString(); }
            case "photoGet": return read(photo(a[0]));
            case "photoPut": put(photo(a[0]), a[1]); return "ok";
            case "photoDrop": photo(a[0]).delete(); return "ok";
            case "send": return new Link(a[2]).send(a[0], Integer.parseInt(a[1]), a[3]);
            case "find": { JSONArray j = new JSONArray(); for (Link.Peer p : new Link(a[0]).find()) j.put(new JSONObject().put("host", p.host).put("port", p.port).put("name", p.name)); return j.toString(); }
            case "remind": Remind.set(this, a[0]); if (new JSONArray(a[0]).length() > 0) askNotify(); return "ok";
            case "lock": { boolean on = a[0].equals("1"); if (on && !((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isDeviceSecure()) return "nopin"; prefs.edit().putBoolean("lock", on).apply(); runOnUiThread(new Runnable() { @Override public void run() { secure(); } }); return "ok"; }
            case "share": {
                File d = new File(getCacheDir(), "share"); d.mkdirs(); File[] old = d.listFiles(); if (old != null) for (File f : old) f.delete();
                File f = new File(d, a[0].replaceAll("[^A-Za-z0-9 ._-]", "")); try (OutputStream o = new FileOutputStream(f)) { o.write(bytes(a[2], a[3])); }
                Uri u = new Uri.Builder().scheme("content").authority(getPackageName() + ".files").appendPath(f.getName()).build(); final Intent i = new Intent(Intent.ACTION_SEND).setType(a[1]).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(android.content.ClipData.newRawUri("", u));
                runOnUiThread(new Runnable() { @Override public void run() { try { startActivity(Intent.createChooser(i, "Share your records")); reply(id, true, "ok"); } catch (RuntimeException e) { reply(id, false, "bad"); } } }); return null;
            }
            case "saveDoc": saveId = id; saveText = a[2]; saveKind = a[3]; savePhotos = a.length > 4 ? a[4] : "[]"; { final Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(a[1]).putExtra(Intent.EXTRA_TITLE, a[0]); runOnUiThread(new Runnable() { @Override public void run() { try { startActivityForResult(i, SAVE); } catch (ActivityNotFoundException e) { saveId = null; reply(id, false, "bad"); } } }); } return null;
            case "autoBackup": { String u = prefs.getString("backup", ""); if (u.isEmpty()) return "none"; writeBackup(Uri.parse(u), a[0], a[1]); return "ok"; }
            /** HEIC photos: Android opens them, the web view can't. */
            case "jpeg": {
                byte[] b = android.util.Base64.decode(a[0], android.util.Base64.DEFAULT); a[0] = null; android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options(); o.inJustDecodeBounds = true;
                android.graphics.BitmapFactory.decodeByteArray(b, 0, b.length, o); o.inJustDecodeBounds = false; o.inSampleSize = 1; while (Math.max(o.outWidth, o.outHeight) / o.inSampleSize > 4000) o.inSampleSize *= 2;
                android.graphics.Bitmap m = android.graphics.BitmapFactory.decodeByteArray(b, 0, b.length, o); if (m == null) throw new IOException("photo"); ByteArrayOutputStream t = new ByteArrayOutputStream(); m.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, t); m.recycle(); return android.util.Base64.encodeToString(t.toByteArray(), android.util.Base64.NO_WRAP);
            }
            case "exit": runOnUiThread(new Runnable() { @Override public void run() { moveTaskToBack(true); } }); return "ok";
            case "look": prefs.edit().putString("look", a[0]).apply(); { final boolean d = a[1].equals("1"); runOnUiThread(new Runnable() { @Override public void run() { if (web != null) paint(d); } }); } return "ok";
            case "ready": return "ok";
            default: throw new Exception("unknown " + name);
        }
    }

    /* ---------- files ---------- */
    File photo(String id) throws IOException { if (!id.matches("p_[A-Za-z0-9]{1,40}")) throw new IOException("name"); return new File(photos, id); }
    static String text(InputStream in) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); return o.toString("UTF-8"); }
    static String read(File f) throws IOException { if (!f.exists()) return ""; try (InputStream in = new FileInputStream(f)) { return text(in); } }
    static void put(File f, String t) throws IOException { File tmp = new File(f.getPath() + ".tmp"); try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(t.getBytes("UTF-8")); o.getFD().sync(); } if (!tmp.renameTo(f)) throw new IOException("rename"); }
    /** The last good file is kept beside the new one, in case the phone dies in the middle. */
    void write(String name, String t) throws IOException { File f = new File(dir, name + ".json"), p = new File(dir, name + ".prev.json"), n = new File(dir, name + ".new"); put(n, t); if (f.exists()) f.renameTo(p); if (!n.renameTo(f)) throw new IOException("rename"); }
    /** Copies of files that couldn't be read, so saving never throws away what might still be rescued. */
    void keepBroken() throws IOException {
        for (String name : new String[]{"data.json", "data.prev.json"}) { File f = new File(dir, name); if (f.exists()) for (int i = 1; i < 100; i++) { File to = new File(dir, name + ".damaged" + i); if (to.exists()) continue; try (InputStream in = new FileInputStream(f); OutputStream o = new FileOutputStream(to)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); } break; } }
    }
    byte[] bytes(String t, String kind) throws IOException { return "xlsx".equals(kind) ? android.util.Base64.decode(t, android.util.Base64.DEFAULT) : t.getBytes("UTF-8"); }
    /** The records, then each receipt photo by itself, so a big backup never has to fit in memory. A photo that can't be read is left out. */
    void writeBackup(Uri u, String t, String ids) throws IOException, JSONException {
        /* Made in full on the side first. Opening the real one empties it, so a full phone must fail before that, not halfway. */
        File side = new File(getCacheDir(), "backup.tmp"); try {
        try (OutputStream o = new FileOutputStream(side)) {
            Writer w = new OutputStreamWriter(new BufferedOutputStream(o, 65536), "UTF-8"); w.write(t, 0, t.length() - 1); w.write(",\"photos\":{"); JSONArray l = new JSONArray(ids); boolean first = true;
            for (int i = 0; i < l.length(); i++) { String id = l.getString(i), p; try { p = read(photo(id)); } catch (IOException e) { continue; } if (!p.startsWith("data:image/") || p.indexOf('"') >= 0 || p.indexOf('\\') >= 0) continue; if (!first) w.write(','); first = false; w.write('"' + id + "\":\""); w.write(p); w.write('"'); }
            w.write("}}"); w.flush();
        }
        try (InputStream in = new FileInputStream(side); OutputStream o = getContentResolver().openOutputStream(u, "wt")) { if (o == null) throw new IOException("closed"); byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); }
        } finally { side.delete(); }
    }
    void writeTo(Uri u, byte[] t) throws IOException { try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { if (o == null) throw new IOException("closed"); o.write(t); } }

    boolean pick(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams p) {
        if (picking != null) picking.onReceiveValue(null); picking = cb; camera = null;
        boolean image = false; for (String t : p.getAcceptTypes()) if (t.startsWith("image/")) image = true;
        Intent files = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
        if (!image) return open(files) || none();
        if (p.isCaptureEnabled()) try {
            ContentValues v = new ContentValues(); v.put(MediaStore.Images.Media.DISPLAY_NAME, "receipt-" + System.currentTimeMillis() + ".jpg"); v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            camera = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            if (camera != null && open(new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, camera).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION))) return true; dropCamera();
        } catch (RuntimeException e) { dropCamera(); /* photos still work */ }
        /* Android's own photo sheet: recent photos slide up, and the app only gets the one that is picked. Older phones open the gallery. */
        return open(new Intent("android.provider.action.PICK_IMAGES").setType("image/*")) || open(new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI)) || open(files) || none();
    }
    boolean open(Intent i) { try { startActivityForResult(i, PICK); return true; } catch (ActivityNotFoundException e) { return false; } catch (SecurityException e) { return false; } }
    boolean none() { picking = null; return false; }
    void dropCamera() { if (camera != null) try { getContentResolver().delete(camera, null, null); } catch (RuntimeException e) { /* already gone */ } camera = null; }
    boolean shot() { if (camera == null) return false; try (InputStream in = getContentResolver().openInputStream(camera)) { return in != null && in.read() >= 0; } catch (Exception e) { return false; } }

    @Override protected void onActivityResult(int what, int result, final Intent data) {
        if (what == PICK && picking != null) {
            Uri u = data == null ? null : data.getData(); if (u != null) dropCamera(); else if (result == RESULT_OK && shot()) u = camera; else dropCamera();
            picking.onReceiveValue(u == null ? null : new Uri[]{u}); picking = null;
        } else if (what == SAVE && saveId != null) {
            final String id = saveId, t = saveText; final String kind = saveKind, with = savePhotos; final boolean keep = "backup".equals(kind); saveId = saveText = null;
            if (result != RESULT_OK || data == null || data.getData() == null) { reply(id, true, "cancel"); return; }
            final Uri u = data.getData();
            files.execute(new Runnable() { @Override public void run() { try {
                if (keep) writeBackup(u, t, with); else writeTo(u, bytes(t, kind));
                if (keep) { String v = ""; try { getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); v = u.toString(); } catch (RuntimeException e) { /* this place doesn't allow automatic backups */ } prefs.edit().putString("backup", v).apply(); }
                reply(id, true, "ok"); } catch (Throwable e) { reply(id, false, "bad"); } } });
        } else if (result == RESULT_OK && (what == SAVE || what == PICK)) {
            /* The phone closed this app to make room while the other screen was open, so nobody is waiting for the answer any more. */
            android.widget.Toast.makeText(this, what == SAVE ? "That didn't save, because your phone closed the app halfway. Please try again." : "Your phone closed the app while you picked a photo. Please try again.", android.widget.Toast.LENGTH_LONG).show();
        } else if (what == UNLOCK) { unlocking = false; if (result == RESULT_OK) { left = 0; web.setVisibility(View.VISIBLE); } else finish(); }
    }

    /* ---------- lock, reminders, coming and going ---------- */
    void secure() { if (prefs.getBoolean("lock", false)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE); }
    void lock() {
        if (unlocking) return; Intent i = ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).createConfirmDeviceCredentialIntent("TrackMeManny", "Unlock to see your money");
        if (i == null) return; /* the phone has no screen lock any more */ unlocking = true; web.setVisibility(View.INVISIBLE); startActivityForResult(i, UNLOCK);
    }
    void askNotify() {
        if (Build.VERSION.SDK_INT < 33 || prefs.getBoolean("asked", false) || checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED) return;
        prefs.edit().putBoolean("asked", true).apply(); runOnUiThread(new Runnable() { @Override public void run() { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 9); } });
    }
    @Override protected void onStop() { super.onStop(); if (!unlocking) left = SystemClock.elapsedRealtime(); }
    @Override protected void onStart() { super.onStart(); if (left > 0 && SystemClock.elapsedRealtime() - left > 60000 && prefs.getBoolean("lock", false)) lock(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); js("window.hostEvent&&hostEvent('resume','','')"); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override public void onBackPressed() { js("hostEvent('back','','')"); }
    @Override protected void onDestroy() { WebView w = web; web = null; w.destroy(); files.shutdown(); net.shutdown(); super.onDestroy(); }
}
