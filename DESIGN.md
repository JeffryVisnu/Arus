---
name: Aru$
type: design-system
platform: Android (mobile, 360dp reference width)
language: id-ID
currency: IDR (Rupiah)
themes: [light, dark]
font: Plus Jakarta Sans
version: 1
---

# Aru$ — Design Spec

Aru$ (nama sementara) adalah aplikasi Android pencatat keuangan pribadi yang mencatat transaksi otomatis dari notifikasi bank & e-wallet (BCA, GoPay), dengan input manual untuk tunai. Gaya: sederhana, bersih, hangat, banyak ruang kosong, sudut membulat (radius 16), ikon garis tipis, tipografi sans-serif modern dengan nominal besar dan tegas.

Dokumen ini adalah sumber tunggal untuk implementasi (Jetpack Compose, Flutter, React Native, web) dan untuk agen/tool lain. Semua nilai di bawah sama persis dengan design system Aru$.

## 1. Prinsip

1. **Nominal adalah pahlawan.** Angka Rupiah paling besar dan paling tebal di layar; judul tidak boleh mengalahkan total saldo.
2. **Hangat dan lapang.** Latar krem, kartu putih, bayangan sangat lembut. Tambah ruang kosong sebelum menambah garis atau kotak.
3. **Otomatis tapi jujur.** Semua yang tercatat dari notifikasi diberi label "Otomatis" dan bisa dicek; privasi dijelaskan dengan kalimat konkret.
4. **Tidak bergantung warna saja.** Pemasukan/pengeluaran selalu bertanda +/− dan ikon panah; status anggaran selalu ditulis dengan kata.

## 2. Bahasa & tulisan

- Bahasa Indonesia santai-sopan, sapaan **kamu**. Aplikasi menyebut dirinya "Aru$".
- Kalimat pendek, kata kerja di depan: "Simpan", "Konfirmasi", "Tambah akun", "Jadikan transfer".
- Kapital hanya di awal kalimat. Header grup tanggal & grup pengaturan: gaya `overline` (KAPITAL).
- Sebut angkanya: "Terpakai 86% — sisa Rp 216.000", "Lewat Rp 142.300 dari batas".
- Tanpa emoji, tanpa tanda seru, tanpa hiperbola.
- Tanggal: "Hari ini, Kamis 10 Des", "Rabu, 9 Des"; jam format 24 jam dengan titik: "19.42".

## 3. Format Rupiah

| Aturan | Contoh |
|---|---|
| `Rp` + spasi tak putus + titik ribuan, tanpa desimal | `Rp 1.250.000` |
| Pemasukan: tanda `+`, warna `income-ink` | `+Rp 11.000.000` |
| Pengeluaran: tanda minus asli `−` (U+2212), warna `expense-ink` | `−Rp 56.300` |
| Transfer antar akun sendiri: tanpa tanda, warna `ink-muted` | `Rp 200.000` |
| `Rp` dirender ±58% ukuran angka (82% di ukuran ≤16px) | |
| Angka tabular (`font-variant-numeric: tabular-nums`) | |
| Singkatan hanya untuk sumbu chart | `12,5 jt`, `250 rb` |
| Saldo disembunyikan | `Rp ••••••` |

## 4. Warna

Tema pertama (`light`) adalah default. Tema dipilih lewat atribut/konteks `theme` (`light` | `dark`). Nama token dipakai apa adanya sebagai variabel (`--bg`, `colorResource(R.color.bg)`, dsb.).

| Token | Light | Dark | Pemakaian |
|---|---|---|---|
| `bg` | `#ffe8d6` | `#26241d` | Latar halaman (krem / coklat-zaitun gelap). Kartu dan sheet duduk di atasnya. |
| `surface` | `#ffffff` | `#322f27` | Kartu, daftar transaksi, sheet, field input. Permukaan default untuk teks kecil. |
| `surface-sand` | `#ddbea9` | `#463f34` | Permukaan hangat sekunder: tombol sekunder, kartu akun Tunai, tab tidak aktif. Teks di atasnya selalu `ink-strong`. |
| `line` | `#f0ddcf` | `#4a4438` | Garis pemisah antar baris di dalam kartu dan garis grid chart. Dekoratif, bukan pembeda kontrol. |
| `ink` | `#6b705c` | `#efe3d3` | Teks utama (zaitun tua) di `surface` (5.1:1). Di `bg` krem hanya 4.3:1: pakai untuk teks 24px+ (nominal, judul besar); teks kecil langsung di `bg` pakai `ink-strong`. Gelap: 11:1 di `surface`. |
| `ink-strong` | `#4d5242` | `#fbf3ea` | Teks kecil di `bg`, `surface-sand`, `sage-soft` dan label penting. ≥4.5:1 di semua permukaan pada kedua tema. |
| `ink-muted` | `#6a6656` | `#bdb4a5` | Teks sekunder: meta transaksi (kategori · akun · jam), caption, deskripsi pengaturan. 5.8:1 di `surface`, 4.9:1 di `bg`; gelap 6.5:1 di `surface`. Jangan dipakai di `surface-sand` (3.3:1) — di sana pakai `ink-strong`. |
| `olive` | `#6b705c` | `#a5a98f` | Tombol utama, FAB (+), tab nav aktif, toggle aktif, progres anggaran normal. Isi teks/ikon dengan `on-olive`. |
| `on-olive` | `#ffffff` | `#26241d` | Teks dan ikon di atas `olive` (5.1:1 terang, 6.5:1 gelap). |
| `terracotta` | `#cb997e` | `#cb997e` | Aksen utama & warna pengeluaran untuk isian: kartu GoPay, batang/segmen chart pengeluaran, tab Pengeluaran aktif, ikon kategori. Bukan warna teks di tema terang (2.4:1 di putih) — teks pengeluaran pakai `expense-ink`. |
| `on-terracotta` | `#3a2a20` | `#2a1e16` | Teks dan ikon di atas `terracotta` (5.9:1). |
| `terracotta-soft` | `#f6e1d3` | `#4a372c` | Latar lembut untuk ikon kategori pengeluaran dan kategori terpilih di grid. |
| `expense-ink` | `#8f553a` | `#ddaa8e` | Nominal dan teks pengeluaran (selalu dengan tanda −). 6.0:1 di `surface`, 5.0:1 di `bg`, 4.8:1 di `terracotta-soft`; gelap 6.4:1 di `surface`. |
| `income` | `#7e9a63` | `#9db582` | Hijau lembut untuk isian pemasukan: batang chart, ikon panah masuk, tab Pemasukan aktif (dengan `on-income`). |
| `on-income` | `#1f2a16` | `#1f2a16` | Teks/ikon di atas `income` (6.2:1 terang). |
| `income-soft` | `#e3ead5` | `#333a28` | Latar lembut ikon pemasukan dan badge Pemasukan. |
| `income-ink` | `#4e6b3c` | `#b5cb9c` | Nominal dan teks pemasukan (selalu dengan tanda +). 6.0:1 di `surface`, 5.1:1 di `bg`, 4.9:1 di `income-soft`; gelap 7.6:1 di `surface`. Terangnya mirip `expense-ink`: pembeda selalu tanda +/− dan ikon panah, bukan warna saja. |
| `sage` | `#b7b7a4` | `#7c7d6c` | Netral/sekunder untuk isian: jalur progress bar kosong, ikon nonaktif, segmen chart 'Lainnya', handle sheet. Bukan warna teks. |
| `sage-soft` | `#ecebe1` | `#3a3830` | Latar badge 'Otomatis', chip filter tidak terpilih, tile ikon netral. Teks di atasnya `ink-strong`. |
| `warning` | `#e2b45c` | `#e2b45c` | Isian progress anggaran 80–100% dan titik penanda 'Perlu dicek'. |
| `warning-soft` | `#fbebc8` | `#4a3e22` | Latar badge 'Perlu dicek', alert peringatan anggaran, penanda duplikat. |
| `warning-ink` | `#85590f` | `#ebc77e` | Teks peringatan di `warning-soft` (5.2:1) dan `surface` (6.1:1); gelap 7:1. |
| `danger` | `#a84b33` | `#e08a72` | Tombol Hapus, progress anggaran >100%, aksi geser Hapus. Isi dengan `on-danger`. Juga teks bahaya di `surface` (5.6:1 terang). |
| `on-danger` | `#ffffff` | `#26241d` | Teks/ikon di atas `danger`. |
| `danger-soft` | `#fbe9e2` | `#4d2e25` | Latar alert 'Lewat anggaran'. |
| `focus` | `#4d5242` | `#e3c3a6` | Cincin fokus keyboard 2px, offset 2px. ≥4.5:1 di `surface`, `bg` dan `surface-sand` pada kedua tema. |
| `scrim` | `rgba(43, 38, 30, 0.45)` | `rgba(10, 9, 6, 0.6)` | Lapisan di belakang dialog konfirmasi dan bottom sheet. |
| `chart-1` | `#cb997e` | `#cb997e` | Kategori #1 di donut/legend (Makan & Minum). |
| `chart-2` | `#6b705c` | `#a5a98f` | Kategori #2 (Belanja). |
| `chart-3` | `#ddbea9` | `#8a7564` | Kategori #3 (Tagihan). |
| `chart-4` | `#7e9a63` | `#9db582` | Kategori #4 (Transportasi). |
| `chart-5` | `#8f553a` | `#e7c0a6` | Kategori #5 (Hiburan). |
| `chart-6` | `#b7b7a4` | `#7c7d6c` | Kategori #6 / 'Lainnya'. |

