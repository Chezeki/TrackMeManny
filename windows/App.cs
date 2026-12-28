using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("TrackMeManny")]
[assembly: AssemblyProduct("TrackMeManny")]
[assembly: AssemblyVersion("1.6.0.0")]

static class Program {
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int c);
    public static string Local = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TrackMeManny"), Lib = Path.Combine(Local, "lib-1");

    public static byte[] Inside(string name) { using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name)) { if (s == null) return null; var b = new byte[s.Length]; int k = 0, r; while ((r = s.Read(b, k, b.Length - k)) > 0) k += r; return b; } }
    /// The window component travels inside the exe and is unpacked once.
    public static byte[] Unzip(byte[] b) { if (b == null) return null; using (var z = new System.IO.Compression.GZipStream(new MemoryStream(b), System.IO.Compression.CompressionMode.Decompress)) using (var o = new MemoryStream()) { z.CopyTo(o); return o.ToArray(); } }
    public static void Unpack() { Directory.CreateDirectory(Lib); foreach (var n in new[] { "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll", "WebView2Loader.dll" }) { string f = Path.Combine(Lib, n); byte[] b = Inside(n); if (!File.Exists(f) || new FileInfo(f).Length != b.Length) File.WriteAllBytes(f, b); } }

    [STAThread] static void Main() {
        bool first; using (new Mutex(true, "TrackMeManny-one", out first)) {
            if (!first) { foreach (var p in Process.GetProcessesByName(Process.GetCurrentProcess().ProcessName)) if (p.MainWindowHandle != IntPtr.Zero) { ShowWindow(p.MainWindowHandle, 9); SetForegroundWindow(p.MainWindowHandle); } return; }
            try { SetProcessDpiAwarenessContext((IntPtr)(-4)); } catch { }
            Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
            try { Unpack(); AppDomain.CurrentDomain.AssemblyResolve += (o, e) => { string f = Path.Combine(Lib, new AssemblyName(e.Name).Name + ".dll"); return File.Exists(f) ? Assembly.LoadFrom(f) : null; }; Open(); }
            catch (Exception e) { MessageBox.Show("TrackMeManny couldn't start.\n\n" + e.Message, "TrackMeManny"); }
        }
    }
    [MethodImpl(MethodImplOptions.NoInlining)] static void Open() { Application.Run(new Window()); }
}

