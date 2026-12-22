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
        if (File.Exists(f)) { File.Delete(p); File.Move(f, p); } File.Move(n, f);
    }
    public static string Photo(string id) { if (!Regex.IsMatch(id, "^p_[A-Za-z0-9]{1,40}$")) throw new Exception("name"); return Path.Combine("photos", id); }
    public string[] Photos() { return Array.FindAll(Array.ConvertAll(Directory.GetFiles(P("photos")), Path.GetFileName), f => f.IndexOf('.') < 0); }
}