### Pasangan teks yang sah (kontras ≥4.5:1 di kedua tema)

| Teks | Di atas |
|---|---|
| `ink` | `surface` (di `bg` hanya untuk teks ≥24px — 4.3:1) |
| `ink-strong` | `bg`, `surface`, `surface-sand`, `sage-soft`, `warning-soft` |
| `ink-muted` | `surface`, `bg`, `sage-soft` (tidak di `surface-sand`) |
| `on-olive` | `olive` |
| `on-terracotta` | `terracotta` |
| `on-income` | `income` |
| `on-danger` | `danger` |
| `expense-ink` | `surface`, `bg`, `terracotta-soft` |
| `income-ink` | `surface`, `bg`, `income-soft` |
| `warning-ink` | `warning-soft`, `surface` |
| `danger` | `surface`, `danger-soft` |

Larangan: `terracotta`, `sage`, `income`, `warning` **bukan** warna teks (isian/ikon besar saja).

### Peran warna

- Tombol utama / FAB / toggle aktif / nav aktif → `olive` + `on-olive`. Maks. satu tombol `olive` per layar.
- Aksen & pengeluaran (isian) → `terracotta` + `on-terracotta`; latar ikon `terracotta-soft`.
- Pemasukan → `income` (isian), `income-ink` (teks), `income-soft` (latar ikon).
- Netral → `sage` (jalur progress kosong, garis putus "Tambah", handle sheet), `sage-soft` (badge Otomatis, chip, tile netral).
- Kartu akun menurut jenis, bukan merek: bank `olive`, e-wallet `terracotta`, tunai `surface-sand`. Tidak memakai logo bank/e-wallet.
- Chart kategori: `chart-1`…`chart-6` urut dari kategori terbesar; `chart-6` = Lainnya. Selalu dengan legenda bernama + persentase.

## 5. Tipografi

Keluarga: **Plus Jakarta Sans** (Google Fonts, bobot 400/500/600/700/800), fallback `system-ui, sans-serif`.

| Gaya | Ukuran / tinggi baris | Bobot | Letter-spacing | Pemakaian |
|---|---|---|---|---|
| `amount-input` | 48px / 56px | 800 | -0.03em | Input nominal di layar Tambah/Edit transaksi. Angka tabular. |
| `amount-display` | 40px / 46px | 800 | -0.03em | Total saldo di Beranda, total di Laporan. |
| `amount-lg` | 26px / 32px | 700 | -0.02em | Saldo di kartu akun, ringkasan pemasukan/pengeluaran. |
| `amount-md` | 16px / 22px | 700 | -0.01em | Nominal di baris transaksi dan anggaran. |
| `title` | 22px / 28px | 700 | -0.01em | Judul layar di top bar. |
| `heading` | 17px / 24px | 700 | 0 | Judul seksi di dalam layar. |
| `body` | 15px / 22px | 400 | 0 | Teks isi, deskripsi onboarding. |
| `body-strong` | 15px / 22px | 600 | 0 | Nama transaksi/merchant, judul baris pengaturan. |
| `label` | 13px / 18px | 500 | 0 | Meta transaksi, label field, label nav. |
| `caption` | 12px / 16px | 600 | 0 | Badge, label chip kecil, keterangan chart. |
| `overline` | 11px / 14px | 700 | 0.08em | Header grup tanggal & judul grup pengaturan (huruf kapital). |

`overline` selalu huruf kapital. Nominal memakai angka tabular.

## 6. Spasi, radius, bayangan

| Token | Nilai | Pemakaian |
|---|---|---|
| `space-1` | 4px | Jarak ikon–teks di badge. |
| `space-2` | 8px | Jarak antar chip, antar baris meta. |
| `space-3` | 12px | Jarak tile ikon ke teks di baris transaksi; gap grid kategori. |
| `space-4` | 16px | Padding kartu dan baris; margin samping layar. |
| `space-5` | 20px | Padding horizontal tombol; padding kartu saldo. |
| `space-6` | 24px | Jarak antar seksi di dalam layar. |
| `space-8` | 32px | Ruang lapang di atas nominal besar dan antar langkah onboarding. |
| `space-10` | 40px | Ruang kosong ekstra di onboarding dan state kosong. |
| `radius-sm` | 8px | Badge, tile ikon kecil, batang chart. |
| `radius-md` | 12px | Tile ikon kategori, chip, tombol kecil, field pencarian. |
| `radius-lg` | 16px | Radius default: kartu, tombol, field input, kartu akun. |
| `radius-xl` | 24px | Bottom sheet, dialog, bingkai layar. |
| `radius-pill` | 999px | FAB, toggle, progress bar, segmented tabs. |
| `shadow-card` | light: `0 1px 2px rgba(107, 112, 92, 0.08), 0 6px 20px rgba(107, 112, 92, 0.08)`<br>dark: `0 1px 2px rgba(0, 0, 0, 0.35)` | Kartu di atas `bg`. Sangat lembut; banyak ruang kosong lebih penting dari bayangan. |
| `shadow-fab` | light: `0 6px 18px rgba(107, 112, 92, 0.35)`<br>dark: `0 6px 18px rgba(0, 0, 0, 0.5)` | FAB (+) dan dialog. |

Tata letak:
- Lebar acuan 360dp; margin samping layar `space-4` (16).
- Padding kartu `space-4`; jarak antar seksi `space-6`; judul seksi → konten `space-3`.
- Pemisah baris di dalam kartu: garis 1px `line`. Tidak ada gradien; tidak ada aksen garis tepi kiri berwarna.
- Target sentuh minimum 40×40 (tombol ikon), 44+ untuk tombol teks.
- Fokus keyboard: garis solid 2px `focus`, offset 2px.

## 7. Ikon

