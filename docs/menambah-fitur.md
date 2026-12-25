# Panduan mengubah dan menambah fitur

Untuk mengerjakan Dompehku sendiri, tanpa bantuan AI. Penjelasan cara kerja kodenya ada di [kode.md](kode.md).

## Mau ubah apa, buka file mana

| Yang mau diubah | File |
|---|---|
| Warna | `src/lib/colors.js` |
| Tab di bawah: urutan, judul, ikon | `src/app/(tabs)/_layout.tsx` |
| Gambar ikon tab | `src/components/tab-icon.tsx` |
| Tampilan navbar dan tombol (+) | `src/components/tab-bar.tsx` |
| Isi beranda | `src/app/(tabs)/index.tsx` |
| Histori dan pencarian | `src/app/(tabs)/history.tsx` |
| Form transaksi | `src/app/transaction.tsx` |
| Karakter anime | `src/components/mascot.tsx` |
| Langit, awan, dan kelopak sakura | `src/components/balance-scene.tsx` |
| Jam siang, sore, dan malam | `skyTime` di `src/lib/summary.ts` |
| Batas peringatan anggaran (80%) | `budgetStatus` di `src/lib/summary.ts` |
| Intro | `src/components/intro.tsx` |
| Emoji kategori | `src/components/category-icon.tsx` |
| Pesan pengingat harian | `src/lib/reminder.ts` |
| Lama sebelum terkunci lagi (1 menit) | `src/lib/app-lock.ts` |
| Nama pembuat dan daftar teknologi | `src/app/about.tsx`, dan nama di `src/components/intro.tsx` |
| Ambil atau simpan data | `src/db/queries.ts` |
| Tabel database | `src/db/schema.ts` |

Mencari sesuatu yang tidak ada di tabel? Tekan `Ctrl+Shift+F` di VS Code, lalu cari tulisan yang tampil di layar, misalnya "Atur anggaran". Hasilnya langsung menunjuk ke filenya.

## Alur kerja

1. Simpan keadaan sekarang ke git, supaya bisa kembali kalau salah: `git add -A`, lalu `git commit -m "sebelum fitur X"`.
2. Jalankan `npx expo start` dan buka aplikasinya di HP. Perubahan langsung tampil setelah file disimpan.
3. Ubah kodenya sedikit demi sedikit, dan lihat hasilnya di HP setiap kali.
4. Jalankan `npm run check`. Perintah ini memeriksa tipe, lint, dan semua test.
5. Commit lagi kalau semuanya lolos.

`npm run check` berhenti di masalah pertama. Baca pesan yang paling atas dulu: di situ ada nama file dan nomor barisnya.

## Resep

### Menambah layar biasa

Layar biasa menutupi seluruh layar, tanpa navbar.

1. Buat `src/app/tips.tsx`:

   ```tsx
   import { ScrollView } from 'react-native';

   import { Panel } from '@/components/panel';
   import { Text } from '@/components/text';

   /** Screen "Tips": short saving tips. */
   export default function TipsScreen() {
     return (
       <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
         <Panel>
           <Text className="text-base text-ink">Catat pengeluaran begitu terjadi.</Text>
         </Panel>
       </ScrollView>
     );
   }
   ```

2. Beri judul di `src/app/_layout.tsx`, di samping layar lain:

   ```tsx
   <Stack.Screen name="tips" options={{ title: 'Tips' }} />
   ```

3. Buka dari layar lain. Alamatnya sama dengan nama file. Contohnya di `settings.tsx`:

   ```tsx
   <LinkRow href="/tips" emoji="💡" title="Tips" />
   ```

### Menambah tab

1. Buat filenya di `src/app/(tabs)/`, bukan di `src/app/`.
2. Tambahkan `Tabs.Screen` di `src/app/(tabs)/_layout.tsx`. Contek yang sudah ada.
3. Kalau perlu ikon baru, tambahkan di `PATHS` di `tab-icon.tsx`. Gambarnya berupa garis di kotak 24 x 24.

Tombol (+) selalu di tengah. Lima tab atau lebih akan sempit di HP kecil.

### Menampilkan data di layar

Semua layar memakai pola yang sama: ambil data dengan fungsi dari `queries.ts`, simpan di `useState`, dan segarkan dengan `useRefresh`.

```tsx
const [items, setItems] = useState(() => listTransactions(month));
useRefresh(useCallback(() => setItems(listTransactions(month)), [month]));
```

Tanpa `useRefresh`, layar menampilkan data lama setelah pengguna menyimpan sesuatu di layar lain.

### Menambah kolom, contoh lengkap

Contoh ini menambah isian "Tempat" di transaksi. Langkahnya sama untuk kolom lain.

1. **Tabel.** Di `src/db/schema.ts`, di dalam `transactions`. Kolom baru harus punya `default`, karena transaksi lama belum punya isinya.

   ```ts
   place: text().notNull().default(''),
   ```

2. **Migrasi.** Jalankan:

   ```sh
   npm run db:generate -- --name transaction_place
   ```

   Buka file `.sql` baru di `drizzle/`. Isinya harus `ALTER TABLE ... ADD ...`. Kalau ada `DROP TABLE`, berhenti dan periksa lagi, karena data di HP bisa hilang.

