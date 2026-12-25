# Dompehku

Aplikasi pencatat keuangan pribadi. Fokus saat ini: Android. Semua data disimpan di HP, tanpa akun dan tanpa server.

- [docs/kode.md](docs/kode.md): cara kerja kodenya
- [docs/menambah-fitur.md](docs/menambah-fitur.md): langkah mengubah dan menambah fitur sendiri

## Fitur

- Catat, ubah, dan hapus pemasukan dan pengeluaran dalam rupiah bulat
- Transaksi berulang yang tercatat otomatis tiap bulan
- Histori per bulan dan pencarian di semua bulan
- Kategori bawaan dan buatan sendiri, bisa diganti nama dan dihapus
- Saldo, ringkasan bulanan, dan grafik 6 bulan
- Anggaran bulanan per kategori dengan peringatan
- Pengingat harian lewat notifikasi
- Kunci aplikasi dengan sidik jari, wajah, atau PIN HP
- Ekspor dan impor cadangan data

## Menjalankan

Perlu Node.js dan aplikasi Expo Go di HP. HP dan laptop harus di Wi-Fi yang sama.

```sh
npm install
npx expo start
```

Pindai kode QR yang muncul dengan Expo Go. Tekan `Ctrl+C` untuk berhenti.

| Perintah | Fungsi |
|---|---|
| `npm run check` | Menjalankan `typecheck`, `lint`, dan `test` sekaligus |
| `npm run format` | Merapikan penulisan kode |
| `npm test` | Menjalankan semua test |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm run lint` | Memeriksa gaya dan kesalahan umum |
| `npm run db:generate` | Membuat migrasi setelah skema database berubah |

Pasang library baru dengan `npx expo install <nama>`, supaya versinya cocok dengan Expo SDK proyek ini.

Kalau `npm run typecheck` menolak alamat layar yang baru dibuat, jalankan `npx expo start` sekali. Daftar alamat layar dibuat ulang saat server mulai.

## Teknologi

| Kebutuhan | Library |
|---|---|
| Aplikasi | React Native, Expo SDK 58, TypeScript |
| Navigasi | Expo Router |
| Database | SQLite (`expo-sqlite`) dan Drizzle ORM |
| Form dan validasi | React Hook Form dan Zod |
| Tampilan | NativeWind (Tailwind), font Nunito, gambar SVG (`react-native-svg`), animasi (`react-native-reanimated`) |
| Notifikasi | `expo-notifications`, hanya notifikasi lokal |
| Kunci aplikasi | `expo-local-authentication` |
| Test | Jest |

Grafik dibuat dari komponen `View` biasa, tanpa library grafik.

## Struktur

```
src/app/          Layar. Setiap file adalah satu halaman.
  _layout.tsx       Migrasi database, intro, kunci aplikasi, navigasi
  (tabs)/           Layar yang punya navbar
    _layout.tsx       Daftar tab
    index.tsx         Beranda
    history.tsx       Histori dan pencarian
    stats.tsx         Grafik 6 bulan
    settings.tsx      Kunci, pengingat, ekspor, impor
  transaction.tsx   Tambah dan ubah transaksi
  budget.tsx        Anggaran bulanan
  recurring.tsx     Transaksi berulang
  categories.tsx    Daftar kategori
  category.tsx      Ganti nama dan hapus kategori
  about.tsx         Pembuat dan teknologi
src/components/   Komponen yang dipakai layar
src/db/           Skema, koneksi, dan semua query
src/hooks/        Menyegarkan data saat layar tampil
src/lib/          Format, perhitungan, warna, kunci, dan pengingat
drizzle/          Migrasi database
__mocks__/        Pengganti SQLite untuk test
```

Layar tidak menulis SQL sendiri. Semua akses data transaksi, kategori, dan anggaran lewat `src/db/queries.ts`.

## Data

**`categories`**

| Kolom | Isi |
|---|---|
| `id` | Nomor kategori |
| `name` | Nama, unik untuk setiap jenis |
| `type` | `income` atau `expense` |
| `budget` | Batas per bulan dalam rupiah, `null` kalau tanpa batas |

**`transactions`**

| Kolom | Isi |
|---|---|
| `id` | Nomor transaksi |
| `amount` | Rupiah bulat, selalu lebih dari 0 |
| `categoryId` | Kategori. Jenis transaksi mengikuti jenis kategorinya |
| `date` | Tanggal lokal, `YYYY-MM-DD` |
| `note` | Catatan, boleh kosong |

**`recurring`**

| Kolom | Isi |
|---|---|
| `id` | Nomor aturan |
| `amount`, `categoryId`, `note` | Isi transaksi yang akan dicatat |
| `day` | Tanggal dalam bulan, 1 sampai 31 |
| `nextDate` | Tanggal pencatatan berikutnya, `YYYY-MM-DD` |

Pengaturan kunci dan pengingat disimpan terpisah di `expo-sqlite/kv-store`. Keduanya tidak ikut diekspor.

### Mengubah database

1. Ubah `src/db/schema.ts`.
2. Jalankan `npm run db:generate`.
3. Baca file SQL baru di `drizzle/`, pastikan data lama tidak hilang.
4. Kalau kolom baru ikut diekspor, beri nilai bawaan di `backupSchema` supaya cadangan lama tetap bisa diimpor.

Jangan mengubah migrasi yang sudah pernah dijalankan di HP. Buat migrasi baru.

### File cadangan

File JSON berisi `app`, `version`, `categories`, `transactions`, dan `recurring`. Impor memeriksa isinya dulu, lalu mengganti semua data dalam satu transaksi database. Kalau gagal di tengah jalan, data lama tetap utuh. File ini tidak dienkripsi.

## Perilaku yang perlu diketahui

- **Anggaran** berlaku sama untuk semua bulan. Mengubahnya juga mengubah perbandingan bulan lalu. Peringatan mulai di 80%.
- **Transaksi berulang** dicatat saat aplikasi dibuka, bukan di latar belakang. Bulan yang terlewat ikut diisi. Isinya belum bisa diubah: hentikan, lalu buat lagi.
- **Menghapus kategori** yang masih dipakai mengharuskan memilih penggantinya, jadi tidak ada transaksi yang hilang.
- **Kunci aplikasi** aktif lagi setelah aplikasi ditinggal 1 menit. Kunci menutupi layar, tetapi tidak mengenkripsi database. Kalau kunci layar HP dihapus, aplikasi terbuka tanpa bertanya supaya pemilik tidak kehilangan akses.
- **Pengingat** bisa terlambat beberapa menit karena Android menghemat baterai.
- **Expo Go di Android** menampilkan peringatan bahwa push notification tidak tersedia. Itu wajar, karena aplikasi ini hanya memakai notifikasi lokal.

## Belum ada

Mengubah transaksi berulang, beberapa dompet, mode gelap, dan sinkronisasi.

## Pembuat

Dimas Kartiko Aji