- Garis tipis buatan sendiri: grid 24, stroke 1.6, ujung & sambungan bulat, warna `currentColor`.
- Ukuran: 20 (baris, field), 22 (nav, top bar), 24 (grid kategori), 12 (badge). Stroke 1.9–2.2 hanya untuk ikon ≤14px atau keadaan aktif.
- Ikon kategori di tile `radius-md` 42×42 (baris) / 52×52 (grid) berlatar lembut: `terracotta-soft` pengeluaran, `income-soft` pemasukan, `sage-soft` transfer/netral.
- Tanpa emoji, tanpa logo pihak ketiga.

Daftar nama ikon: `home list plus chart settings search filter wallet bank cash phone arrow-in arrow-out transfer cart food coffee transport bill bolt film heart book gift briefcase trend send edit trash check x camera calendar clock bell lock fingerprint download cloud moon eye eye-off copy store note tag image file chevron-right chevron-left chevron-down alert info shield user grid palette more sun sparkle flag`.

### Kategori default

| Jenis | Kategori (ikon) |
|---|---|
| Pengeluaran | Makan & Minum (`food`), Belanja (`cart`), Transportasi (`transport`), Tagihan (`bill`), Hiburan (`film`), Kesehatan (`heart`), Pendidikan (`book`), Kirim Uang (`send`), Kopi & Jajan (`coffee`), Hadiah (`gift`), Lainnya (`more`) |
| Pemasukan | Gaji (`briefcase`), Freelance (`sparkle`), Investasi (`trend`), Hadiah (`gift`), Refund (`transfer`), Lainnya (`more`) |

## 8. Komponen

Format: **Nama** — fungsi. Props utama. Spesifikasi visual.

### Icon

Set ikon garis tipis Aru$: grid 24px, stroke 1.6, ujung dan sambungan membulat, `currentColor`.

- **Props:** `name` (lihat `Icon.names`), `size` (default 20), `stroke` (default 1.6; 1.9–2.2 untuk ikon ≤14px atau status aktif), `label` (isi bila ikon berdiri sendiri tanpa teks — jadi `role="img"`).
- Warna mengikuti `color` induknya: `ink-strong` untuk ikon di permukaan, `on-olive`/`on-terracotta` di atas isian.
- Ukuran: 20 di baris dan field, 22 di nav dan top bar, 24 di grid kategori, 12 di badge.
- Jangan isi (fill) ikon untuk menandai status aktif — tebalkan stroke atau beri latar `sage-soft`.
- Jangan pakai emoji sebagai ikon kategori.

### Button

Tombol aksi. Teks kata kerja, kalimat biasa, tanpa tanda seru: "Simpan", "Konfirmasi", "Hapus transaksi".

- **variant:** `primary` (olive — satu per layar, aksi yang menjadi tujuan layar), `secondary` (pasir, untuk Batal/Edit), `ghost` (aksi ringan: Abaikan, Lewati), `danger` (Hapus final di dialog), `danger-outline` (Hapus di bawah form edit — memicu dialog, bukan langsung menghapus).
- **size:** `sm` 36px (aksi di dalam kartu), `md` 46px (default), `lg` 54px (tombol bawah form/onboarding, biasanya `block`).
- **icon:** nama ikon opsional di kiri teks.
- Konsumen menyediakan `onClick` dan teks sebagai `children`. Radius `radius-lg`; cincin fokus `focus`.

_Spesifikasi:_ Tinggi sm 36 / md 46 / lg 54; padding horizontal 16/20/24; radius `radius-lg` (sm: `radius-md`); teks 14/15/16 bold.

### IconButton

Tombol ikon 40px untuk top bar dan aksi ringkas. `label` wajib (jadi `aria-label` dan tooltip).

- **variant:** default transparan; `soft` (latar `sage-soft`, untuk filter aktif); `surface` (kartu putih berbayang, di atas `bg`).

_Spesifikasi:_ 40×40, radius `radius-md`, ikon 22.

### Fab

Tombol mengambang (+) untuk menambah transaksi. Lingkaran 60px `olive` dengan ikon `on-olive` dan `shadow-fab`.

- Di layar dengan `BottomNav`, FAB sudah menjadi slot tengah nav — jangan tambah FAB kedua.
- Label aksesibel default "Tambah transaksi"; ganti lewat `label` bila konteksnya lain (mis. "Tambah anggaran").

_Spesifikasi:_ Lingkaran 60, `olive`, ikon plus 28 stroke 2, `shadow-fab`; di BottomNav naik 14.

### Badge

Label status satu-dua kata. Selalu ikon + kata, tidak pernah warna saja.

- `auto` → "Otomatis" (ikon petir, `sage-soft`): transaksi yang tercatat dari notifikasi.
- `check` → "Perlu dicek" (`warning-soft` / `warning-ink`): hasil baca notifikasi yang belum dikonfirmasi.
- `duplicate` → "Kemungkinan duplikat": pasangan transfer antar akun sendiri.
- `income`, `expense`, `danger`, `neutral`: isi teks sendiri lewat `children`; `icon={false}` untuk tanpa ikon.

_Spesifikasi:_ Tinggi 22, padding 0 8, radius `radius-sm`, `caption` 12/600, ikon 12.

### Chip

Chip filter di daftar transaksi dan laporan. Bungkus beberapa chip dengan `div.ar-chiprow` agar bisa digeser horizontal.

- `selected` mengisi chip dengan `olive`; `dropdown` menambah chevron (membuka sheet pilihan); `icon` opsional.
- Filter standar urutannya: Bulan · Akun · Kategori · Jenis, lalu chip cepat "Perlu dicek".

_Spesifikasi:_ Tinggi 36, padding 0 14, radius `radius-md`, 13/600; default `sage-soft`/`ink-strong`, terpilih `olive`/`on-olive`.

### AmountText

Nominal Rupiah. Format Indonesia: `Rp` lebih kecil di depan, titik sebagai pemisah ribuan, tanpa desimal ("Rp 1.250.000"). Angka tabular agar kolom rapi.

- **value:** angka (positif); **type:** `neutral` (default, `ink`), `income` (+, `income-ink`), `expense` (−, `expense-ink`), `transfer` (tanpa tanda, `ink-muted`), `strong`.
- **size:** `display` 40px (total saldo), `lg` 26px (kartu akun), `md` 16px (baris), `sm` 14px; `input` 48px dipakai `AmountInput`.
- `sign={false}` untuk ringkasan yang labelnya sudah menjelaskan jenis; `hidden` mengganti angka dengan titik.
- Pemasukan dan pengeluaran selalu bertanda +/−; warna hanya penguat.
- Helper format: `Arus.format.rp(n)`, `Arus.format.signed(n, type)`, `Arus.format.short(n)` ("12,5 jt").

### BalanceHero

Total saldo semua akun di puncak Beranda, langsung di atas `bg` (tanpa kartu) dengan banyak ruang kosong.

- **value**, **label** (default "Total saldo semua akun"), **caption** opsional, **hidden** awal. Tombol mata menyembunyikan/menampilkan nominal.

### SummaryPair

Ringkasan pemasukan vs pengeluaran bulan ini: dua sel berikon panah, bar persentase pengeluaran terhadap pemasukan, dan sisa.

- **income**, **expense**, **period** (label bulan). Bar memakai `terracotta`.

### AccountCard

Kartu saldo per akun (216×132, `radius-lg`). Warna menurut jenis akun, bukan merek bank — Aru$ tidak memakai logo bank/e-wallet.

- **name**, **kind** (`bank` → `olive`, `ewallet` → `terracotta`, `cash` → `surface-sand`), **number** (4 digit terakhir, opsional), **balance**, **tone** untuk menimpa warna, **hidden**.
- Lingkaran dekoratif di pojok memakai warna teks kartu pada opasitas rendah.

_Spesifikasi:_ 216×132, padding 16, radius `radius-lg`; lingkaran dekoratif 112 di pojok kanan bawah, opasitas 18% warna teks.

