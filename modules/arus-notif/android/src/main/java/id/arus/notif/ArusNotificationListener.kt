package id.arus.notif

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.util.Log

/**
 * Menangkap notifikasi dari aplikasi bank/e-wallet yang dipilih pengguna dan
 * menyimpannya ke antrean native. Notifikasi dari aplikasi lain diabaikan
 * (tidak dibaca isinya), kecuali mode debug "tangkap semua" dinyalakan.
 */
class ArusNotificationListener : NotificationListenerService() {

  override fun onListenerConnected() {
    super.onListenerConnected()
    // Tangkap notifikasi yang masih tampil saat layanan (kembali) terhubung.
    try {
      activeNotifications?.forEach { handle(it) }
    } catch (e: Exception) {
      Log.w(TAG, "Gagal memindai notifikasi aktif", e)
    }
  }

  override fun onNotificationPosted(sbn: StatusBarNotification?) {
    if (sbn != null) handle(sbn)
  }

  private fun handle(sbn: StatusBarNotification) {
    try {
      // Pengaman: komponen ini dinonaktifkan saat sakelar mati, tapi bisa saja
      // masih terikat sesaat sebelum sistem melepasnya.
      if (!NotifPrefs.enabled(this)) return
      val pkg = sbn.packageName ?: return
      if (pkg == packageName) return
      val captureAll = NotifPrefs.captureAll(this)
      if (!captureAll && !NotifPrefs.packages(this).contains(pkg)) return

      val n = sbn.notification ?: return
      // Lewati ringkasan grup dan notifikasi berjalan (mis. pelacakan perjalanan).
      if (n.flags and Notification.FLAG_GROUP_SUMMARY != 0) return
      if (n.flags and Notification.FLAG_ONGOING_EVENT != 0) return

      val ex = n.extras ?: return
      val title = ex.getCharSequence(Notification.EXTRA_TITLE)?.toString()
      val text = ex.getCharSequence(Notification.EXTRA_TEXT)?.toString()
      var big = ex.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()
      val sub = ex.getCharSequence(Notification.EXTRA_SUB_TEXT)?.toString()
      val lines = ex.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)
      if (big.isNullOrBlank() && lines != null && lines.isNotEmpty()) {
        big = lines.joinToString("\n") { it.toString() }
      }

      val raw = NotifStore.Raw(
        pkg = pkg,
        title = title,
        text = text,
        bigText = big,
        subText = sub,
        postTime = sbn.postTime,
        sbnKey = sbn.key
      )
      val id = NotifStore.get(this).insert(raw)
      if (id > 0) {
        NotifBus.listener?.invoke(id, pkg)
        // Mode debug "tangkap semua" tidak memicu pemrosesan latar belakang:
        // notifikasi aplikasi lain cukup disimpan, tidak perlu menyalakan JS.
        if (NotifPrefs.packages(this).contains(pkg)) ArusIngestTaskService.start(this)
      }
    } catch (e: Exception) {
      Log.w(TAG, "Gagal memproses notifikasi", e)
    }
  }

  companion object {
    private const val TAG = "ArusNotif"
  }
}
