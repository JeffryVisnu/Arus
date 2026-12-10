# Arus

Aplikasi Android pencatat keuangan pribadi. Transaksi dari notifikasi BCA dan GoPay dicatat otomatis, lalu kamu cek dulu sebelum masuk catatan. Tunai dan transaksi lain dicatat manual. Semua data tersimpan di HP (SQLite), tanpa server.

Stack: Expo SDK 58 (React Native 0.88, TypeScript, Expo Router), expo-sqlite, modul native Kotlin lokal untuk `NotificationListenerService`. Desain mengikuti [DESIGN.md](DESIGN.md).

## Struktur

```
src/app/                 Layar (Expo Router)
  (tabs)/                Beranda, Transaksi, Laporan, Pengaturan + BottomNav
  tx/new.tsx, tx/[id]    Tambah / edit transaksi
  review.tsx             Review transaksi otomatis (Konfirmasi / Edit / Abaikan / Jadikan transfer)
  anggaran.tsx, akun-kategori.tsx, akun-form.tsx, export.tsx, backup.tsx, pin.tsx
  izin-notifikasi.tsx    Penjelasan privasi + buka pengaturan akses notifikasi
  notif-debug.tsx        Notifikasi mentah yang tertangkap, uji parser, bagikan contoh
  onboarding.tsx         Onboarding 3 langkah
src/theme/tokens.ts      Semua token desain (warna light/dark, tipografi, spasi, radius, bayangan)
src/components/          Komponen UI sesuai DESIGN.md §8
src/db/                  Skema + migrasi (PRAGMA user_version), repository, hook useQuery
src/notif/               Registry sumber, parser per aplikasi, tebakan kategori, ingest antrean
modules/arus-notif/      Modul Expo lokal (Kotlin): NotificationListenerService + antrean SQLite native
plugins/withArusNotif.js Config plugin: <queries> untuk mengecek aplikasi bank/e-wallet terpasang
scripts/test-parsers.ts  Uji parser dengan contoh notifikasi
```

## Cara kerja pencatatan otomatis

1. `ArusNotificationListener` (Kotlin) menerima notifikasi. Hanya paket yang dipilih pengguna yang disimpan; notifikasi aplikasi lain diabaikan tanpa dibaca isinya.
2. Notifikasi disimpan ke antrean SQLite native (`arus_notif_queue.db`), jadi tidak hilang walau app tertutup.
3. Saat app dibuka, kembali aktif, atau ada notifikasi baru, `processPending()` mengambil antrean, menjalankan parser sesuai paket, lalu membuat transaksi berlabel Otomatis + Perlu dicek.
4. Pasangan dengan arah berlawanan, nominal sama, beda akun, dan waktu berdekatan (mis. debit BCA + top-up GoPay) ditandai "Duplikat?". Di Review, "Jadikan transfer" menggabungkannya jadi satu transfer.

## Menambah bank / e-wallet

1. Tambah entri di `src/notif/sources.ts` (id, label, jenis akun, nama paket Android).
2. Tulis `src/notif/parsers/<id>.ts` dengan `makeParser(rules)`. Lihat `bca.ts` dan `gopay.ts` sebagai contoh. Tanpa parser khusus, `genericParse` tetap mencoba menebak.
3. Tambah nama paket ke `plugins/withArusNotif.js`.
4. Tambah contoh notifikasi ke `scripts/test-parsers.ts`, lalu jalankan `npm run test:parsers`.

Nama paket aplikasi yang belum diketahui bisa dicari lewat Pengaturan → Debug notifikasi → "Tangkap semua aplikasi" (matikan lagi setelah selesai).

## Pengembangan

```bash
npm install
npx expo prebuild --platform android   # membuat folder android/ (tidak di-commit)
npx expo run:android                   # development build ke HP/emulator
npm run typecheck && npm run lint && npm run test:parsers
```

Butuh development build atau APK; Expo Go tidak memuat modul native notifikasi.

Di Windows, buat `android/local.properties` setelah prebuild:

```
sdk.dir=C\:\\Users\\<kamu>\\AppData\\Local\\Android\\Sdk
cmake.dir=C\:\\Users\\<kamu>\\AppData\\Local\\Android\\Sdk\\cmake\\3.31.6
```

## Build APK release

```powershell
cd android
.\gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

Hasilnya ada di `android/app/build/outputs/apk/release/app-release.apk`. Template Expo menandatangani build release dengan debug keystore; untuk distribusi jangka panjang, buat keystore sendiri dan atur `signingConfigs` (APK berikutnya harus ditandatangani dengan kunci yang sama supaya bisa di-update tanpa uninstall).