3. **Aturan isian.** Di `transactionInput` di `src/db/queries.ts`. Pakai `.optional()` supaya file cadangan lama tetap bisa diimpor.

   ```ts
   place: z.string().trim().max(50, 'Tempat maksimal 50 karakter').optional(),
   ```

4. **Pengambilan data.** Masih di `queries.ts`, tambahkan baris ini di `selectTransactions` (untuk daftar) dan di `getTransaction` (untuk form ubah):

   ```ts
   place: transactions.place,
   ```

5. **Form.** Di `src/app/transaction.tsx`, tambahkan nilai awal di `defaultValues`:

   ```ts
   place: existing?.place ?? '',
   ```

   Lalu salin blok `Controller` milik catatan dan ganti `name="note"` menjadi `name="place"`. Ganti juga label dan `maxLength`-nya.

6. **Tampilan.** Di `src/app/(tabs)/history.tsx`:

   ```tsx
   detail={[item.note, item.place].filter(Boolean).join(' · ')}
   ```

7. **Test.** Di `src/db/queries.test.ts`:

   ```ts
   test('keeps the place of a transaction', () => {
     saveTransaction({
       amount: 1_000,
       categoryId: category('Makan'),
       date: '2026-10-05',
       note: '',
       place: 'Kantin',
     });
     expect(listTransactions('2026-10')).toMatchObject([{ place: 'Kantin' }]);
   });
   ```

8. Jalankan `npm run check`, lalu coba di HP. Setelah migrasi baru, tutup dan buka lagi aplikasinya.

Ekspor dan impor ikut otomatis. Transaksi berulang tidak: ia punya tabel sendiri (`recurring`), jadi "Tempat" hanya tersimpan di transaksi pertamanya.

### Menambah pengaturan kecil

Pengaturan yang bukan data keuangan, seperti kunci dan pengingat, disimpan di `expo-sqlite/kv-store`. Tidak perlu tabel atau migrasi. Contohnya `isLockOn` dan `setLock` di `src/lib/app-lock.ts`. Untuk sakelarnya, contek `Card` dan `SwitchRow` di `settings.tsx`.

### Memasang library

```sh
npx expo install nama-library
```

Jangan pakai `npm install`, karena versinya bisa tidak cocok dengan Expo SDK. Baca juga dokumentasinya: sebagian library tidak jalan di Expo Go.

## Aturan supaya kode tetap rapi

- Layar tidak menulis SQL. Tambahkan fungsi di `queries.ts`, lalu panggil dari layar.
- Kode yang dipakai di dua layar dipindahkan ke `src/components/`. Kalau hanya dipakai di satu layar, biarkan di file layarnya.
- Perhitungan ditaruh di `src/lib/` dan diberi test.
- Pakai `Text` dari `@/components/text`, bukan dari `react-native`. Kalau tidak, font-nya berbeda.
- Komentar di atas fungsi menjelaskan kegunaannya. Komentar di dalam kode menjelaskan alasannya, bukan mengulang isi kodenya.
- `npm run format` merapikan spasi dan baris secara otomatis.

## Jangan dilakukan

- **Jangan mengubah atau menghapus file `.sql` di `drizzle/` yang sudah pernah jalan di HP.** Buat migrasi baru. Kalau diubah, HP yang sudah memakai versi lama tidak ikut berubah.
- **Jangan menyimpan uang sebagai pecahan.** Selalu rupiah bulat.
- **Jangan memakai `toISOString()` untuk tanggal.** Pakai `today()` atau `toDateString()`. Kalau tidak, transaksi sebelum jam 7 pagi WIB tercatat di hari sebelumnya.
- **Jangan merangkai nama kelas Tailwind** seperti `` `bg-${warna}` ``. Tulis nama lengkapnya.

## Kalau ada masalah

| Gejala | Coba ini |
|---|---|
| Warna atau gaya tidak berubah | Hentikan server, lalu `npx expo start --clear` |
| Alamat layar baru ditolak `typecheck` | Jalankan `npx expo start` sekali. Daftar alamat dibuat saat server mulai |
| "Database gagal dibuka" | Migrasi terakhir bermasalah. Baca pesannya, lalu periksa file `.sql` terbaru |
| Layar menampilkan data lama | Layarnya belum memakai `useRefresh` |
| Animasi tidak bergerak | Setelan "Hapus animasi" di HP sedang menyala |
| Layar merah berisi error | Baca baris pertama, lalu cari nama file dari folder `src/` di bawahnya |
| Semuanya rusak dan bingung | `git diff` menampilkan yang berubah sejak commit terakhir. `git restore nama-file` mengembalikan satu file, tetapi perubahan di file itu hilang |

## Dokumentasi resmi

- Expo, SDK 58: https://docs.expo.dev/versions/v58.0.0/
- Navigasi: https://docs.expo.dev/router/introduction/
- Drizzle dengan SQLite: https://orm.drizzle.team/docs/get-started/expo-new
- NativeWind: https://www.nativewind.dev/
- Zod: https://zod.dev/
