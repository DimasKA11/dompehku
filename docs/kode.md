# Dokumentasi kode Dompehku

Penjelasan cara kerja kodenya. Cara memasang, daftar perintah, dan kolom database ada di [README](../README.md). Langkah menambah fitur sendiri ada di [menambah-fitur.md](menambah-fitur.md).

## Gambaran besar

Tidak ada server. Layar meminta data ke `queries.ts`, dan `queries.ts` membaca atau menulis SQLite di HP.

```
Layar (src/app)
  ├─ Komponen (src/components)      bagian tampilan yang dipakai ulang
  ├─ Query (src/db/queries.ts)      satu-satunya jalan ke data keuangan
  │    └─ Koneksi (src/db/client.ts) → SQLite
  ├─ Hook (src/hooks)               menyegarkan data saat layar tampil
  └─ Logika (src/lib)               format, perhitungan, warna, kunci, pengingat
```

Aturan yang dijaga:

- Layar dan komponen tidak menulis SQL.
- Fungsi di `format.ts` dan `summary.ts` tidak menyentuh database atau layar, jadi mudah dites.
- Uang selalu bilangan bulat rupiah. Format `Rp 15.000` hanya dibuat saat ditampilkan.
- Tanggal disimpan sebagai teks `YYYY-MM-DD`, bulan sebagai `YYYY-MM`. Teks seperti ini bisa langsung diurutkan dan dibandingkan.

## Saat aplikasi dibuka

Semuanya terjadi di `src/app/_layout.tsx`:

1. `client.ts` membuka `dompehku.db` dan menyalakan `PRAGMA foreign_keys`, supaya transaksi tidak bisa menunjuk kategori yang tidak ada.
2. `useMigrations` menjalankan migrasi di `drizzle/` yang belum pernah dijalankan di HP itu. Kategori bawaan juga masuk lewat migrasi (`0001_default_categories.sql`), jadi hanya terisi sekali.
3. Sebelum migrasi selesai, tidak ada layar yang tampil. Kalau gagal, pesan errornya ditampilkan.
4. Font Nunito dimuat. Kalau gagal, aplikasi tetap jalan dengan font bawaan HP.
5. `SplashScreen.hide()` menutup layar awal Android. Expo Router baru menutupnya setelah ada layar yang tampil, padahal `Intro` muncul lebih dulu.
6. `Intro` tampil sekitar 2 detik, atau sampai diketuk.
7. `AppLock` membungkus semua layar dan menutupinya kalau kunci aktif. Ia menunggu intro selesai, supaya permintaan sidik jari tidak menutupi intro.
8. `Stack` dari Expo Router menampilkan tab pertama, yaitu beranda.

## Navigasi

Nama file di `src/app/` menjadi alamat layar. Ada dua kelompok:

- **Tab**, di `src/app/(tabs)/`: Beranda, Histori, Grafik, dan Pengaturan. Navbar terlihat di sini. Tanda kurung berarti nama foldernya tidak ikut masuk ke alamat, jadi `(tabs)/history.tsx` beralamat `/history`.
- **Layar penuh**, langsung di `src/app/`: form transaksi, anggaran, kategori, transaksi berulang, dan Tentang. Layar ini menutupi navbar, supaya navbar tidak terpencet waktu mengetik.

`TabBar` menggambar navbar. Judul dan ikon tab diambil dari `(tabs)/_layout.tsx`, dan tombol (+) disisipkan di tengah.

## Alur: menyimpan transaksi

1. Tombol **(+)** membuka `transaction.tsx`. Kalau alamatnya membawa `id`, layar yang sama dipakai untuk mengubah, dan data lama diambil dengan `getTransaction`.
2. React Hook Form menyimpan isi form. `AmountInput` membuang semua selain angka dan memberikan `number`.
3. **Simpan** memeriksa isi form dengan skema Zod `transactionInput`. Kalau salah, pesannya tampil di bawah isian.
4. Kalau benar, `onValid` memanggil `saveTransaction`. Ada `id` berarti ubah, tanpa `id` berarti tambah.
5. `router.back()` kembali ke layar sebelumnya. Hook `useRefresh` di layar itu memuat ulang datanya.

Penanda `saved` memakai `useRef`, bukan state. Dua ketukan cepat bisa masuk sebelum layar digambar ulang, dan dengan state transaksi pernah tersimpan dua kali.