class Window : Form {
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int what, ref int v, int size);
    readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill };
    readonly Store store = new Store(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "TrackMeManny"));
    readonly BlockingCollection<Action> files = new BlockingCollection<Action>(); readonly Thread worker;
    readonly ConcurrentDictionary<string, TaskAnswer> asks = new ConcurrentDictionary<string, TaskAnswer>(); int askId; Link server; bool loaded;
    class TaskAnswer { public string Text; public readonly ManualResetEventSlim Done = new ManualResetEventSlim(); }
    static JavaScriptSerializer Json() { return new JavaScriptSerializer { MaxJsonLength = int.MaxValue }; }

    public Window() {
        Text = "TrackMeManny"; BackColor = Color.White; StartPosition = FormStartPosition.CenterScreen; float z; using (var g = CreateGraphics()) z = g.DpiX / 96f; var r = Screen.PrimaryScreen.WorkingArea;
        Size = new Size(Math.Min((int)(1180 * z), r.Width), Math.Min((int)(820 * z), r.Height)); MinimumSize = new Size((int)(400 * z), (int)(560 * z)); try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
        Controls.Add(web); string[] look = Look(); Tint(look[1] == "1"); worker = new Thread(() => { foreach (var a in files.GetConsumingEnumerable()) a(); }); worker.Start(); Load += Begin;
        /* Finish saving before leaving. */
        FormClosed += (o, e) => { if (server != null) server.Dispose(); files.CompleteAdding(); worker.Join(5000); };
        Activated += (o, e) => { if (loaded) Js("hostEvent('resume','','')"); };
    }
    /// Colors the title bar and what shows behind the screens. Older Windows just keeps a light title bar.
    void Tint(bool dark) { BackColor = dark ? Color.FromArgb(17, 24, 20) : Color.White; web.DefaultBackgroundColor = BackColor; int v = dark ? 1 : 0; try { DwmSetWindowAttribute(Handle, 20, ref v, 4); } catch { } }
    async void Begin(object o, EventArgs e) {
        try {
            CoreWebView2Environment.SetLoaderDllFolderPath(Program.Lib);
            await web.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Local, "window")));
            var c = web.CoreWebView2; var s = c.Settings; s.AreDevToolsEnabled = false; s.IsStatusBarEnabled = false; s.AreBrowserAcceleratorKeysEnabled = false; s.IsPasswordAutosaveEnabled = false; s.IsGeneralAutofillEnabled = false;
            bool first = true; c.NavigationStarting += (a, n) => { if (first) first = false; else n.Cancel = true; }; c.NewWindowRequested += (a, n) => n.Handled = true; c.WebMessageReceived += Message;
            /* app.invalid is not a real place: the receipt reader's files come from inside the app. */
            c.AddWebResourceRequestedFilter("https://app.invalid/*", CoreWebView2WebResourceContext.All); c.WebResourceRequested += (a, q) => { byte[] b = null; try { string n = "read/" + Path.GetFileName(new Uri(q.Request.Uri).LocalPath); b = Program.Inside(n) ?? Program.Unzip(Program.Inside(n + ".gz")); } catch { } q.Response = c.Environment.CreateWebResourceResponse(b == null ? null : new MemoryStream(b), b == null ? 404 : 200, b == null ? "Not found" : "OK", "Access-Control-Allow-Origin: *\nContent-Type: application/octet-stream"); };
            web.NavigateToString(Encoding.UTF8.GetString(Program.Inside("app.html")).Replace("<html lang=\"en\">", "<html lang=\"en\" data-look=\"" + Look()[0] + "\">"));
        } catch (WebView2RuntimeNotFoundException) { MessageBox.Show("Windows is missing a part this app needs, called WebView2 Runtime. Get it free from Microsoft: search \"WebView2 Runtime\" on microsoft.com, install it, then open TrackMeManny again.", "TrackMeManny"); Close(); }
        catch (Exception x) { MessageBox.Show("TrackMeManny couldn't open its window.\n\n" + x.Message, "TrackMeManny"); Close(); }
    }
    string[] Look() { try { var l = store.Read("look").Split(new[] { '|' }); if (l.Length == 2 && (l[0] == "auto" || l[0] == "light" || l[0] == "dark")) return l; } catch { } return new[] { "auto", "0" }; }
    void Js(string code) { try { BeginInvoke((Action)(() => { if (web.CoreWebView2 != null) web.CoreWebView2.ExecuteScriptAsync(code); })); } catch (InvalidOperationException) { /* closing */ } }
    static string Q(string s) { return Json().Serialize(s ?? ""); }
    void Reply(string id, bool ok, string text) { Js("hostReply(" + Q(id) + "," + (ok ? "true" : "false") + "," + Q(text) + ")"); }

    void Message(object o, CoreWebView2WebMessageReceivedEventArgs e) {
        var m = Json().Deserialize<Dictionary<string, object>>(e.TryGetWebMessageAsString()); string id = (string)m["id"], name = (string)m["name"]; var a = ((System.Collections.IEnumerable)m["args"]).Cast<object>().Select(x => (string)x).ToArray(); loaded = true;
        if (name == "saveDoc") { SaveDoc(id, a); return; }
        Action work = () => { try { Reply(id, true, Work(name, a)); } catch (Exception x) { Reply(id, false, x.Message); } };
        if (name == "send" || name == "find" || name == "recent" || name == "recentGet") ThreadPool.QueueUserWorkItem(_ => work()); else if (name == "answer") work(); else try { files.Add(work); } catch (InvalidOperationException) { }
    }
    string Work(string name, string[] a) {
        switch (name) {
            case "load": return store.Read("data"); case "loadPrev": return store.Read("data.prev"); case "save": store.Write("data", a[0]); return "ok"; case "keepBroken": store.KeepBroken(); return "ok";
            case "seed": { var b = Program.Inside("seed.json"); return b == null ? "" : Encoding.UTF8.GetString(b); }
            case "metaGet": return store.ReadOr("meta"); case "metaSet": store.Write("meta", a[0]); return "ok";
            case "photoList": return Json().Serialize(store.Photos()); case "photoGet": return store.Read(Store.Photo(a[0])); case "photoPut": store.Write(Store.Photo(a[0]), a[1]); return "ok"; case "photoDrop": store.DropPhoto(a[0]); return "ok";
            case "send": using (var l = new Link(a[2])) return l.Send(a[0], int.Parse(a[1]), a[3]);
            case "find": using (var l = new Link(a[0])) return Json().Serialize(l.Find().Select(p => new Dictionary<string, object> { { "host", p.host }, { "port", p.port }, { "name", p.name } }));
            case "serve": if (server != null) server.Dispose(); server = new Link(a[0]); server.Serve(Ask); return "ok";
            case "answer": { TaskAnswer t; if (asks.TryGetValue(a[0], out t)) { t.Text = a[1]; t.Done.Set(); } return "ok"; }
            case "address": return string.Join(" or ", Link.Addresses().Select(x => x[0]).Take(2));
            case "autoBackup": { string f = store.Read("backup"); if (f == "") return "none"; store.Backup(f, a[0], Json().Deserialize<string[]>(a[1])); return "ok"; }
            case "look": store.Write("look", a[0] + "|" + a[1]); BeginInvoke((Action)(() => Tint(a[1] == "1"))); return "ok";
            case "recent": return Json().Serialize(Pics.Latest(Pics.Folders(), 11)); case "recentGet": return Pics.Get(a[0]);
            case "ready": case "exit": case "remind": return "ok"; default: throw new Exception("unknown " + name);
        }
    }
    /// A phone or another PC asked something. The screens hold the data, so they answer.
    string Ask(string text) { string id = Interlocked.Increment(ref askId).ToString(); var t = asks[id] = new TaskAnswer(); try { Js("hostEvent('ask'," + Q(id) + "," + Q(text) + ")"); if (!t.Done.Wait(20000)) throw new Exception("slow"); return t.Text; } finally { TaskAnswer x; asks.TryRemove(id, out x); } }
    void SaveDoc(string id, string[] a) {
        using (var d = new SaveFileDialog { FileName = a[0], Filter = a[3] == "xlsx" ? "Excel file|*.xlsx" : a[1] == "text/csv" ? "CSV file|*.csv" : "TrackMeManny backup|*.json", OverwritePrompt = true }) {
            if (d.ShowDialog(this) != DialogResult.OK) { Reply(id, true, "cancel"); return; } string f = d.FileName;
            files.Add(() => { try { if (a[3] == "xlsx") File.WriteAllBytes(f, Convert.FromBase64String(a[2])); else if (a[3] == "backup") { store.Backup(f, a[2], Json().Deserialize<string[]>(a[4])); store.Write("backup", f); } else File.WriteAllText(f, a[2], new UTF8Encoding(false)); Reply(id, true, "ok"); } catch { Reply(id, false, "bad"); } });
        }
    }
}