### AccountCarousel

Baris kartu akun yang bisa digeser horizontal (scroll-snap), diakhiri kartu garis putus "Tambah akun".

- `children`: `AccountCard`. `onAdd` untuk kartu tambah; `onAdd={false}` menyembunyikannya. Padding samping `space-4` agar sejajar konten layar.

### TransactionItem

Baris transaksi: tile ikon kategori, judul (merchant), meta "Kategori · Akun · Jam", badge, dan nominal bertanda di kanan.

- **title**, **category**, **account**, **time**, **amount**, **type** (`expense` | `income` | `transfer`), **icon** kategori.
- **auto** → badge "Otomatis"; **needsCheck** → badge "Perlu dicek"; **duplicate** → "Kemungkinan duplikat".
- **revealed** menampilkan keadaan setelah digeser ke kiri: aksi Edit (pasir) dan Hapus (`danger`); konsumen menyediakan `onEdit`, `onDelete` dan gestur gesernya. Hapus tetap meminta `ConfirmDialog`.
- Taruh beberapa baris di dalam `div.ar-txlist` (kartu putih dengan pemisah `line`).

_Spesifikasi:_ Padding 14 16; tile 42; judul `body-strong` (ellipsis 1 baris); meta 12.5/500 `ink-muted`; badge di bawah meta; nominal `amount-md` di kanan. Geser kiri 152 → dua aksi 76 lebar: Edit (`surface-sand`), Hapus (`danger`).

### DateHeader

Header grup tanggal di daftar transaksi: tanggal huruf kapital (`overline`) dan total bersih hari itu.

- **label** ("Hari ini, Kamis 10 Des", "Rabu, 9 Des"), **total** (negatif = pengeluaran bersih).

### SegmentedTabs

Tab bersegmen berbentuk pil di atas `surface-sand`.

- **items** `[{value, label, tone?}]`, **value**, **onChange**. Tanpa `onChange` komponen menyimpan state sendiri.
- `tone` mewarnai tab aktif: `expense` (terracotta), `income` (hijau), `transfer` (olive) — dipakai di layar Tambah transaksi. Tanpa tone, tab aktif berupa kartu putih (periode laporan, Akun/Kategori).

_Spesifikasi:_ Wadah `surface-sand` radius pill padding 4; tab tinggi 38, 14/700; aktif putih + `shadow-card`, atau ber-tone: expense `terracotta`, income `income`, transfer `olive`.

### BottomNav

Navigasi bawah lima slot: Beranda · Transaksi · (+) · Laporan · Pengaturan. Slot tengah adalah `Fab` yang naik 14px.

- **active**: `home` | `tx` | `report` | `settings`. **onNavigate(key)**, **onAdd**.
- Item aktif: ikon dalam pil `sage-soft` + teks `ink-strong`; nonaktif `ink-muted`.

_Spesifikasi:_ Tinggi 72, `surface`, garis atas `line`; 5 kolom; ikon 22 dalam pil 52×30 (aktif `sage-soft`); label 11/600.

### TopBar

Bilah atas layar. Judul `title` 22px; `small` 18px untuk layar turunan (form).

- **title**, **subtitle**, **back** (+ `onBack`, `backIcon`, `backLabel`), **actions** (beberapa `IconButton`).

_Spesifikasi:_ Tinggi min 56; judul `title` (atau 18/24 bila small) `ink-strong`; subtitle 12/600 `ink-muted`.

### StepDots

Penanda langkah onboarding. **count** (default 3), **active** (indeks mulai 0). Langkah aktif memanjang jadi pil `olive`.

### SearchField

Field pencarian transaksi (merchant, catatan, nominal). **placeholder**, **value**, **label** (untuk pembaca layar).

_Spesifikasi:_ Tinggi 46, radius `radius-md`, `surface` + `shadow-card`.

### TextField

Field form dengan label di atas, ikon di kiri dan isi `ink-strong` di kotak `surface` ber-garis `line`. Fokus: garis 2px `focus`.

- **label**, **icon**, **value**/**placeholder**, **trailing** (nama ikon, mis. `chevron-down` untuk pemilih), **multiline**, **readOnly** (untuk field yang membuka picker), **hint**.

_Spesifikasi:_ Label 13/600 di atas; kotak min 52, radius `radius-lg`, `surface`, garis dalam 1px `line`; fokus 2px `focus`.

### AmountInput

Input nominal besar di puncak layar Tambah/Edit. Mengetik angka langsung diformat ribuan.

- **value**, **type** (`expense` → `expense-ink` dengan −, `income` → `income-ink` dengan +, `transfer` → `ink`), **label**.

_Spesifikasi:_ Label "Nominal" 13/600; `Rp` 26/800 + angka `amount-input` 48/800, rata tengah; warna sesuai jenis.

### CategoryGrid

Grid ikon kategori 4 kolom. Tile 52px `sage-soft`; terpilih jadi `terracotta` (atau `income` bila `type="income"`) dengan cincin.

- **items** `[{key, label, icon}]`, **value**, **onChange**, **type**, **onAdd** (tile "Tambah"; `false` untuk menyembunyikan).

_Spesifikasi:_ 4 kolom, gap 12/8; tile 52 radius `radius-lg`; label 12/600 maks 2 baris; terpilih isi `terracotta` (pemasukan `income`) + cincin 2px.

### Toggle

Saklar on/off (role switch). Aktif `olive`, mati `sage`. **checked**, **onChange**, **label** wajib bila tidak berada di `SettingRow`.

_Spesifikasi:_ 50×30 pill; knob 24; mati `sage`, aktif `olive`.

### ProgressBar

Bar progres 10px berbentuk pil. Warna otomatis dari rasio `value/max`: <80% `olive`, 80–100% `warning`, >100% `danger`.

- **value**, **max** (default 100), **tone** untuk menimpa (`income`, `expense`, …), **label**.
- Status juga selalu ditulis dengan kata (lihat `BudgetRow`), bukan warna saja.

_Spesifikasi:_ Tinggi 10 pill, jalur `sage-soft`. <80% `olive`, 80–100% `warning`, >100% `danger`.

### BudgetRow

Baris anggaran per kategori: ikon, "Rp terpakai dari Rp batas", persentase, progress bar, dan status.

- **category**, **icon**, **spent**, **limit**, **daysLeft** opsional.
- Status: "Sisa Rp …" (normal), "Hampir habis — sisa Rp …" (≥80%, `warning-ink` + ikon peringatan), "Lewat Rp … dari batas" (>100%, `danger`).

### DonutChart

Donut pengeluaran per kategori dengan total di tengah. Segmen dipisah celah 3px.

- **data** `[{label, value, color}]` — `color` adalah nama token `chart-1` … `chart-6`; **label** tengah; **size**, **thickness**.
- Selalu dampingi dengan `CategoryLegend` (nama, nominal, %) — warna segmen bukan satu-satunya pembeda.

_Spesifikasi:_ Diameter 196, tebal 26, celah antar segmen 3; label & total di tengah.

### CategoryLegend

Daftar kategori terbesar: swatch warna, ikon, nama, nominal, dan persentase. Urutkan dari terbesar.

- **data** sama dengan `DonutChart` (+ `icon` opsional); **total** bila daftar hanya sebagian (persentase dihitung dari total penuh).

### BarChart

Bar berpasangan pemasukan (`income`) vs pengeluaran (`terracotta`) per bulan, 6 bulan terakhir; bulan berjalan ditebalkan.

- **data** `[{month, income, expense}]`, **width**/**height** viewBox (default 320×190), **label**.
- Sumbu memakai singkatan "5 jt"; tooltip (`title`) memuat nominal lengkap.

_Spesifikasi:_ viewBox 320×190; bar lebar ≤14 radius 4; grid `line`; label 11/600 `ink-muted`; bulan berjalan `ink-strong`.

