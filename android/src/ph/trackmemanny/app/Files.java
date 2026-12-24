package ph.trackmemanny.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Hands one shared file to the app you picked. Reading only, and only from the share folder. */
public class Files extends ContentProvider {
    File file(Uri u) { return new File(new File(getContext().getCacheDir(), "share"), new File(String.valueOf(u.getLastPathSegment())).getName()); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return file(u).getName().endsWith(".xlsx") ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "text/csv"; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { if (!"r".equals(mode)) throw new FileNotFoundException("read only"); return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public Cursor query(Uri u, String[] want, String w, String[] a, String o) {
        String[] cols = want == null ? new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : want; Object[] row = new Object[cols.length]; File f = file(u);
        for (int i = 0; i < cols.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? f.getName() : OpenableColumns.SIZE.equals(cols[i]) ? (Object) f.length() : null;
        MatrixCursor c = new MatrixCursor(cols); c.addRow(row); return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String w, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String w, String[] a) { return 0; }
}