Jenis transaksi tidak disimpan di tabel `transactions`. Jenisnya selalu mengikuti kategori, jadi keduanya tidak mungkin berbeda.

## Alur: transaksi berulang

1. Kalau **Ulangi tiap bulan** menyala, `saveRecurring` menyimpan transaksinya sekaligus satu aturan di tabel `recurring`.
2. `firstRepeat` menentukan tanggal berikutnya, selalu setelah hari ini. Tanggal yang sudah lewat tidak diisi mundur.
3. Setiap kali sebuah tab data tampil (Beranda, Histori, atau Grafik) atau aplikasi dibuka kembali, `useRefresh` memanggil `addDueRecurring`. Fungsi ini mencatat semua yang sudah jatuh tempo, termasuk bulan-bulan saat aplikasi tidak dibuka. `nextDate` maju dalam transaksi database yang sama, jadi tidak ada yang tercatat dua kali.

Tanggal aslinya disimpan di `day`. Karena itu tanggal 31 menjadi 28 di bulan Februari, lalu kembali ke 31 di bulan Maret.

Tidak ada proses di latar belakang. Kalau aplikasi tidak dibuka, transaksinya baru tercatat saat dibuka lagi, dengan tanggal yang benar.

## `src/db`

| File | Isi |
|---|---|
| `schema.ts` | Bentuk tabel. Sumber untuk membuat migrasi |
| `client.ts` | Membuka database dan mengekspor `db` |
| `queries.ts` | Semua query, ditambah validasi data masuk |

Fungsi di `queries.ts`:

| Fungsi | Kegunaan |
|---|---|
| `getBalance()` | Saldo dari semua bulan |
| `getMonthTotals(month)` | Total per kategori dalam sebulan, terbesar dulu. Kategori beranggaran ikut muncul walau totalnya 0 |
| `getMonthHistory(lastMonth, count)` | Pemasukan dan pengeluaran beberapa bulan untuk grafik. Bulan kosong diisi 0 |
| `listTransactions(month)` | Daftar transaksi sebulan, terbaru dulu |
| `findTransactions({ text, type, month })` | Isi tab Histori. Semua saringan boleh dikosongkan. `text` mencari di catatan, nama kategori, dan nominal yang persis sama. Tanpa `month`, daftarnya paling banyak 100 terbaru, tetapi jumlah dan totalnya mencakup semua hasil |
| `getTransaction(id)` | Satu transaksi untuk form ubah |
| `saveTransaction(input, id?)` | Tambah atau ubah |
| `deleteTransaction(id)` | Hapus |
| `listCategories()` | Semua kategori |
| `addCategory(name, type)` | Tambah kategori dan mengembalikan `id`. Nama yang sudah ada dipakai lagi, besar kecil huruf diabaikan |
| `renameCategory(id, name)` | Ganti nama. Mengembalikan `false` kalau nama sudah dipakai |
| `countCategoryUse(id)` | Berapa transaksi dan transaksi berulang yang memakai kategori |
| `deleteCategory(id, moveTo?)` | Memindahkan pemakainya ke `moveTo`, lalu menghapus. Tanpa `moveTo`, kategori yang masih dipakai tidak bisa dihapus |
| `firstRepeat(date, today)` | Tanggal pengulangan pertama |
| `saveRecurring(input, today)` | Simpan transaksi dan aturan pengulangannya |
| `listRecurring()` | Semua aturan pengulangan |
| `deleteRecurring(id)` | Hentikan pengulangan. Transaksi yang sudah tercatat tetap ada |
| `addDueRecurring(today)` | Catat semua yang sudah jatuh tempo |
| `saveBudgets(budgets)` | Simpan anggaran. Nilai 0 menghapus batas |
| `createBackup()` | Semua data dalam bentuk objek |
| `parseBackup(text)` | Memeriksa isi file cadangan. Melempar error kalau tidak valid |
| `restoreBackup(backup)` | Mengganti semua data |

`restoreBackup` berjalan dalam satu transaksi database. Kalau satu baris gagal, semuanya dibatalkan dan data lama tetap ada. Data dimasukkan per 500 baris karena SQLite membatasi jumlah nilai dalam satu perintah.