### ReviewItem

Kartu hasil baca notifikasi untuk direview: sumber (BCA/GoPay), kutipan notifikasi asli, transaksi yang dikenali, lalu tiga aksi.

- **source**, **sourceKind** (`bank` | `ewallet`), **time**, **raw** (teks notifikasi), **title**, **category**, **account**, **amount**, **type**, **icon**.
- **duplicate**: kalimat penjelasan bila cocok dengan transaksi lain (mis. top-up GoPay dari BCA). Menampilkan alert "Sepertinya ini transfer" dan aksi utama berubah jadi "Jadikan transfer".
- Aksi: **onIgnore** (Abaikan — ghost), **onEdit**, **onConfirm**. Konfirmasi adalah satu-satunya tombol `primary`.

_Spesifikasi:_ Kartu padding 16; chip sumber (bank `olive`, e-wallet `terracotta`); kutipan notifikasi di kotak `bg` 12.5/18; aksi: Abaikan (ghost) · Edit (secondary) · Konfirmasi (primary, lebih lebar).

### Alert

Pesan sebaris di dalam layar. **tone**: `warning` (anggaran ≥80%, perlu dicek), `danger` (lewat anggaran, gagal), `info` (penjelasan izin/privasi), `income` (berhasil). **title** opsional, isi lewat `children`, **icon** untuk menimpa.

Tulis singkat, sebut angkanya: "Terpakai 86% — sisa Rp 216.000".

_Spesifikasi:_ Padding 12 14, radius `radius-md`, 13/19, ikon 18; tone warning/danger/info/income.

### ConfirmDialog

Dialog konfirmasi berbentuk sheet bawah di atas `scrim`. Dipakai sebelum menghapus transaksi, akun, kategori, atau anggaran.

- **title** berupa pertanyaan ("Hapus transaksi ini?"), **body** menyebut apa yang terdampak, **confirmLabel** (default "Hapus"), **cancelLabel** (default "Batal"), **danger** (`false` untuk konfirmasi non-destruktif), **onConfirm**, **onCancel**.
- Tanpa `inline`, dialog menutup seluruh induk ber-`position: relative` (mis. `PhoneFrame` lewat prop `overlay`).

_Spesifikasi:_ Sheet bawah radius `radius-xl`, padding 24 20 20, di atas `scrim`; ikon 48 di tile `danger-soft`; judul 18/700; tombol Batal (secondary) + Hapus (danger) sama lebar.

### SettingRow

Baris pengaturan: tile ikon, judul, deskripsi singkat, dan trailing.

- **icon**, **tone** tile (`neutral` | `income` | `expense`), **title**, **desc**, **trailing**: `'toggle'` (+ `checked`), `'chevron'` (default, + `value` teks di kanan), atau node sendiri.

_Spesifikasi:_ Padding 14 16; tile 36; judul 15/600; deskripsi 12.5 `ink-muted`; trailing toggle / chevron + nilai.

### SettingGroup

Kelompok baris pengaturan: judul huruf kapital (`overline`, `ink-strong`) di atas kartu `surface`. **title**, `children` = `SettingRow`.

### PhoneFrame

Bingkai layar Android 360×760 untuk mock-up: status bar, area isi yang bisa di-scroll, dan `BottomNav` opsional.

- **children** isi layar; **nav** key tab aktif (kosongkan untuk layar form/onboarding); **theme** `'dark'` untuk memaksa mode gelap; **overlay** untuk dialog/sheet; **clock**.

_Spesifikasi:_ 360×760, status bar 32, area isi scroll, BottomNav opsional.

## 9. Pola interaksi

- **Transaksi otomatis:** notifikasi BCA/GoPay → transaksi berlabel "Otomatis" + "Perlu dicek" → masuk antrian Review. Konfirmasi menghapus "Perlu dicek".
- **Duplikat transfer:** top-up GoPay dari BCA menghasilkan debit BCA + top-up GoPay. Keduanya ditandai "Duplikat?"; aksi utama "Jadikan transfer" menggabungkan jadi satu transfer BCA → GoPay.
- **Geser item** di daftar transaksi → Edit / Hapus. Setiap hapus (transaksi, akun, kategori, anggaran) lewat ConfirmDialog yang menyebut apa yang terdampak.
- **Anggaran:** ≥80% "Hampir habis" (warning), >100% "Lewat" (danger). Push notification memakai kalimat yang sama.
- **Mode gelap:** ikuti sistem secara default; bisa dipaksa di Pengaturan.
- **Kunci aplikasi:** PIN + sidik jari opsional, diminta tiap membuka aplikasi.
- **Export:** CSV / Excel per periode & akun. **Backup:** ke penyimpanan cloud pilihan pengguna.

## 10. Navigasi

Navigasi bawah (5 slot): **Beranda · Transaksi · (+) · Laporan · Pengaturan**. (+) membuka Tambah transaksi (layar penuh, tombol tutup ✕). Anggaran, Review otomatis, Akun & Kategori adalah layar turunan dengan tombol kembali.

```
Onboarding (1→2→3) ─▶ Beranda
Beranda ─┬▶ Review otomatis (lonceng / alert)
         ├▶ Akun & Kategori ("Kelola")
         ├▶ Transaksi ("Lihat semua")
         └▶ Edit transaksi (ketuk item)
Transaksi ─▶ Edit transaksi / sheet Filter
Laporan ─▶ Anggaran / Export
Pengaturan ─▶ Akun & Kategori / Anggaran / Export / Backup
(+) ─▶ Tambah transaksi
```

## 11. Layar

### 11.1 Beranda
1. TopBar: "Selamat malam" + subtitle tanggal; aksi lonceng (ke Review, IconButton `surface`).
2. BalanceHero: "Total saldo semua akun" — `Rp 9.185.500` (`amount-display`, tanpa kartu), caption "Diperbarui 20.44 · 3 akun", tombol mata sembunyikan.
3. SummaryPair bulan ini: Pemasukan `Rp 12.500.000`, Pengeluaran `Rp 4.236.700`, bar terpakai 34%, "Sisa Rp 8.263.300".
4. Seksi "Akun" + link "Kelola" → AccountCarousel: BCA (bank, ••4821) `Rp 8.450.000`, GoPay (e-wallet) `Rp 325.500`, Tunai `Rp 410.000`, kartu "Tambah akun".
5. Alert warning (ikon petir): "4 transaksi otomatis perlu dicek".
6. Seksi "Transaksi terakhir" + "Lihat semua" → 5 TransactionItem terakhir.
7. BottomNav (Beranda aktif).

### 11.2 Transaksi
1. TopBar "Transaksi", subtitle "42 transaksi · Desember", aksi filter.
2. SearchField "Cari merchant, catatan, nominal…".
3. Baris Chip (geser): Bulan (terpilih, "Des 2026") · Akun · Kategori · Jenis · "Perlu dicek".
4. Grup per tanggal: DateHeader (label + total bersih) → kartu daftar TransactionItem.
5. Item bisa digeser untuk Edit/Hapus.
6. Sheet filter: Bulan (chip + "Pilih rentang"), Akun (multi), Kategori (multi), Jenis (Semua/Keluar/Masuk/Transfer); tombol Reset · "Terapkan (n)".

### 11.3 Tambah / Edit transaksi
1. TopBar kecil: ✕ "Tambah transaksi" (edit: ‹ "Edit transaksi" + ikon hapus).
2. SegmentedTabs ber-tone: Pengeluaran / Pemasukan / Transfer.
3. AmountInput besar.
4. Kartu "Kategori": CategoryGrid (+ tile Tambah). Tab Transfer: ganti dengan field "Dari akun" dan "Ke akun".
5. Field: Akun (picker), Tanggal & jam (picker), Merchant, Catatan (multiline).
6. "Foto struk": tile garis putus 76×76 dengan ikon kamera "Tambah" + thumbnail.
7. Tombol "Simpan" (lg, block). Edit: "Simpan perubahan" + "Hapus transaksi" (`danger-outline`) → ConfirmDialog "Hapus transaksi ini?".
8. Edit transaksi otomatis menampilkan badge Otomatis/Perlu dicek di bawah nominal.

