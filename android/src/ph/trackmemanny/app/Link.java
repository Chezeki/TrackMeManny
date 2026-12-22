package ph.trackmemanny.app;

import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;

/** Talks to the app on a PC over the same Wi-Fi. Plain Java, so it can be tested off the phone. windows/Link.cs is its twin.
 *  Everything is encrypted (AES-256) and signed (HMAC-SHA256) with keys made from the 16-letter code. A wrong code gets no answer.
 *  Message: length(4) iv(16) data signature(32). A reply is also signed over the request's signature, so an old reply can't be replayed. */
final class Link {
    static final int PORT = 47615, FIND = 47616, MAX = 24 << 20;
    private static final SecureRandom RND = new SecureRandom();
    final byte[] enc, mac;

    Link(String code) throws GeneralSecurityException {
        byte[] k = MessageDigest.getInstance("SHA-256").digest(ascii("TMM1|" + code));
        enc = sign(k, ascii("enc")); mac = sign(k, ascii("mac"));
    }
    static byte[] ascii(String s) { try { return s.getBytes("UTF-8"); } catch (UnsupportedEncodingException e) { throw new RuntimeException(e); } }
    static byte[] sign(byte[] key, byte[]... parts) throws GeneralSecurityException {
        Mac m = Mac.getInstance("HmacSHA256"); m.init(new SecretKeySpec(key, "HmacSHA256")); for (byte[] p : parts) m.update(p); return m.doFinal();
    }
    /** dir: 'Q' for a question, 'A' for an answer. ctx: the question's signature for an answer. */
    byte[] seal(char dir, byte[] ctx, byte[] text) throws GeneralSecurityException {
        byte[] iv = new byte[16]; RND.nextBytes(iv);
        Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding"); c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(enc, "AES"), new IvParameterSpec(iv));
        byte[] ct = c.doFinal(text), sig = sign(mac, new byte[]{(byte) dir}, ctx, iv, ct);
        return ByteBuffer.allocate(16 + ct.length + 32).put(iv).put(ct).put(sig).array();
    }
    byte[] open(char dir, byte[] ctx, byte[] box) throws GeneralSecurityException {
        if (box.length < 64) throw new GeneralSecurityException("short");
        byte[] iv = Arrays.copyOf(box, 16), ct = Arrays.copyOfRange(box, 16, box.length - 32), sig = sigOf(box);
        if (!MessageDigest.isEqual(sig, sign(mac, new byte[]{(byte) dir}, ctx, iv, ct))) throw new GeneralSecurityException("wrong code");
        Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding"); c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(enc, "AES"), new IvParameterSpec(iv));
        return c.doFinal(ct);
    }
    static byte[] sigOf(byte[] box) { return Arrays.copyOfRange(box, box.length - 32, box.length); }

    String send(String host, int port, String text) throws Exception {
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress(host, port), 4000); s.setSoTimeout(25000);
            byte[] q = seal('Q', new byte[0], ascii(text)); DataOutputStream o = new DataOutputStream(new BufferedOutputStream(s.getOutputStream()));
            o.writeInt(q.length); o.write(q); o.flush();
            DataInputStream in = new DataInputStream(new BufferedInputStream(s.getInputStream())); int n = in.readInt(); if (n < 64 || n > MAX) throw new IOException("size");
            byte[] a = new byte[n]; in.readFully(a); return new String(open('A', sigOf(q), a), "UTF-8");
        }
    }
    static final class Peer { String host, name; int port; }

    /** Shouts on the network and listens for 1.5 seconds. Only a PC with the same code answers. */
    List<Peer> find() throws Exception {
        List<Peer> out = new ArrayList<>(); byte[] nonce = new byte[16]; RND.nextBytes(nonce); byte[] sig = sign(mac, ascii("find"), nonce);
        byte[] q = ByteBuffer.allocate(52).put(ascii("TMM?")).put(nonce).put(sig).array();
        try (DatagramSocket s = new DatagramSocket()) {
            s.setBroadcast(true); Set<InetAddress> to = new LinkedHashSet<>(); to.add(InetAddress.getByName("255.255.255.255"));
            try { for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) if (n.isUp()) for (InterfaceAddress a : n.getInterfaceAddresses()) { if (a.getBroadcast() != null) to.add(a.getBroadcast()); if (n.isLoopback() && a.getAddress() instanceof Inet4Address) to.add(a.getAddress()); } } catch (SocketException e) { /* the first one is enough */ }
            Set<String> seen = new HashSet<>(); long end = System.currentTimeMillis() + 1500, next = 0;
            while (System.currentTimeMillis() < end) {
                if (System.currentTimeMillis() >= next) { next = System.currentTimeMillis() + 500; for (InetAddress a : to) try { s.send(new DatagramPacket(q, q.length, a, FIND)); } catch (IOException e) { /* that network is off */ } }
                DatagramPacket p = new DatagramPacket(new byte[512], 512); s.setSoTimeout(200); try { s.receive(p); } catch (SocketTimeoutException e) { continue; }
                byte[] b = Arrays.copyOf(p.getData(), p.getLength()); if (b.length < 46 || !new String(b, 0, 4, "US-ASCII").equals("TMM!")) continue;
                byte[] rest = Arrays.copyOfRange(b, 36, b.length); if (!MessageDigest.isEqual(Arrays.copyOfRange(b, 4, 36), sign(mac, ascii("here"), nonce, rest))) continue;
                String id = Arrays.toString(Arrays.copyOfRange(rest, 2, 10)); if (!seen.add(id)) continue;
                Peer r = new Peer(); r.host = p.getAddress().getHostAddress(); r.port = (rest[0] & 255) << 8 | rest[1] & 255; r.name = new String(rest, 10, rest.length - 10, "UTF-8"); out.add(r);
            }
        }
        return out;
    }
}
