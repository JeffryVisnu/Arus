package id.arus.notif

import android.content.ContentValues
import android.content.Context
import android.content.SharedPreferences
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

/**
 * Antrean notifikasi mentah di sisi native. Notifikasi tetap tersimpan walau
 * aplikasi (JS) sedang tertutup; JS mengambil yang `pending` saat dibuka.
 */
class NotifStore private constructor(context: Context) :
  SQLiteOpenHelper(context.applicationContext, "arus_notif_queue.db", null, 1) {

  override fun onCreate(db: SQLiteDatabase) {
    db.execSQL(
      """
      CREATE TABLE raw (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pkg TEXT NOT NULL,
        title TEXT,
        text TEXT,
        big_text TEXT,
        sub_text TEXT,
        content TEXT NOT NULL,
        post_time INTEGER NOT NULL,
        received_at INTEGER NOT NULL,
        sbn_key TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        note TEXT,
        tx_id INTEGER
      )
      """.trimIndent()
    )
    db.execSQL("CREATE INDEX idx_raw_status ON raw(status)")
    db.execSQL("CREATE INDEX idx_raw_pkg_content ON raw(pkg, content)")
  }

  override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
    // Migrasi berikutnya ditambahkan di sini per versi.
  }

  data class Raw(
    val pkg: String,
    val title: String?,
    val text: String?,
    val bigText: String?,
    val subText: String?,
    val postTime: Long,
    val sbnKey: String?
  ) {
    val content: String
      get() = (bigText?.takeIf { it.isNotBlank() } ?: text ?: "").trim()
  }

  /** Simpan bila bukan duplikat. Mengembalikan id baris, atau -1 bila dilewati. */
  @Synchronized
  fun insert(r: Raw): Long {
    val content = r.content
    if (content.isBlank() && r.title.isNullOrBlank()) return -1
    val now = System.currentTimeMillis()
    val db = writableDatabase
    // Duplikat: isi sama dari paket sama, dengan post_time sama (notifikasi diperbarui /
    // dipindai ulang) atau diterima < 2 menit lalu.
    db.rawQuery(
      "SELECT id FROM raw WHERE pkg = ? AND content = ? AND COALESCE(title,'') = ? AND (post_time = ? OR received_at > ?) LIMIT 1",
      arrayOf(r.pkg, content, r.title ?: "", r.postTime.toString(), (now - 120_000).toString())
    ).use { if (it.moveToFirst()) return -1 }

    val v = ContentValues().apply {
      put("pkg", r.pkg)
      put("title", r.title)
      put("text", r.text)
      put("big_text", r.bigText)
      put("sub_text", r.subText)
      put("content", content)
      put("post_time", r.postTime)
      put("received_at", now)
      put("sbn_key", r.sbnKey)
    }
    val id = db.insert("raw", null, v)
    prune(db)
    return id
  }

  private fun prune(db: SQLiteDatabase) {
    db.execSQL(
      "DELETE FROM raw WHERE status != 'pending' AND id NOT IN (SELECT id FROM raw ORDER BY id DESC LIMIT $MAX_ROWS)"
    )
  }

  @Synchronized
  fun query(where: String?, args: Array<String>?, order: String, limit: Int): List<Map<String, Any?>> {
    val out = mutableListOf<Map<String, Any?>>()
    val sql = "SELECT * FROM raw ${if (where != null) "WHERE $where" else ""} ORDER BY $order LIMIT $limit"
    readableDatabase.rawQuery(sql, args).use { c ->
      while (c.moveToNext()) {
        out.add(
          mapOf(
            "id" to c.getLong(c.getColumnIndexOrThrow("id")).toDouble(),
            "pkg" to c.getString(c.getColumnIndexOrThrow("pkg")),
            "title" to c.getString(c.getColumnIndexOrThrow("title")),
            "text" to c.getString(c.getColumnIndexOrThrow("text")),
            "bigText" to c.getString(c.getColumnIndexOrThrow("big_text")),
            "subText" to c.getString(c.getColumnIndexOrThrow("sub_text")),
            "content" to c.getString(c.getColumnIndexOrThrow("content")),
            "postTime" to c.getLong(c.getColumnIndexOrThrow("post_time")).toDouble(),
            "receivedAt" to c.getLong(c.getColumnIndexOrThrow("received_at")).toDouble(),
            "status" to c.getString(c.getColumnIndexOrThrow("status")),
            "note" to c.getString(c.getColumnIndexOrThrow("note")),
            "txId" to (if (c.isNull(c.getColumnIndexOrThrow("tx_id"))) null else c.getLong(c.getColumnIndexOrThrow("tx_id")).toDouble())
          )
        )
      }
    }
    return out
  }

  fun pending(limit: Int) = query("status = 'pending'", null, "id ASC", limit)

  fun recent(limit: Int) = query(null, null, "id DESC", limit)

  @Synchronized
  fun mark(id: Long, status: String, note: String?, txId: Long?) {
    val v = ContentValues().apply {
      put("status", status)
      put("note", note)
      if (txId != null) put("tx_id", txId) else putNull("tx_id")
    }
    writableDatabase.update("raw", v, "id = ?", arrayOf(id.toString()))
  }

  /** Kembalikan baris ke antrean (mis. untuk mencoba parser yang sudah diperbaiki). */
  @Synchronized
  fun requeue(ids: List<Long>) {
    if (ids.isEmpty()) return
    val v = ContentValues().apply {
      put("status", "pending")
      putNull("note")
      putNull("tx_id")
    }
    writableDatabase.update("raw", v, "id IN (${ids.joinToString(",")})", null)
  }

  @Synchronized
  fun clear() {
    writableDatabase.delete("raw", "status != 'pending'", null)
  }

  companion object {
    private const val MAX_ROWS = 500

    @Volatile
    private var instance: NotifStore? = null

    fun get(context: Context): NotifStore =
      instance ?: synchronized(this) {
        instance ?: NotifStore(context).also { instance = it }
      }
  }
}