### 11.4 Review otomatis
1. TopBar ‹ "Review otomatis", subtitle "4 dari notifikasi hari ini".
2. Alert info: "Aru$ membaca notifikasi BCA & GoPay. Cek dulu sebelum masuk ke catatan."
3. Daftar ReviewItem (sumber, jam, kutipan notifikasi, transaksi dikenali, aksi Abaikan/Edit/Konfirmasi).
4. Item duplikat: badge "Duplikat?" + Alert "Sepertinya ini transfer" + aksi "Jadikan transfer".
5. Bawah: "Konfirmasi semua (n)" + "Nanti saja".

### 11.5 Laporan
1. TopBar "Laporan" + aksi unduh (export).
2. SegmentedTabs periode: Minggu / Bulan / Tahun / Kustom; navigasi ‹ "Desember 2026" ›.
3. Kartu DonutChart "Total pengeluaran Rp 4.236.700" + CategoryLegend.
4. Kartu BarChart "Pemasukan vs pengeluaran" 6 bulan.
5. Dua kartu statistik: "Rata-rata keluar/bulan", "Ditabung bulan ini 66%".
6. Seksi "Kategori terbesar" (CategoryLegend, persentase dari total penuh).

### 11.6 Anggaran
1. TopBar ‹ "Anggaran", subtitle "Desember 2026 · 21 hari lagi", aksi +.
2. Kartu total: "Rp 3.937.700 / Rp 4.600.000", progress, "86% terpakai · Sisa Rp 662.300".
3. Alert danger bila ada kategori lewat: "Belanja lewat anggaran — Lewat Rp 142.300".
4. "Per kategori": BudgetRow diurutkan dari paling kritis.

### 11.7 Akun & Kategori
1. TopBar ‹ "Akun & Kategori"; SegmentedTabs Akun / Kategori.
2. Akun: grup "Akun kamu · total Rp 9.185.500" — baris tile warna jenis, nama, keterangan ("Bank · ••4821 · dibaca otomatis" / "Dicatat manual"), saldo, tombol ubah. Tombol "Tambah akun". Info: hapus akun menghapus transaksinya; tawarkan arsip.
3. Kategori: SegmentedTabs Pengeluaran / Pemasukan → CategoryGrid. Ketuk → sheet "Ubah kategori": Nama, Ikon (pilihan tile), Warna (`chart-1`…`chart-6`), Hapus (`danger-outline`) · Simpan.

### 11.8 Pengaturan
1. Kartu "Akses notifikasi" — status (badge "Aktif") + penjelasan: "Aru$ membaca notifikasi transaksi dari bank & e-wallet yang kamu pilih untuk mencatat otomatis. Isi notifikasi lain tidak dibaca dan data tidak keluar dari HP." Bila mati: Alert warning + "Aktifkan lagi".
2. "Bank & e-wallet yang dibaca": BCA (toggle), GoPay (toggle), "Tambah bank/e-wallet".
3. "Keamanan": Kunci dengan PIN (toggle), Sidik jari (toggle).
4. "Data": Export CSV / Excel, Backup (nilai: tujuan), Akun & kategori, Anggaran.
5. "Tampilan": Mode gelap (toggle; "Ikuti sistem" / "Aktif").
6. BottomNav (Pengaturan aktif).

### 11.9 Onboarding (3 langkah)
Semua langkah: StepDots di kiri atas, "Lewati" di kanan (langkah 1–2), tombol utama `lg` block di bawah.
1. **Sambutan:** ilustrasi blok warna (slab `olive`, cakram `terracotta`, blok `surface-sand`, bar pil), wordmark "Aru$" 56/800, judul "Catat uang tanpa ribet", isi "Aru$ membaca notifikasi bank & e-wallet, lalu mencatat transaksimu otomatis. Kamu tinggal cek." Tombol "Mulai"; ghost "Pulihkan dari backup".
2. **Pilih bank/e-wallet:** judul "Kamu pakai apa saja?", isi "Pilih bank & e-wallet yang notifikasinya mau dicatat. Tunai selalu tersedia." Daftar dengan kotak centang (BCA ✓, GoPay ✓, Mandiri, BRI, OVO, DANA). Tombol "Lanjut · 2 dipilih".
3. **Izin notifikasi:** tile ikon lonceng 88 `terracotta`, judul "Izinkan Aru$ membaca notifikasi", isi "Supaya transaksi BCA & GoPay tercatat sendiri tanpa kamu ketik." Tiga poin: "Hanya notifikasi dari BCA & GoPay yang dibaca", "Data tersimpan di HP kamu, tidak dikirim ke mana pun", "Bisa dimatikan kapan saja di Pengaturan". Tombol "Buka pengaturan izin"; ghost "Nanti saja, catat manual".

## 12. Contoh data

Akun: BCA (bank, ••4821) Rp 8.450.000 · GoPay (e-wallet) Rp 325.500 · Tunai Rp 410.000 · **Total Rp 9.185.500**.
Desember 2026: pemasukan Rp 12.500.000, pengeluaran Rp 4.236.700.

| Tanggal | Jam | Transaksi | Kategori | Akun | Nominal | Label |
|---|---|---|---|---|---|---|
| Kamis 10 Des | 19.42 | GoFood · Nasi Goreng Kambing | Makan & Minum | GoPay | −Rp 38.000 | Otomatis |
| Kamis 10 Des | 12.10 | Indomaret Point Sukabirus | Belanja | BCA | −Rp 56.300 | Otomatis, Perlu dicek |
| Kamis 10 Des | 07.55 | Top-up GoPay dari BCA | Transfer | BCA → GoPay | Rp 200.000 | Otomatis |
| Kamis 10 Des | 07.40 | Parkir motor | Transportasi | Tunai | −Rp 2.000 | |
| Rabu 9 Des | 18.20 | Transfer BCA ke Rina Aprilia | Kirim Uang | BCA | −Rp 150.000 | Otomatis |
| Rabu 9 Des | 08.05 | Pertamina SPBU Buah Batu | Transportasi | Tunai | −Rp 35.000 | |
| Rabu 9 Des | 07.58 | Kopi susu gula aren | Kopi & Jajan | GoPay | −Rp 24.000 | Otomatis |
| Senin 1 Des | 09.00 | Gaji Desember | Gaji | BCA | +Rp 11.000.000 | Otomatis |

Contoh teks notifikasi (input parser):
- BCA: "Transaksi Debit Rp56.300,00 di INDOMARET PT SUKABIRUS BDG pada 10/12 12:10."
- BCA: "Transfer Rp200.000,00 ke GOPAY 0812xxxx berhasil."
- GoPay: "Top up GoPay Rp200.000 dari BCA berhasil. Saldo kamu sekarang Rp363.500."
- GoPay: "Pembayaran GoFood Rp38.000 berhasil. Pesananmu sedang disiapkan."

Pengeluaran per kategori (Des): Makan & Minum 1.284.000 (`chart-1`) · Belanja 942.300 (`chart-2`) · Tagihan 803.500 (`chart-3`) · Transportasi 618.000 (`chart-4`) · Hiburan 289.900 (`chart-5`) · Lainnya 299.000 (`chart-6`).

Per bulan (pemasukan / pengeluaran): Jul 11,0 jt / 4,8 jt · Agu 11,0 / 5,6 · Sep 12,2 / 4,1 · Okt 11,0 / 6,3 · Nov 11,8 / 5,2 · Des 12,5 / 4,24.

