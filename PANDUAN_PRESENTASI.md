# Panduan Presentasi Vita Travel

Dokumen kerja untuk hari pengujian. Isinya urutan demo, hal yang diucapkan, dan
jawaban singkat untuk pertanyaan yang paling mungkin muncul. Semua angka di sini
sudah dicocokkan dengan isi proyek, bukan perkiraan.

---

## 1. Sebelum masuk ruang ujian

Kerjakan berurutan. Total sekitar 10 menit.

| No | Hal | Perintah / cara memeriksa |
| --- | --- | --- |
| 1 | Internet hidup | Aiven dan Vercel butuh internet. Tanpa internet, demo daring tidak jalan. |
| 2 | API menjawab | Buka `https://vita-travel-api.vercel.app/api` — harus muncul `{"success":true,"message":"API berjalan"}` |
| 3 | Website hidup | Buka `https://vita-travel.netlify.app` |
| 4 | Aplikasi Flutter hidup | `cd mobile && flutter run -d chrome` — aplikasi tersambung ke API Vercel |
| 5 | Backend lokal siap | `cd backend && npm run dev` → `http://localhost:3001/api` |
| 6 | Data masih ada | Login `admin@vitatravel.id` / `Password123` berhasil |

Kalau salah satu gagal, lihat bagian 7 (rencana cadangan) sebelum demo dimulai.

**Akun uji** — semua berpassword `Password123`:

| Email | Peran | Catatan |
| --- | --- | --- |
| `buyer@vitatravel.id` | Buyer | Akun pemesan utama |
| `buyer2@vitatravel.id` | Buyer | Untuk menguji sisa kursi |
| `seller@vitatravel.id` | Seller | Sudah diverifikasi, punya listing |
| `seller2@vitatravel.id` | Seller | Seller kedua |
| `seller.pending@vitatravel.id` | Seller | **Belum** diverifikasi — dipakai demo admin |
| `admin@vitatravel.id` | Admin | Verifikasi seller, moderasi, user |

---

## 2. Urutan demo (15 menit)

Jangan mulai dari kode. Mulai dari yang bisa dilihat, baru turun ke kode.

| Waktu | Bagian | Yang ditunjukkan |
| --- | --- | --- |
| 0–2 menit | Website | 12 entri rute: beranda, 6 halaman retreat, coaches, contacts, privacy, terms, dan halaman 404 |
| 2–8 menit | Aplikasi (Flutter, dijalankan di perangkat) | Alur lengkap satu pesanan dari buyer sampai seller |
| 8–10 menit | Panel admin | Verifikasi seller, moderasi listing, dashboard |
| 10–13 menit | Dokumen SRS | Bab 2 jadwal, Bab 3 kebutuhan, Bab 4 rancangan, Bab 4.5 penyebaran |
| 13–15 menit | Live coding | Bagian 5 di dokumen ini |

---

## 3. Skenario demo aplikasi

### 3.1 Alur buyer (4 menit)

1. Login `buyer@vitatravel.id`.
2. Beranda → pilih satu paket trip.
3. Sebutkan: **total = harga × jumlah peserta**. Contoh nyata: Ubud Solo Traveler
   Retreat Rp 8.500.000 × 2 peserta = **Rp 17.000.000**.
4. Pesan → status jadi `pending_payment` ("Menunggu Pembayaran").
5. Buka pesanan → unggah bukti transfer → status jadi `waiting_verification`.
6. Sebutkan: gambar bukti transfer **tersimpan di Cloudinary**, bukan di server,
   karena Vercel tidak punya disk tetap.

### 3.2 Alur seller (2 menit)

1. Login `seller@vitatravel.id`.
2. Dashboard → daftar pesanan masuk.
3. Setujui bukti transfer → status `confirmed`.
4. Tandai selesai → status `completed`.
5. Buka laporan penjualan → sebutkan: **pendapatan = jumlah `total_price`** untuk
   pesanan berstatus `confirmed` dan `completed`.

### 3.3 Alur admin (2 menit)

1. Login `admin@vitatravel.id`.
2. Verifikasi seller → pilih `seller.pending@vitatravel.id` → setujui.
3. Moderasi listing → tangguhkan satu listing, tunjukkan listing hilang dari katalog buyer.
4. Dashboard → jumlah user, listing, pesanan, dan grafik 6 bulan.

### 3.4 Status pesanan (hafalkan urutannya)

```
pending_payment → waiting_verification → confirmed → completed
        ↓                    ↓               ↓
                    cancelled (dengan alasan)
```

