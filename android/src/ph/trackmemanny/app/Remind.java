package ph.trackmemanny.app;

import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;

/** Sets the phone's alarms for reminders and shows them. Also runs after a restart or an update, which clear all alarms. */
public class Remind extends BroadcastReceiver {
    static final int MAX = 40;

    static PendingIntent at(Context c, int i, JSONObject r) {
        Intent n = new Intent(c, Remind.class).setAction("show." + i); if (r != null) n.putExtra("title", r.optString("title")).putExtra("body", r.optString("body")).putExtra("id", r.optString("id"));
        return PendingIntent.getBroadcast(c, i, n, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static void set(Context c, String list) throws JSONException {
        JSONArray a = new JSONArray(list); c.getSharedPreferences("app", 0).edit().putString("reminders", list).apply(); AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); int k = 0;
        for (int i = 0; i < a.length() && k < MAX; i++) { JSONObject r = a.getJSONObject(i); if (r.getLong("at") > System.currentTimeMillis()) m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, r.getLong("at"), at(c, k++, r)); }
        for (; k < MAX; k++) m.cancel(at(c, k, null));
    }
    @Override public void onReceive(Context c, Intent i) {
        String act = String.valueOf(i.getAction());
        if (!act.startsWith("show.")) { if (act.equals(Intent.ACTION_BOOT_COMPLETED) || act.equals(Intent.ACTION_MY_PACKAGE_REPLACED)) try { set(c, c.getSharedPreferences("app", 0).getString("reminders", "[]")); } catch (JSONException e) { /* set again when the app opens */ } return; }
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        try {
            /* Channels came after the Android version this is compiled against, so they're called by name. */
            Class<?> ch = Class.forName("android.app.NotificationChannel"); Object o = ch.getConstructor(String.class, CharSequence.class, int.class).newInstance("bills", "Bills and reminders", 3);
            NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(m, o);
            Notification.Builder b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, "bills");
            PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
            m.notify(String.valueOf(i.getStringExtra("id")).hashCode(), b.setSmallIcon(R.drawable.ic_note).setColor(0xFF107C41).setContentTitle(i.getStringExtra("title")).setContentText(i.getStringExtra("body")).setContentIntent(open).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE).build());
        } catch (Exception e) { android.util.Log.w("TrackMeManny", "reminder", e); }
    }
}
