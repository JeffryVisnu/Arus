package id.arus.notif

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.provider.Settings
import android.service.notification.NotificationListenerService
import androidx.core.app.NotificationManagerCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ArusNotifModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext) { "React context tidak tersedia" }

  private val component: ComponentName
    get() = ComponentName(context, ArusNotificationListener::class.java)

  override fun definition() = ModuleDefinition {
    Name("ArusNotif")

    Events("onNotification")

    OnCreate {
      NotifBus.listener = { id, pkg ->
        try {
          this@ArusNotifModule.sendEvent("onNotification", mapOf("id" to id.toDouble(), "pkg" to pkg))
        } catch (_: Exception) {
        }
      }
    }

    OnDestroy {
      NotifBus.listener = null
    }

    Function("isPermissionGranted") {
      NotificationManagerCompat.getEnabledListenerPackages(context).contains(context.packageName)
    }

    Function("openPermissionSettings") {
      val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS).putExtra(
          Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME,
          component.flattenToString()
        )
      } else {
        Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
      }
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      try {
        context.startActivity(intent)
      } catch (_: Exception) {
        // Beberapa ROM tidak punya layar detail: buka daftar umum.
        context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      }
    }

    Function("requestRebind") {
      try {
        NotificationListenerService.requestRebind(component)
      } catch (_: Exception) {
      }
    }

    Function("setWatchedPackages") { pkgs: List<String> ->
      NotifPrefs.setPackages(context, pkgs.toSet())
    }

    Function("getWatchedPackages") {
      NotifPrefs.packages(context).toList()
    }

    Function("setCaptureAll") { on: Boolean ->
      NotifPrefs.setCaptureAll(context, on)
    }

    Function("getCaptureAll") {
      NotifPrefs.captureAll(context)
    }

    /**
     * Sakelar utama. Mati: layanan pembaca dan penerima boot dinonaktifkan di
     * PackageManager, jadi sistem melepas ikatannya dan Arus tidak berjalan di
     * latar belakang sama sekali. Izin akses notifikasi tetap tersimpan, jadi
     * menyalakan lagi tidak perlu memberi izin ulang.
     */
    Function("setAutoEnabled") { on: Boolean ->
      NotifPrefs.setEnabled(context, on)
      val state = if (on) PackageManager.COMPONENT_ENABLED_STATE_ENABLED else PackageManager.COMPONENT_ENABLED_STATE_DISABLED
      val pm = context.packageManager
      listOf(component, ComponentName(context, ArusBootReceiver::class.java)).forEach { c ->
        if (pm.getComponentEnabledSetting(c) != state) {
          pm.setComponentEnabledSetting(c, state, PackageManager.DONT_KILL_APP)
        }
      }
      if (on) {
        try {
          NotificationListenerService.requestRebind(component)
        } catch (_: Exception) {
        }
      }
    }

    Function("getAutoEnabled") {
      NotifPrefs.enabled(context)
    }

    Function("isPackageInstalled") { pkg: String ->
      try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          context.packageManager.getPackageInfo(pkg, PackageManager.PackageInfoFlags.of(0))
        } else {
          @Suppress("DEPRECATION")
          context.packageManager.getPackageInfo(pkg, 0)
        }
        true
      } catch (_: PackageManager.NameNotFoundException) {
        false
      }
    }

    AsyncFunction("getPending") { limit: Int ->
      NotifStore.get(context).pending(limit)
    }

    AsyncFunction("getRecent") { limit: Int ->
      NotifStore.get(context).recent(limit)
    }

    AsyncFunction("markProcessed") { id: Double, status: String, note: String?, txId: Double? ->
      NotifStore.get(context).mark(id.toLong(), status, note, txId?.toLong())
    }

    AsyncFunction("requeue") { ids: List<Double> ->
      NotifStore.get(context).requeue(ids.map { it.toLong() })
    }

    AsyncFunction("clearLog") {
      NotifStore.get(context).clear()
    }

    /** Masukkan notifikasi tiruan ke antrean, untuk menguji parser dari layar debug. */
    AsyncFunction("injectTest") { pkg: String, title: String?, text: String ->
      val raw = NotifStore.Raw(
        pkg = pkg,
        title = title,
        text = text,
        bigText = null,
        subText = "uji",
        postTime = System.currentTimeMillis(),
        sbnKey = "test:${System.nanoTime()}"
      )
      NotifStore.get(context).insert(raw).toDouble()
    }
  }
}