| Status | Arti |
| --- | --- |
| `pending_payment` | Buyer belum mengunggah bukti |
| `waiting_verification` | Bukti sudah diunggah, menunggu seller |
| `confirmed` | Seller menyetujui pembayaran |
| `completed` | Layanan selesai |
| `cancelled` | Dibatalkan, wajib ada alasan |

---

## 4. Menjelaskan dokumen SRS

Penguji akan membuka dokumen dan menunjuk satu bagian. Siapkan empat bagian ini.

| Bab | Isi | Yang diucapkan |
| --- | --- | --- |
| 2.2 | Jadwal pengembangan | 13 baris kerja, batang waktu per tugas, seluruh tahap selesai 12–14 November |
| 3.3 | 48 kebutuhan fungsional (FR) | Dikelompokkan per peran: buyer, seller, admin |
| 3.4 | 52 kebutuhan non-fungsional (NFR) | Keamanan, kinerja, kemudahan pakai, kompatibilitas |
| 4.2 | Perancangan basis data | 8 tabel, 5 ENUM, 9 foreign key, 8 CHECK, ERD |
| 4.4 | Pengujian blackbox | 42 kasus (10 autentikasi, 12 listing, 11 pesanan, 9 admin), semuanya sesuai harapan |
| 4.5 | Penyebaran | Netlify (website), Vercel (API + Flutter), Aiven (database), Cloudinary (gambar) |

**Delapan tabel:** `users`, `seller_profiles`, `categories`, `destinations`,
`listings`, `bookings`, `reviews`, `wishlists`.

**Lima ENUM:** `user_role`, `verification_status`, `listing_type`,
`listing_status`, `booking_status`.

**Hubungan utama yang ditanyakan:** satu `users` (seller) punya satu
`seller_profiles`; satu seller punya banyak `listings`; satu buyer punya banyak
`bookings`; satu `bookings` punya paling banyak satu `reviews`.

---

## 5. Live coding: lima bagian yang paling mungkin diminta

Semua kode backend sudah diberi komentar penjelas. Buka berkasnya, baca komentarnya,
lalu tunjukkan baris kodenya.

### 5.1 Middleware token (`backend/src/middleware/auth.js`)

| Baris | Isi |
| --- | --- |
| 51 | `verifyToken` — membaca header `Authorization: Bearer …`, memeriksa token, menaruh `req.user` |
| 113 | `allowRoles(...roles)` — membatasi endpoint per peran |
| 133 | `approvedSellerOnly` — seller yang belum diverifikasi tidak boleh menambah listing |

Cara menjelaskan: "Token diperiksa di satu tempat, lalu setiap route tinggal
menyebut peran apa yang boleh masuk. Jadi tidak ada endpoint yang lupa diperiksa."

### 5.2 Login dan password (`backend/src/controllers/auth.controller.js`)

| Baris | Isi |
| --- | --- |
| 113 | `jwt.sign` — membuat token berisi id dan peran, berlaku 7 hari |
| 138 | `bcrypt.hash` — password didaftarkan dalam bentuk hash, bukan teks asli |
| 199 | `bcrypt.compare` — mencocokkan password saat login |

Cara menjelaskan: "Password asli tidak pernah disimpan. Yang disimpan hanya hash-nya.
Saat login, password yang diketik di-hash lalu dibandingkan."

### 5.3 Transaksi database (`backend/src/db.js` baris 85)

Fungsi `transaction(callback)` membungkus beberapa query dalam `BEGIN … COMMIT`,
dan `ROLLBACK` kalau ada yang gagal.

Cara menjelaskan: "Dipakai saat memesan, karena satu pesanan menyentuh lebih dari
satu tabel. Kalau langkah terakhir gagal, semua perubahan dibatalkan, jadi tidak ada
data setengah jadi."

### 5.4 Hitung total pesanan (`backend/src/controllers/booking.controller.js`)

| Baris | Isi |
| --- | --- |
| 259 | Paket trip: `totalPrice = listing.price * participants` — total = harga × jumlah peserta |
| 311 | Jasa pemandu: `totalPrice = listing.price * totalDays` — total = harga × jumlah hari |

Cara menjelaskan sambil menunjukkan kodenya: "Harga diambil dari database, bukan dari
yang dikirim aplikasi. Kalau harga dihitung di aplikasi, orang bisa mengubah angkanya
sebelum dikirim."

