/**
 * Config plugin Arus untuk pembaca notifikasi.
 *
 * Service NotificationListener sendiri dideklarasikan di
 * modules/arus-notif/android/src/main/AndroidManifest.xml (digabung otomatis saat build).
 * Plugin ini menambahkan <queries> agar Android 11+ mengizinkan Arus mengecek
 * apakah aplikasi bank/e-wallet terpasang (package visibility).
 *
 * Tambah paket baru di WATCHABLE_PACKAGES bila menambah sumber di src/notif/sources.ts.
 */
const { withAndroidManifest } = require('expo/config-plugins');

const WATCHABLE_PACKAGES = [
  'com.bca',
  'com.bca.mybca.omni.android',
  'com.gojek.gopay',
  'com.gojek.app',
  'id.bmri.livin',
  'id.co.bri.brimo',
  'ovo.id',
  'id.dana',
];

module.exports = function withArusNotif(config, props = {}) {
  const packages = props.packages ?? WATCHABLE_PACKAGES;
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.queries = manifest.queries ?? [];
    let q = manifest.queries[0];
    if (!q) {
      q = {};
      manifest.queries.push(q);
    }
    q.package = q.package ?? [];
    const existing = new Set(q.package.map((p) => p.$['android:name']));
    for (const name of packages) {
      if (!existing.has(name)) q.package.push({ $: { 'android:name': name } });
    }
    return cfg;
  });
};
