using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;

/// Twin of android/.../Link.java: same keys, same messages. The PC also answers, so phones and other PCs can find it.
class Link : IDisposable {
    public const int Port = 47615, FindPort = 47616, Max = 24 << 20;
    static readonly RandomNumberGenerator Rnd = RandomNumberGenerator.Create();
    public static readonly byte[] Me = Random(8);
    readonly byte[] enc, mac;
    TcpListener tcp; UdpClient udp; volatile bool stop;

    public Link(string code) { byte[] k; using (var h = SHA256.Create()) k = h.ComputeHash(U("TMM1|" + code)); enc = Sign(k, U("enc")); mac = Sign(k, U("mac")); }
    static byte[] U(string s) { return Encoding.UTF8.GetBytes(s); }
    static byte[] Random(int n) { var b = new byte[n]; Rnd.GetBytes(b); return b; }
    static byte[] Cut(byte[] b, int from, int n) { var o = new byte[n]; Buffer.BlockCopy(b, from, o, 0, n); return o; }
    static byte[] Join(params byte[][] p) { return p.SelectMany(x => x).ToArray(); }
    static byte[] Sign(byte[] key, params byte[][] parts) { using (var h = new HMACSHA256(key)) { foreach (var p in parts) h.TransformBlock(p, 0, p.Length, null, 0); h.TransformFinalBlock(new byte[0], 0, 0); return h.Hash; } }
    static bool Same(byte[] a, byte[] b) { if (a.Length != b.Length) return false; int d = 0; for (int i = 0; i < a.Length; i++) d |= a[i] ^ b[i]; return d == 0; }
    static Aes NewAes(byte[] key, byte[] iv) { var a = Aes.Create(); a.Mode = CipherMode.CBC; a.Padding = PaddingMode.PKCS7; a.Key = key; a.IV = iv; return a; }

    byte[] Seal(char dir, byte[] ctx, byte[] text) {
        byte[] iv = Random(16), ct; using (var a = NewAes(enc, iv)) using (var t = a.CreateEncryptor()) ct = t.TransformFinalBlock(text, 0, text.Length);
        byte[] sig = Sign(mac, new[] { (byte)dir }, ctx, iv, ct), o = new byte[48 + ct.Length]; Buffer.BlockCopy(iv, 0, o, 0, 16); Buffer.BlockCopy(ct, 0, o, 16, ct.Length); Buffer.BlockCopy(sig, 0, o, 16 + ct.Length, 32); return o;
    }
    byte[] Open(char dir, byte[] ctx, byte[] box) {
        if (box.Length < 64) throw new Exception("short"); byte[] iv = Cut(box, 0, 16), ct = Cut(box, 16, box.Length - 48);
        if (!Same(SigOf(box), Sign(mac, new[] { (byte)dir }, ctx, iv, ct))) throw new Exception("wrong code");
        using (var a = NewAes(enc, iv)) using (var t = a.CreateDecryptor()) return t.TransformFinalBlock(ct, 0, ct.Length);
    }
    static byte[] SigOf(byte[] b) { return Cut(b, b.Length - 32, 32); }
    static byte[] Fill(Stream s, int n) { var b = new byte[n]; int k = 0; while (k < n) { int r = s.Read(b, k, n - k); if (r <= 0) throw new EndOfStreamException(); k += r; } return b; }
    static byte[] ReadBox(Stream s) { var h = Fill(s, 4); int n = h[0] << 24 | h[1] << 16 | h[2] << 8 | h[3]; if (n < 64 || n > Max) throw new Exception("size"); return Fill(s, n); }
    static void WriteBox(Stream s, byte[] b) { int n = b.Length; s.Write(new[] { (byte)(n >> 24), (byte)(n >> 16), (byte)(n >> 8), (byte)n }, 0, 4); s.Write(b, 0, n); s.Flush(); }