Query berjalan sinkron. Untuk data pribadi di HP ini cukup cepat dan kodenya lebih sederhana.

## `src/lib`

**`format.ts`** mengubah data menjadi teks, dan sebaliknya.

| Fungsi | Contoh |
|---|---|
| `formatRupiah(15000)` | `Rp 15.000` |
| `formatCompact(1500000)` | `1,5 jt`, untuk sumbu grafik |
| `formatMonth('2026-12')` | `Desember 2026` |
| `formatMonthShort('2026-12')` | `Des` |
| `formatDate('2026-12-24')` | `24 Des 2026` |
| `formatDay('2026-12-24')` | `Hari ini`, `Kemarin`, atau nama hari dan tanggal. Tahun ditulis kalau bukan tahun ini |
| `today()`, `currentMonth()` | `2026-12-24`, `2026-12` |
| `toDateString(date)` | `Date` menjadi `2026-12-24` |
| `parseDate('2026-12-24')` | Teks menjadi `Date` |
| `shiftMonth('2026-12', 1)` | `2027-01` |
| `dayInMonth('2027-02', 31)` | `2027-02-28` |

Pakai `today` atau `toDateString`, jangan `toISOString()`. `toISOString()` memakai waktu UTC, jadi transaksi sebelum jam 7 pagi WIB akan tercatat di hari sebelumnya.

**`summary.ts`** berisi perhitungan: `budgetStatus` (`ok`, `near` mulai 80%, `over` kalau lewat), `groupByDay` untuk daftar per hari, `niceMax` untuk angka teratas sumbu grafik, `skyTime` (siang mulai jam 5, sore mulai jam 16, malam mulai jam 19), dan `mascotMood`.

**`colors.js`** berisi semua warna tema. **`header.ts`** berisi gaya bagian atas layar.

**`app-lock.ts`** berisi aturan kunci. `unlock` meminta sidik jari, wajah, atau PIN HP. `shouldRelock` menentukan kapan harus terkunci lagi.

**`reminder.ts`** berisi `getReminder` dan `setReminder`. Setiap perubahan membatalkan jadwal lama dulu, supaya tidak ada dua pengingat.

## `src/hooks`

**`useRefresh(load)`** menjalankan `load` setiap kali layar tampil dan setiap kali aplikasi kembali dibuka. Transaksi berulang yang jatuh tempo dicatat dulu, jadi datanya selalu lengkap. Setiap tab yang menampilkan data keuangan harus memakainya.

## `src/components`

| Komponen | Kegunaan |
|---|---|
| `AmountInput` | Isian rupiah dengan titik ribuan. File ini juga mengekspor `inputClass`, gaya isian yang dipakai bersama |
| `AppLock` | Menutupi aplikasi saat terkunci |
| `BalanceScene` | Saldo di atas langit bergaya anime, digambar dengan `react-native-svg`. Warnanya mengikuti siang, sore, dan malam. Pemandangannya hanya hiasan |
| `BottomBar` | Tempat tombol utama di bawah layar |
| `Button` | Tombol tebal yang turun saat ditekan, dengan variasi `primary`, `secondary`, dan `danger` |
| `CategoryIcon` | Kotak berisi emoji, atau huruf pertama untuk kategori buatan sendiri |
| `CategoryPicker` | Pilihan kategori berbentuk kotak, dipakai di form transaksi dan hapus kategori |
| `CategorySpending` | Baris kategori dengan batang anggaran |
| `DateField` | Tombol tanggal yang membuka pemilih tanggal |
| `GrowingBar` | Batang yang tumbuh dari nol, dipakai di anggaran dan grafik |
| `Intro` | Pembuka saat aplikasi dinyalakan |
| `Mascot` | Karakter anime bertudung kucing. `mood` menentukan wajahnya: `happy`, `worried` kalau ada anggaran yang hampir habis atau lewat, `sleepy` di malam hari |
| `MonthChart` | Grafik batang per bulan |
| `MonthSwitcher` | Nama bulan di antara tombol sebelumnya dan berikutnya |
| `Panel` | Kartu tebal, seperti panel di menu game |
| `Toggle` | Sakelar dengan warna aplikasi |
| `TabBar`, `TabIcon` | Navbar di bawah dan ikonnya |
| `TransactionRow` | Satu baris transaksi, dipakai di beranda dan Histori |
| `Text` | Teks dengan font aplikasi. Pakai ini, bukan `Text` dari React Native |