/** Preferensi native: paket yang dibaca dan mode debug. */
object NotifPrefs {
  private const val NAME = "arus_notif"
  private const val KEY_PACKAGES = "watched_packages"
  private const val KEY_CAPTURE_ALL = "capture_all"
  private const val KEY_ENABLED = "auto_enabled"

  private fun prefs(c: Context): SharedPreferences = c.applicationContext.getSharedPreferences(NAME, Context.MODE_PRIVATE)

  fun packages(c: Context): Set<String> = prefs(c).getStringSet(KEY_PACKAGES, DEFAULT_PACKAGES) ?: DEFAULT_PACKAGES

  fun setPackages(c: Context, pkgs: Set<String>) = prefs(c).edit().putStringSet(KEY_PACKAGES, HashSet(pkgs)).apply()

  fun captureAll(c: Context): Boolean = prefs(c).getBoolean(KEY_CAPTURE_ALL, false)

  fun setCaptureAll(c: Context, on: Boolean) = prefs(c).edit().putBoolean(KEY_CAPTURE_ALL, on).apply()

  /**
   * Sakelar utama pencatatan otomatis. Mati = layanan pembaca, penerima boot, dan
   * pemrosesan latar belakang tidak berjalan sama sekali. Bawaan: nyala.
   */
  fun enabled(c: Context): Boolean = prefs(c).getBoolean(KEY_ENABLED, true)

  fun setEnabled(c: Context, on: Boolean) = prefs(c).edit().putBoolean(KEY_ENABLED, on).apply()

  /** Bawaan sebelum JS sempat mengirim pilihan pengguna: BCA & GoPay. */
  val DEFAULT_PACKAGES = setOf("com.bca", "com.bca.mybca.omni.android", "com.gojek.gopay", "com.gojek.app")
}

/** Jembatan service → modul JS yang sedang hidup (bila ada). */
object NotifBus {
  @Volatile
  var listener: ((Long, String) -> Unit)? = null
}