    public string Send(string host, int port, string text) {
        using (var c = new TcpClient()) {
            var w = c.BeginConnect(host, port, null, null); if (!w.AsyncWaitHandle.WaitOne(4000)) throw new Exception("no answer"); c.EndConnect(w); c.ReceiveTimeout = c.SendTimeout = 25000;
            var s = c.GetStream(); byte[] q = Seal('Q', new byte[0], U(text)); WriteBox(s, q); return Encoding.UTF8.GetString(Open('A', SigOf(q), ReadBox(s)));
        }
    }
    /// Answers questions with ask(text) until Dispose.
    public void Serve(Func<string, string> ask, int port = Port, int find = FindPort) {
        tcp = new TcpListener(IPAddress.Any, port); tcp.Start(); port = ((IPEndPoint)tcp.LocalEndpoint).Port; Run(() => { while (!stop) { TcpClient c; try { c = tcp.AcceptTcpClient(); } catch { if (stop) return; Thread.Sleep(200); continue; } ThreadPool.QueueUserWorkItem(_ => {
            try { using (c) { c.ReceiveTimeout = c.SendTimeout = 25000; var s = c.GetStream(); byte[] q = ReadBox(s); string a = ask(Encoding.UTF8.GetString(Open('Q', new byte[0], q))); WriteBox(s, Seal('A', SigOf(q), U(a))); } } catch { /* wrong code or a dropped connection */ } }); } });
        udp = new UdpClient(); udp.Client.SetSocketOption(SocketOptionLevel.Socket, SocketOptionName.ReuseAddress, true); udp.Client.Bind(new IPEndPoint(IPAddress.Any, find));
        byte[] info = Join(new[] { (byte)(port >> 8), (byte)port }, Me, U(Environment.MachineName));
        Run(() => { while (!stop) try { var from = new IPEndPoint(IPAddress.Any, 0); byte[] b = udp.Receive(ref from); if (b.Length != 52 || Encoding.ASCII.GetString(b, 0, 4) != "TMM?") continue; byte[] nonce = Cut(b, 4, 16); if (!Same(Cut(b, 20, 32), Sign(mac, U("find"), nonce))) continue; byte[] r = Join(U("TMM!"), Sign(mac, U("here"), nonce, info), info); udp.Send(r, r.Length, from); } catch { if (stop) return; Thread.Sleep(50); } });
    }
    static void Run(ThreadStart f) { new Thread(f) { IsBackground = true }.Start(); }
    public class Peer { public string host, name; public int port; }
    public List<Peer> Find(int find = FindPort) {
        var o = new List<Peer>(); byte[] nonce = Random(16), q = Join(U("TMM?"), nonce, Sign(mac, U("find"), nonce)); var seen = new HashSet<string> { BitConverter.ToString(Me) };
        using (var u = new UdpClient(0)) {
            u.EnableBroadcast = true; var to = new HashSet<string> { "255.255.255.255" }; foreach (var a in Addresses()) to.Add(a[1]);
            u.Client.ReceiveTimeout = 200; var end = DateTime.UtcNow.AddMilliseconds(1500); var next = DateTime.MinValue;
            while (DateTime.UtcNow < end) {
                if (DateTime.UtcNow >= next) { next = DateTime.UtcNow.AddMilliseconds(500); foreach (var t in to) try { u.Send(q, q.Length, new IPEndPoint(IPAddress.Parse(t), find)); } catch { } }
                byte[] b; var from = new IPEndPoint(IPAddress.Any, 0); try { b = u.Receive(ref from); } catch (SocketException) { continue; }
                if (b.Length < 46 || Encoding.ASCII.GetString(b, 0, 4) != "TMM!") continue; byte[] rest = Cut(b, 36, b.Length - 36); if (!Same(Cut(b, 4, 32), Sign(mac, U("here"), nonce, rest))) continue;
                if (seen.Add(BitConverter.ToString(rest, 2, 8))) o.Add(new Peer { host = from.Address.ToString(), port = rest[0] << 8 | rest[1], name = Encoding.UTF8.GetString(rest, 10, rest.Length - 10) });
            }
        }
        return o;
    }
    /// [address, broadcast address] of every network this PC is on.
    public static List<string[]> Addresses() {
        var o = new List<string[]>(); try { foreach (var n in NetworkInterface.GetAllNetworkInterfaces()) { if (n.OperationalStatus != OperationalStatus.Up || n.NetworkInterfaceType == NetworkInterfaceType.Loopback) continue; var p = n.GetIPProperties(); bool real = p.GatewayAddresses.Count > 0;
            foreach (var a in p.UnicastAddresses) { if (a.Address.AddressFamily != AddressFamily.InterNetwork || a.IPv4Mask == null) continue; byte[] i = a.Address.GetAddressBytes(), m = a.IPv4Mask.GetAddressBytes(); for (int k = 0; k < 4; k++) i[k] |= (byte)~m[k]; var e = new[] { a.Address.ToString(), new IPAddress(i).ToString() }; if (real) o.Insert(0, e); else o.Add(e); } } } catch { } return o;
    }
    public void Dispose() { stop = true; try { if (tcp != null) tcp.Stop(); } catch { } try { if (udp != null) udp.Close(); } catch { } }
}