### Cara kerja `AppLock`

- Layar di belakangnya tetap ada, hanya tertutup. Karena itu form yang belum disimpan tidak hilang.
- `leftAt` mencatat kapan aplikasi ditinggalkan. Saat kembali, `shouldRelock` membandingkannya dengan waktu sekarang.
- Layar PIN Android ikut dihitung sebagai meninggalkan aplikasi. Karena itu `leftAt` dikosongkan setelah berhasil dibuka.
- `asking` mencegah dua permintaan sidik jari muncul bersamaan.

## Tampilan

Gaya ditulis sebagai kelas Tailwind di `className`, yang diterjemahkan NativeWind ke gaya React Native. Tulis nama kelas secara utuh. Kelas yang dirangkai seperti `` `bg-${warna}-600` `` tidak akan ditemukan saat build.

Temanya game santai bergaya anime: langit yang mengikuti waktu, maskot bertudung kucing, kartu dan tombol tebal, dan huruf bulat (Nunito). Semua warna ada di `src/lib/colors.js`, yang dibaca oleh `tailwind.config.js`:

| Nama | Dipakai untuk |
|---|---|
| `cream`, `paper`, `line` | Latar layar, latar kartu, garis tepi |
| `sand` | Sakelar mati dan batang tanpa anggaran |
| `ink`, `muted` | Teks utama, teks tambahan |
| `leaf` | Hijau: tombol utama dan pemasukan |
| `clay` | Terakota: pengeluaran, hapus, dan anggaran yang lewat |
| `honey` | Kuning: anggaran hampir habis |

- Pasangan hijau dan terakota di grafik sudah diperiksa supaya bisa dibedakan orang buta warna. Periksa lagi kalau warnanya diganti.
- Warna pemandangan dan maskot ditulis langsung di komponennya, karena hanya dipakai di gambar itu. Bagian atas langit sengaja gelap supaya teks saldo yang putih tetap terbaca.
- Logo aslinya ada di `assets/logo.svg`: kepala kucing dari dua bentuk tajam. Ikon PNG di `assets/images/` dibuat dari file itu, jadi harus dibuat ulang kalau logonya diubah.
- Animasi memakai `react-native-reanimated` dengan gaya seperti CSS (`animationName`, `transitionProperty`). Animasi yang terus berulang ada di `BalanceScene` dan `Mascot`.
- Beranda tetap terpasang di bawah layar lain, jadi `BalanceScene` menghentikan animasinya saat layar lain dibuka supaya hemat baterai.
- Animasi berulang, batang, dan intro tidak bergerak kalau HP diatur untuk mengurangi animasi. Intro tetap tampil, tetapi diam.
- Tebal huruf diatur dengan `font-body`, `font-strong`, dan `font-heavy`. Kelas `font-bold` tidak dipakai, karena Android perlu satu file font untuk setiap ketebalan.
- Bagian yang tidak membaca kelas Tailwind, seperti navigasi, sakelar, dan ikon, mengimpor warna dari `colors.js`.

## Test

Test ada di samping file yang dites, dengan akhiran `.test.ts`. Tidak ada HP yang diperlukan:

- `__mocks__/expo-sqlite.ts` mengganti SQLite HP dengan SQLite bawaan Node. Query yang dites adalah query yang sebenarnya, bukan tiruan.
- `migrations.test.ts` memastikan data dari versi pertama tetap utuh setelah database diperbarui.
- Sensor sidik jari dan notifikasi ditiru dengan `jest.mock`, jadi keduanya tetap perlu dicoba di HP.

Layar belum punya test otomatis.

## Konfigurasi

| File | Kegunaan |
|---|---|
| `app.json` | Nama, ikon, dan plugin Expo |
| `babel.config.js` | Menyalakan NativeWind dan membuat file `.sql` bisa di-import |
| `metro.config.js` | Mengenalkan `.sql` dan `global.css` ke Metro |
| `drizzle.config.ts` | Lokasi skema dan migrasi |
| `tailwind.config.js` | Font tema, serta file mana yang dicari kelas Tailwind-nya. Warnanya dari `src/lib/colors.js` |
| `.prettierrc.json` | Gaya penulisan untuk `npm run format` |