### 5.5 Validasi input (`backend/src/validators.js` baris 213)

Aturan memakai `zod`: tipe data, panjang teks, rentang angka, format email.

Cara menjelaskan: "Validasi berlapis dua: di aplikasi supaya pengguna cepat diberi
tahu, dan di backend karena aplikasi bisa dilewati. Yang menentukan data masuk atau
tidak adalah validasi di backend."

---

## 6. Pertanyaan yang sering muncul

**"Kenapa pakai tiga peran?"**
Karena tiga pihak punya kepentingan berbeda: buyer memesan, seller menjual, admin
menjaga kualitas. Satu peran tidak boleh melakukan pekerjaan peran lain.

**"Bagaimana mencegah dua buyer memesan kursi terakhir bersamaan?"**
Pengecekan sisa kursi dilakukan di dalam transaksi dengan `SELECT … FOR UPDATE`,
sehingga permintaan kedua menunggu yang pertama selesai. Kalau kursi habis, jawabannya
`409`.

**"Kenapa gambarnya di Cloudinary, bukan di server?"**
Vercel menjalankan kode sebagai fungsi tanpa disk tetap. Berkas yang ditulis ke disk
hilang saat fungsi dimulai ulang, padahal alamatnya masih tersimpan di database.
Cloudinary menyimpan berkas di luar server.

**"Kenapa website dan API dipisah ke dua layanan?"**
Website hanya halaman statis, cukup di Netlify. API butuh proses server, jadi di
Vercel. Keduanya bisa diperbarui sendiri-sendiri tanpa saling mengganggu.

**"Apa bedanya FR dan NFR?"**
FR = yang harus bisa **dilakukan** sistem. NFR = **seberapa baik** sistem melakukannya.

**"Bagaimana membuktikan sistem sudah diuji?"**
Tiga lapis: 22 uji otomatis API (`npm test`), 10 uji mobile (`flutter test` — 8 uji
unit dan 2 uji widget), dan 42 kasus blackbox yang dicatat di SRS bab 4.4 dan 5.2.

**"Kalau data dihapus, apakah hilang permanen?"**
Tidak semuanya. Listing dihapus dengan menandai status, bukan menghapus baris, supaya
riwayat pesanan yang mengacu ke listing itu tidak rusak.

---

## 7. Rencana cadangan kalau ada yang gagal

| Gejala | Sebab yang paling sering | Tindakan |
| --- | --- | --- |
| API daring 500 | Internet mati atau Aiven sedang gangguan | Jalankan backend lokal: `cd backend && npm run dev` |
| Gambar tidak muncul | Cloudinary lambat | Tunggu, lalu muat ulang halaman |
| Aplikasi Flutter kosong | Alamat API salah atau API belum hidup | Periksa `/api` membalas 200, lalu jalankan ulang `flutter run -d chrome` |
| Halaman website 404 saat dimuat ulang | Aturan pengalihan Netlify | Buka dari menu, jangan ketik alamat langsung |

Kalau internet mati total, seluruh demo diarahkan ke lokal:

```bash
cd backend && npm run dev
```

lalu arahkan `DATABASE_URL` di `backend/.env` ke basis data lokal, dan jalankan
aplikasi dengan `flutter run -d chrome`.

---

## 8. Angka yang perlu dihafal

| Hal | Jumlah |
| --- | --- |
| Endpoint REST API | 39 |
| Tabel database | 8 |
| ENUM | 5 |
| Foreign key | 9 |
| Kebutuhan fungsional (FR) | 48 |
| Kebutuhan non-fungsional (NFR) | 52 |
| Uji otomatis API | 22 |
| Uji mobile (8 unit + 2 widget) | 10 |
| Kasus blackbox | 42 |
| Halaman website | 12 entri rute (11 halaman + 404) |
| Akun uji | 6 |
| Peran | 3 |

---

## 9. Kalimat pembuka dan penutup

**Pembuka:**

> Vita Travel adalah marketplace jasa travel untuk UMKM. Seller menjual paket trip dan
> jasa pemandu, buyer memesan dan membayar lewat transfer bank, admin menjaga kualitas
> isi. Sistem terdiri dari website profil, REST API, dan aplikasi Flutter, dengan
> database di Aiven.

**Penutup:**

> Seluruh bagian sudah disebarkan dan diuji: website di Netlify, API dan aplikasi di
> Vercel, database di Aiven, gambar di Cloudinary. Hasil pengujian tercatat di dokumen
> SRS beserta buktinya.