Anggaran (terpakai / batas): Belanja 942.300 / 800.000 (118%, lewat) · Tagihan 803.500 / 900.000 (89%) · Makan & Minum 1.284.000 / 1.500.000 (86%) · Hiburan 289.900 / 400.000 (72%) · Transportasi 618.000 / 1.000.000 (62%).

## 13. Token mentah (JSON)

Salin langsung ke pipeline token (Style Dictionary, Tailwind config, Compose theme, dll.).

```json

{
  "name": "Aru$",
  "version": 1,
  "color": {
    "themes": [
      {
        "id": "light",
        "name": "Terang"
      },
      {
        "id": "dark",
        "name": "Gelap"
      }
    ],
    "tokens": [
      {
        "name": "bg",
        "value": {
          "light": "#ffe8d6",
          "dark": "#26241d"
        },
        "usage": "Latar halaman (krem / coklat-zaitun gelap). Kartu dan sheet duduk di atasnya."
      },
      {
        "name": "surface",
        "value": {
          "light": "#ffffff",
          "dark": "#322f27"
        },
        "usage": "Kartu, daftar transaksi, sheet, field input. Permukaan default untuk teks kecil."
      },
      {
        "name": "surface-sand",
        "value": {
          "light": "#ddbea9",
          "dark": "#463f34"
        },
        "usage": "Permukaan hangat sekunder: tombol sekunder, kartu akun Tunai, tab tidak aktif. Teks di atasnya selalu `ink-strong`."
      },
      {
        "name": "line",
        "value": {
          "light": "#f0ddcf",
          "dark": "#4a4438"
        },
        "usage": "Garis pemisah antar baris di dalam kartu dan garis grid chart. Dekoratif, bukan pembeda kontrol."
      },
      {
        "name": "ink",
        "value": {
          "light": "#6b705c",
          "dark": "#efe3d3"
        },
        "usage": "Teks utama (zaitun tua) di `surface` (5.1:1). Di `bg` krem hanya 4.3:1: pakai untuk teks 24px+ (nominal, judul besar); teks kecil langsung di `bg` pakai `ink-strong`. Gelap: 11:1 di `surface`."
      },
      {
        "name": "ink-strong",
        "value": {
          "light": "#4d5242",
          "dark": "#fbf3ea"
        },
        "usage": "Teks kecil di `bg`, `surface-sand`, `sage-soft` dan label penting. ≥4.5:1 di semua permukaan pada kedua tema."
      },
      {
        "name": "ink-muted",
        "value": {
          "light": "#6a6656",
          "dark": "#bdb4a5"
        },
        "usage": "Teks sekunder: meta transaksi (kategori · akun · jam), caption, deskripsi pengaturan. 5.8:1 di `surface`, 4.9:1 di `bg`; gelap 6.5:1 di `surface`. Jangan dipakai di `surface-sand` (3.3:1) — di sana pakai `ink-strong`."
      },
      {
        "name": "olive",
        "value": {
          "light": "#6b705c",
          "dark": "#a5a98f"
        },
        "usage": "Tombol utama, FAB (+), tab nav aktif, toggle aktif, progres anggaran normal. Isi teks/ikon dengan `on-olive`."
      },
      {
        "name": "on-olive",
        "value": {
          "light": "#ffffff",
          "dark": "#26241d"
        },
        "usage": "Teks dan ikon di atas `olive` (5.1:1 terang, 6.5:1 gelap)."
      },
      {
        "name": "terracotta",
        "value": {
          "light": "#cb997e",
          "dark": "#cb997e"
        },
        "usage": "Aksen utama & warna pengeluaran untuk isian: kartu GoPay, batang/segmen chart pengeluaran, tab Pengeluaran aktif, ikon kategori. Bukan warna teks di tema terang (2.4:1 di putih) — teks pengeluaran pakai `expense-ink`."
      },
      {
        "name": "on-terracotta",
        "value": {
          "light": "#3a2a20",
          "dark": "#2a1e16"
        },
        "usage": "Teks dan ikon di atas `terracotta` (5.9:1)."
      },
      {
        "name": "terracotta-soft",
        "value": {
          "light": "#f6e1d3",
          "dark": "#4a372c"
        },
        "usage": "Latar lembut untuk ikon kategori pengeluaran dan kategori terpilih di grid."
      },
      {
        "name": "expense-ink",
        "value": {
          "light": "#8f553a",
          "dark": "#ddaa8e"
        },
        "usage": "Nominal dan teks pengeluaran (selalu dengan tanda −). 6.0:1 di `surface`, 5.0:1 di `bg`, 4.8:1 di `terracotta-soft`; gelap 6.4:1 di `surface`."
      },
      {
        "name": "income",
        "value": {
          "light": "#7e9a63",
          "dark": "#9db582"
        },
        "usage": "Hijau lembut untuk isian pemasukan: batang chart, ikon panah masuk, tab Pemasukan aktif (dengan `on-income`)."
      },
      {
        "name": "on-income",
        "value": {
          "light": "#1f2a16",
          "dark": "#1f2a16"
        },
        "usage": "Teks/ikon di atas `income` (6.2:1 terang)."
      },
      {
        "name": "income-soft",
        "value": {
          "light": "#e3ead5",
          "dark": "#333a28"
        },
        "usage": "Latar lembut ikon pemasukan dan badge Pemasukan."
      },
      {
        "name": "income-ink",
        "value": {
          "light": "#4e6b3c",
          "dark": "#b5cb9c"
        },
        "usage": "Nominal dan teks pemasukan (selalu dengan tanda +). 6.0:1 di `surface`, 5.1:1 di `bg`, 4.9:1 di `income-soft`; gelap 7.6:1 di `surface`. Terangnya mirip `expense-ink`: pembeda selalu tanda +/− dan ikon panah, bukan warna saja."
      },
      {
        "name": "sage",
        "value": {
          "light": "#b7b7a4",
          "dark": "#7c7d6c"
        },
        "usage": "Netral/sekunder untuk isian: jalur progress bar kosong, ikon nonaktif, segmen chart 'Lainnya', handle sheet. Bukan warna teks."
      },
      {
        "name": "sage-soft",
        "value": {
          "light": "#ecebe1",
          "dark": "#3a3830"
        },
        "usage": "Latar badge 'Otomatis', chip filter tidak terpilih, tile ikon netral. Teks di atasnya `ink-strong`."
      },
      {
        "name": "warning",
        "value": {
          "light": "#e2b45c",
          "dark": "#e2b45c"
        },
        "usage": "Isian progress anggaran 80–100% dan titik penanda 'Perlu dicek'."
      },
      {
        "name": "warning-soft",
        "value": {
          "light": "#fbebc8",
          "dark": "#4a3e22"
        },
        "usage": "Latar badge 'Perlu dicek', alert peringatan anggaran, penanda duplikat."
      },
      {
        "name": "warning-ink",
        "value": {
          "light": "#85590f",
          "dark": "#ebc77e"
        },
        "usage": "Teks peringatan di `warning-soft` (5.2:1) dan `surface` (6.1:1); gelap 7:1."
      },
      {
        "name": "danger",
        "value": {
          "light": "#a84b33",
          "dark": "#e08a72"
        },
        "usage": "Tombol Hapus, progress anggaran >100%, aksi geser Hapus. Isi dengan `on-danger`. Juga teks bahaya di `surface` (5.6:1 terang)."
      },
      {
        "name": "on-danger",
        "value": {
          "light": "#ffffff",
          "dark": "#26241d"
        },
        "usage": "Teks/ikon di atas `danger`."
      },
      {
        "name": "danger-soft",
        "value": {
          "light": "#fbe9e2",
          "dark": "#4d2e25"
        },
        "usage": "Latar alert 'Lewat anggaran'."
      },
      {
        "name": "focus",
        "value": {
          "light": "#4d5242",
          "dark": "#e3c3a6"
        },
        "usage": "Cincin fokus keyboard 2px, offset 2px. ≥4.5:1 di `surface`, `bg` dan `surface-sand` pada kedua tema."
      },
      {
        "name": "scrim",
        "value": {
          "light": "rgba(43, 38, 30, 0.45)",
          "dark": "rgba(10, 9, 6, 0.6)"
        },
        "usage": "Lapisan di belakang dialog konfirmasi dan bottom sheet."
      },
      {
        "name": "chart-1",
        "value": {
          "light": "#cb997e",
          "dark": "#cb997e"
        },
        "usage": "Kategori #1 di donut/legend (Makan & Minum)."
      },
      {
        "name": "chart-2",
        "value": {
          "light": "#6b705c",
          "dark": "#a5a98f"
        },
        "usage": "Kategori #2 (Belanja)."
      },
      {
        "name": "chart-3",
        "value": {
          "light": "#ddbea9",
          "dark": "#8a7564"
        },
        "usage": "Kategori #3 (Tagihan)."
      },
      {
        "name": "chart-4",
        "value": {
          "light": "#7e9a63",
          "dark": "#9db582"
        },
        "usage": "Kategori #4 (Transportasi)."
      },
      {
        "name": "chart-5",
        "value": {
          "light": "#8f553a",
          "dark": "#e7c0a6"
        },
        "usage": "Kategori #5 (Hiburan)."
      },
      {
        "name": "chart-6",
        "value": {
          "light": "#b7b7a4",
          "dark": "#7c7d6c"
        },
        "usage": "Kategori #6 / 'Lainnya'."
      }
    ]
  },
  "type": {
    "fonts": [],
    "families": {
      "sans": "\"Plus Jakarta Sans\", ui-sans-serif, system-ui, sans-serif"
    },
    "groups": [
      {
        "name": "Nominal",
        "family": "sans",
        "styles": [
          {
            "name": "amount-input",
            "fontSize": "48px",
            "lineHeight": "56px",
            "fontWeight": 800,
            "letterSpacing": "-0.03em",
            "sample": "Rp 38.000",
            "usage": "Input nominal di layar Tambah/Edit transaksi. Angka tabular."
          },
          {
            "name": "amount-display",
            "fontSize": "40px",
            "lineHeight": "46px",
            "fontWeight": 800,
            "letterSpacing": "-0.03em",
            "sample": "Rp 9.185.500",
            "usage": "Total saldo di Beranda, total di Laporan."
          },
          {
            "name": "amount-lg",
            "fontSize": "26px",
            "lineHeight": "32px",
            "fontWeight": 700,
            "letterSpacing": "-0.02em",
            "sample": "Rp 8.450.000",
            "usage": "Saldo di kartu akun, ringkasan pemasukan/pengeluaran."
          },
          {
            "name": "amount-md",
            "fontSize": "16px",
            "lineHeight": "22px",
            "fontWeight": 700,
            "letterSpacing": "-0.01em",
            "sample": "−Rp 56.300",
            "usage": "Nominal di baris transaksi dan anggaran."
          }
        ]
      },
      {
        "name": "Teks",
        "family": "sans",
        "styles": [
          {
            "name": "title",
            "fontSize": "22px",
            "lineHeight": "28px",
            "fontWeight": 700,
            "letterSpacing": "-0.01em",
            "sample": "Laporan Desember",
            "usage": "Judul layar di top bar."
          },
          {
            "name": "heading",
            "fontSize": "17px",
            "lineHeight": "24px",
            "fontWeight": 700,
            "sample": "Transaksi terakhir",
            "usage": "Judul seksi di dalam layar."
          },
          {
            "name": "body",
            "fontSize": "15px",
            "lineHeight": "22px",
            "fontWeight": 400,
            "sample": "Aru$ membaca notifikasi BCA dan GoPay untukmu.",
            "usage": "Teks isi, deskripsi onboarding."
          },
          {
            "name": "body-strong",
            "fontSize": "15px",
            "lineHeight": "22px",
            "fontWeight": 600,
            "sample": "Indomaret Point",
            "usage": "Nama transaksi/merchant, judul baris pengaturan."
          },
          {
            "name": "label",
            "fontSize": "13px",
            "lineHeight": "18px",
            "fontWeight": 500,
            "sample": "Makan & Minum · GoPay · 19.42",
            "usage": "Meta transaksi, label field, label nav."
          },
          {
            "name": "caption",
            "fontSize": "12px",
            "lineHeight": "16px",
            "fontWeight": 600,
            "sample": "Otomatis",
            "usage": "Badge, label chip kecil, keterangan chart."
          },
          {
            "name": "overline",
            "fontSize": "11px",
            "lineHeight": "14px",
            "fontWeight": 700,
            "letterSpacing": "0.08em",
            "sample": "RABU, 10 DESEMBER",
            "usage": "Header grup tanggal & judul grup pengaturan (huruf kapital)."
          }
        ]
      }
    ]
  },
  "spacing": {
    "tokens": [
      {
        "name": "space-1",
        "value": "4px",
        "usage": "Jarak ikon–teks di badge."
      },
      {
        "name": "space-2",
        "value": "8px",
        "usage": "Jarak antar chip, antar baris meta."
      },
      {
        "name": "space-3",
        "value": "12px",
        "usage": "Jarak tile ikon ke teks di baris transaksi; gap grid kategori."
      },
      {
        "name": "space-4",
        "value": "16px",
        "usage": "Padding kartu dan baris; margin samping layar."
      },
      {
        "name": "space-5",
        "value": "20px",
        "usage": "Padding horizontal tombol; padding kartu saldo."
      },
      {
        "name": "space-6",
        "value": "24px",
        "usage": "Jarak antar seksi di dalam layar."
      },
      {
        "name": "space-8",
        "value": "32px",
        "usage": "Ruang lapang di atas nominal besar dan antar langkah onboarding."
      },
      {
        "name": "space-10",
        "value": "40px",
        "usage": "Ruang kosong ekstra di onboarding dan state kosong."
      }
    ]
  },
  "radius": {
    "tokens": [
      {
        "name": "radius-sm",
        "value": "8px",
        "usage": "Badge, tile ikon kecil, batang chart."
      },
      {
        "name": "radius-md",
        "value": "12px",
        "usage": "Tile ikon kategori, chip, tombol kecil, field pencarian."
      },
      {
        "name": "radius-lg",
        "value": "16px",
        "usage": "Radius default: kartu, tombol, field input, kartu akun."
      },
      {
        "name": "radius-xl",
        "value": "24px",
        "usage": "Bottom sheet, dialog, bingkai layar."
      },
      {
        "name": "radius-pill",
        "value": "999px",
        "usage": "FAB, toggle, progress bar, segmented tabs."
      }
    ]
  },
  "shadow": {
    "tokens": [
      {
        "name": "shadow-card",
        "value": {
          "light": "0 1px 2px rgba(107, 112, 92, 0.08), 0 6px 20px rgba(107, 112, 92, 0.08)",
          "dark": "0 1px 2px rgba(0, 0, 0, 0.35)"
        },
        "usage": "Kartu di atas `bg`. Sangat lembut; banyak ruang kosong lebih penting dari bayangan."
      },
      {
        "name": "shadow-fab",
        "value": {
          "light": "0 6px 18px rgba(107, 112, 92, 0.35)",
          "dark": "0 6px 18px rgba(0, 0, 0, 0.5)"
        },
        "usage": "FAB (+) dan dialog."
      }
    ]
  }
}
```
