using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;

/// The newest photos in Pictures and Downloads, for picking a receipt. Only looks when asked, and only opens what it listed.
static class Pics {
    static readonly Dictionary<string, string> listed = new Dictionary<string, string>();
    const FileAttributes Skip = FileAttributes.Hidden | FileAttributes.System | FileAttributes.Offline | (FileAttributes)0x400000; /* the last two are cloud files that aren't on this PC */
    public static IEnumerable<string> Folders() {
        string home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), pics = Environment.GetFolderPath(Environment.SpecialFolder.MyPictures); var l = new List<string> { pics, Path.Combine(home, "Downloads") };
        try { l.AddRange(Directory.GetDirectories(pics).Take(40)); } catch { /* no Pictures folder */ } return l.Where(d => d != "" && Directory.Exists(d));
    }
    public static List<Dictionary<string, object>> Latest(IEnumerable<string> folders, int most) {
        var found = new List<FileInfo>(); foreach (string d in folders) try { found.AddRange(new DirectoryInfo(d).GetFiles().Where(f => new[] { ".jpg", ".jpeg", ".png" }.Contains(f.Extension.ToLowerInvariant()) && (f.Attributes & Skip) == 0 && f.Length > 0 && f.Length < 40000000)); } catch { /* can't read this one */ }
        var r = new List<Dictionary<string, object>>(); lock (listed) { listed.Clear(); foreach (var f in found.OrderByDescending(f => f.LastWriteTimeUtc)) { if (r.Count >= most) break; try { string id = "r" + r.Count, src = Shrink(f.FullName, 240, true); listed[id] = f.FullName; r.Add(new Dictionary<string, object> { { "id", id }, { "src", src } }); } catch { /* not really a photo */ } } } return r;
    }
    public static string Get(string id) { string f; lock (listed) if (!listed.TryGetValue(id, out f)) throw new Exception("not listed"); return Shrink(f, 1600, false); }
    static string Shrink(string file, int side, bool square) {
        using (var s = File.OpenRead(file)) using (var i = Image.FromStream(s)) {
            try { if (i.PropertyIdList.Contains(274)) switch (i.GetPropertyItem(274).Value[0]) { case 3: i.RotateFlip(RotateFlipType.Rotate180FlipNone); break; case 6: i.RotateFlip(RotateFlipType.Rotate90FlipNone); break; case 8: i.RotateFlip(RotateFlipType.Rotate270FlipNone); break; } } catch { /* no rotation note */ }
            double z = square ? (double)side / Math.Min(i.Width, i.Height) : Math.Min(1, (double)side / Math.Max(i.Width, i.Height)); int w = Math.Max(1, (int)(i.Width * z)), h = Math.Max(1, (int)(i.Height * z)), W = square ? side : w, H = square ? side : h;
            using (var b = new Bitmap(W, H)) using (var g = Graphics.FromImage(b)) using (var m = new MemoryStream()) { g.Clear(Color.White); g.InterpolationMode = InterpolationMode.HighQualityBicubic; g.DrawImage(i, (W - w) / 2, (H - h) / 2, w, h); b.Save(m, ImageFormat.Jpeg); return "data:image/jpeg;base64," + Convert.ToBase64String(m.ToArray()); }
        }
    }
}
