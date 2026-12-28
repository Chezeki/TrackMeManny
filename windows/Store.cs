using System;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

/// Files on this PC, in %APPDATA%\TrackMeManny. Windows locks them to the signed-in account (DPAPI).
class Store {
    readonly string dir; static readonly byte[] Salt = Encoding.ASCII.GetBytes("TrackMeManny");
    public Store(string dir) { this.dir = dir; Directory.CreateDirectory(Path.Combine(dir, "photos")); }
    string P(string name) { return Path.Combine(dir, name); }
    public string Read(string name) { string f = P(name); return File.Exists(f) ? Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(f), Salt, DataProtectionScope.CurrentUser)) : ""; }
    /// The last good file stays beside the new one, in case the PC dies in the middle.
    public void Write(string name, string text) {
        string f = P(name), n = f + ".new", p = f + ".prev"; byte[] b = ProtectedData.Protect(Encoding.UTF8.GetBytes(text), Salt, DataProtectionScope.CurrentUser);
        using (var s = new FileStream(n, FileMode.Create)) { s.Write(b, 0, b.Length); s.Flush(true); }
        /* All in one step. If something else has the file open, like an antivirus, both old files stay as they are and it tries again. */
        for (int i = 0; ; i++) try { if (File.Exists(f)) File.Replace(n, f, p, true); else File.Move(n, f); return; } catch (IOException) { if (i == 5) throw; System.Threading.Thread.Sleep(150); }
    }
    /// Copies of files that couldn't be read, so saving never throws away what might still be rescued.
    public void KeepBroken() { foreach (string name in new[] { "data", "data.prev" }) if (File.Exists(P(name))) for (int i = 1; i < 100; i++) { string to = P(name + ".damaged" + i); if (!File.Exists(to)) { File.Copy(P(name), to); break; } } }
    /// Small settings: the copy from the save before is better than nothing.
    public string ReadOr(string name) { try { string t = Read(name); if (t != "") return t; } catch (Exception) { } return Read(name + ".prev"); }
    /// A backup is written beside the old one first, so a crash halfway can't ruin it.
    /// Photos go in one at a time, so a big backup never has to fit in memory. One that can't be read is left out.
    public void Backup(string f, string text, string[] ids) {
        string n = f + ".new";
        try {
            using (var w = new StreamWriter(n, false, new UTF8Encoding(false))) {
                w.Write(text.Substring(0, text.Length - 1)); w.Write(",\"photos\":{"); bool first = true;
                foreach (string id in ids) { string p; try { p = Read(Photo(id)); } catch (Exception) { continue; } if (!p.StartsWith("data:image/", StringComparison.Ordinal) || p.IndexOf('"') >= 0 || p.IndexOf('\\') >= 0) continue; if (!first) w.Write(','); first = false; w.Write("\"" + id + "\":\"" + p + "\""); }
                w.Write("}}");
            }
            if (File.Exists(f)) File.Replace(n, f, null, true); else File.Move(n, f);
        } catch { try { File.Delete(n); } catch (Exception) { } throw; }
    }
    public static string Photo(string id) { if (!Regex.IsMatch(id, "^p_[A-Za-z0-9]{1,40}$")) throw new Exception("name"); return Path.Combine("photos", id); }
    /// Takes the copies beside it too.
    public void DropPhoto(string id) { string f = P(Photo(id)); foreach (string end in new[] { ".new", ".prev", "" }) File.Delete(f + end); }
    public string[] Photos() { return Array.FindAll(Array.ConvertAll(Directory.GetFiles(P("photos")), Path.GetFileName), f => f.IndexOf('.') < 0); }
}
