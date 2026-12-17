package id.arus.notif

import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.service.notification.NotificationListenerService
import android.util.Log

/**
 * Setelah HP dinyalakan (atau Arus diperbarui): sambungkan lagi layanan pembaca
 * notifikasi dan proses antrean yang tertinggal. Tidak ada kerja berkala; hanya
 * sekali per boot. Komponen ini ikut dinonaktifkan saat pencatatan otomatis mati.
 */
class ArusBootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    when (intent?.action) {
      Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED -> Unit
      else -> return
    }
    if (!NotifPrefs.enabled(context)) return
    try {
      NotificationListenerService.requestRebind(ComponentName(context, ArusNotificationListener::class.java))
    } catch (e: Exception) {
      Log.w(TAG, "Gagal menyambungkan ulang layanan notifikasi", e)
    }
    // Nyalakan JS hanya bila memang ada notifikasi yang menunggu.
    if (NotifStore.get(context).pending(1).isNotEmpty()) ArusIngestTaskService.start(context)
  }

  companion object {
    private const val TAG = "ArusNotif"
  }
}
