package id.arus.notif

import android.content.Context
import android.content.Intent
import android.util.Log
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig

/**
 * Menjalankan task JS "ArusIngest" tanpa membuka UI, untuk mengubah antrean
 * notifikasi menjadi transaksi saat Arus tertutup.
 *
 * Hemat daya: hanya dinyalakan oleh ArusNotificationListener ketika notifikasi
 * dari aplikasi bank/e-wallet yang dipilih masuk (bukan polling/jadwal), dan
 * berhenti sendiri begitu task selesai atau melewati batas waktu.
 */
class ArusIngestTaskService : HeadlessJsTaskService() {

  override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig =
    HeadlessJsTaskConfig(TASK_KEY, Arguments.createMap(), TIMEOUT_MS, true)

  companion object {
    private const val TAG = "ArusNotif"

    /** Harus sama dengan nama di AppRegistry.registerHeadlessTask (index.ts). */
    const val TASK_KEY = "ArusIngest"

    /** Batas aman; pemrosesan normal selesai jauh lebih cepat. */
    private const val TIMEOUT_MS = 30_000L

    fun start(context: Context) {
      try {
        context.startService(Intent(context, ArusIngestTaskService::class.java))
      } catch (e: Exception) {
        // Mis. dibatasi sistem; antrean tetap aman dan diproses saat Arus dibuka.
        Log.w(TAG, "Gagal menjalankan pemrosesan latar belakang", e)
      }
    }
  }
}
