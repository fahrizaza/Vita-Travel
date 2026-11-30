// =============================================================================
// app.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Di sinilah aplikasi Express dirakit. Anggap saja ini "denah gedung" backend:
//   pintu masuknya di mana, satpam mana yang memeriksa tamu, dan setiap
//   alamat URL (/api/auth, /api/listings, dst.) diarahkan ke ruangan yang mana.
//   File ini TIDAK menyalakan server (itu tugas server.js), hanya merakitnya.
//
// DIPAKAI OLEH SIAPA?
//   - src/server.js : mengambil "app" dari sini lalu menyalakannya di sebuah PORT.
//   - tests/api.test.js : memakai "app" ini untuk menguji API tanpa menyalakan server.
//
// ALURNYA GARIS BESAR (urutan penulisan = urutan pemeriksaan request)
//   1. Request masuk dari aplikasi Flutter.
//   2. Lewat "middleware" global: cors (izin akses) dan express.json (baca isi JSON).
//   3. Dicocokkan ke salah satu rute (/api/auth, /api/listings, ...) lalu diteruskan
//      ke file routes/*.routes.js yang sesuai, kemudian ke controller.
//   4. Kalau tidak ada rute yang cocok, jatuh ke "notFound" (404).
//   5. Kalau ada error di mana pun, ditangkap "errorHandler" dan dijawab dalam format JSON.
//
// ISTILAH PENTING
//   - Express : kerangka (framework) untuk membuat server web di Node.js.
//   - Middleware : fungsi "satpam" yang berdiri di antara request dan jawaban.
//     Ia memeriksa atau menyiapkan sesuatu, lalu mempersilakan request lanjut.
//   - Route (rute) : pasangan "alamat URL + jenis permintaan" -> "fungsi yang menjawab".
// =============================================================================
//
// Baris-baris import di bawah meminjam kode dari paket dan file lain.
// "import X from ..." mengambil isi utama (default export) dari sebuah paket/file.
// fs = modul bawaan Node.js untuk memeriksa keberadaan berkas (dipakai di bawah).
import fs from "node:fs";
// path = modul bawaan Node.js untuk menyusun alamat folder lintas sistem operasi.
import path from "node:path";
// cors = paket yang mengizinkan aplikasi dari alamat lain (misalnya Flutter web di
// localhost:5000) memanggil API ini. Tanpa ini, browser akan memblokir request itu.
import cors from "cors";
// express = kerangka utama server kita. Dari sinilah kita membuat "app".
import express from "express";
// Kurung kurawal { } = mengambil satu nilai bernama (named export) dari file lain.
// UPLOAD_DIR = lokasi folder tempat gambar hasil upload disimpan di komputer server.
// CLOUDINARY = kredensial penyimpanan awan, atau null kalau gambar disimpan di disk.
import { CLOUDINARY, UPLOAD_DIR } from "./config.js";
// notFound = penjawab "404, alamat tidak ada". errorHandler = penangkap semua error.
import { errorHandler, notFound } from "./middleware/errorHandler.js";
// Tiap file *.routes.js berisi daftar rute untuk satu bagian fitur. Di sini kita
// pinjam semuanya, lalu memasangnya ke alamat masing-masing di bawah.
import adminRoutes from "./routes/admin.routes.js";
import authRoutes from "./routes/auth.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import destinationRoutes from "./routes/destination.routes.js";
import listingRoutes from "./routes/listing.routes.js";
import sellerRoutes from "./routes/seller.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
// sendSuccess = fungsi pembantu agar semua jawaban sukses punya bentuk JSON yang sama.
import { sendSuccess } from "./utils/response.js";

// "const" = membuat variabel yang nilainya tidak boleh diganti (konstanta).
// express() membuat satu aplikasi baru. Semua pengaturan di bawah ditempelkan ke "app" ini.
const app = express();

// Vercel menaruh HTTPS di depan aplikasi, lalu meneruskan permintaan ke Express
// lewat HTTP biasa. Tanpa pengaturan ini, req.protocol selalu bernilai "http",
// sehingga alamat gambar yang disusun fileUrl() berbentuk http:// di halaman
// https:// — dan browser MEMBLOKIRNYA sebagai "mixed content" (konten campuran),
// sehingga gambar tidak tampil meski berkasnya ada.
// "trust proxy" = percayai header X-Forwarded-Proto dari proxy di depan kita.
// Angka 1 = percayai satu lapisan proxy; itu cukup dan tidak berlebihan.
app.set("trust proxy", 1);

// app.use(...) = pasang middleware yang berlaku untuk SEMUA request yang masuk.
// Urutan penulisan penting, karena request diperiksa dari atas ke bawah.
// cors() = beri izin lintas-alamat, supaya aplikasi Flutter boleh memanggil API ini.
app.use(cors()); // izinkan diakses dari app Flutter (termasuk Flutter web)
// express.json() = membaca isi request berformat JSON, lalu menyimpannya di req.body.
// Tanpa baris ini, req.body akan kosong (undefined) dan data dari Flutter tidak terbaca.
app.use(express.json());
// express.static = membuka sebuah folder agar isinya bisa diunduh langsung lewat URL.
// Jadi file di folder uploads bisa dibuka lewat alamat /uploads/nama-file.jpg.
//
// HANYA DIPASANG PADA MODE DISK. Kalau gambar disimpan di Cloudinary, berkasnya
// tidak ada di server ini, jadi alamat /uploads/... tidak akan pernah cocok.
// Memasangnya di Vercel juga sia-sia: folder uploads di sana kosong dan sementara.
// "if (!CLOUDINARY)" = "kalau TIDAK memakai Cloudinary".
if (!CLOUDINARY) {
  app.use("/uploads", express.static(UPLOAD_DIR)); // file gambar yang sudah diupload
}

// app.get(alamat, fungsi) = "kalau ada request GET ke alamat ini, jalankan fungsi ini".
// GET artinya "minta data" (tidak mengubah apa pun di server).
// (req, res) => ... adalah arrow function. "req" (request) = isi permintaan dari klien,
// "res" (response) = alat untuk menjawab klien.
// Rute /api ini hanyalah cek cepat: kalau menjawab, berarti server hidup.
app.get("/api", (req, res) => sendSuccess(res, { name: "Vita Travel API" }, "API berjalan"));
// app.use("/api/auth", authRoutes) artinya: semua alamat yang diawali /api/auth
// diserahkan ke authRoutes (urusan daftar, login, profil). Begitu juga baris-baris di bawahnya.
// Analogi: resepsionis gedung mengarahkan tamu ke lantai yang tepat sesuai tujuannya.
app.use("/api/auth", authRoutes);
// /api/categories = daftar kategori listing. Siapa saja boleh melihat, tetapi hanya admin
// yang boleh menambah, mengubah, atau menghapus kategori.
app.use("/api/categories", categoryRoutes);
// /api/destinations = daftar destinasi wisata (publik untuk dilihat, admin yang mengelola).
app.use("/api/destinations", destinationRoutes);
// /api/listings = daftar produk jasa (paket trip dan pemandu lokal) yang dilihat pembeli.
// Rute ini publik: bisa dibuka tanpa login.
app.use("/api/listings", listingRoutes);
// /api/seller = fitur khusus penjual: ubah profil toko, kelola listing miliknya, dan laporan penjualan.
app.use("/api/seller", sellerRoutes);
// /api/bookings = fitur pemesanan (booking): buat pesanan, upload bukti bayar, verifikasi
// pembayaran oleh seller, pembatalan, dan ulasan dari pembeli.
app.use("/api/bookings", bookingRoutes);
// /api/wishlist = daftar favorit milik pembeli (hanya role buyer).
app.use("/api/wishlist", wishlistRoutes);
// /api/admin = fitur khusus admin: dashboard, kelola pengguna, verifikasi seller,
// dan moderasi listing.
app.use("/api/admin", adminRoutes);

// =============================================================================
// MELAYANI APLIKASI FLUTTER WEB DARI PATH AKAR  (/)
// -----------------------------------------------------------------------------
// MASALAHNYA:
//   Di Vercel, keberadaan src/app.js membuat Express menjadi penangkap SEMUA
//   permintaan. Berkas statis di public/ tetap bisa dibuka lewat alamat
//   lengkapnya (/index.html, /main.dart.js), tetapi alamat akar "/" tidak
//   punya berkas bernama itu, sehingga permintaan jatuh ke Express dan dijawab
//   404 "Endpoint tidak ditemukan".
//
// SOLUSINYA: arahkan "/" ke /index.html sebelum sampai ke notFound.
//   Dipakai redirect, BUKAN res.sendFile, karena di Vercel berkas public/
//   disajikan oleh CDN dan tidak selalu ikut ke dalam bundel fungsi. Redirect
//   selalu berhasil: peramban meminta ulang ke alamat yang memang ada.
//
// Penjagaan existsSync membuat perilaku di laptop tidak berubah: kalau folder
// public/ belum ada (artinya Flutter belum disalin), rute ini tidak dipasang,
// sehingga "/" tetap dijawab 404 seperti sebelumnya.
const PUBLIC_DIR = path.join(import.meta.dirname, "..", "public");
// KAPAN RUTE INI DIPASANG?
//   - Di laptop: hanya kalau folder public/ memang ada (Flutter sudah disalin).
//   - Di Vercel: SELALU. Alasannya penting: bundel fungsi Vercel hanya memuat berkas
//     yang bisa dilacak secara statis, sedangkan alamat public/ disusun dinamis —
//     akibatnya public/ TIDAK ikut ke dalam fungsi, sehingga existsSync bernilai
//     salah dan rute "/" tidak pernah terdaftar. Itu sebabnya "/" sempat menjawab
//     404 padahal /index.html tersedia (dilayani lapisan statis Vercel).
//   process.env.VERCEL diisi otomatis oleh Vercel, jadi penanda ini andal.
if (process.env.VERCEL || fs.existsSync(path.join(PUBLIC_DIR, "index.html"))) {
  // (a) Untuk pengembangan lokal: layani seluruh isi public/ apa adanya.
  //     Di Vercel baris ini diabaikan (dokumentasi Vercel: express.static tidak
  //     dipakai untuk aset statis), jadi tidak berbahaya.
  if (fs.existsSync(PUBLIC_DIR)) app.use(express.static(PUBLIC_DIR));

  // (b) Arahkan "/" ke /index.html. Redirect dipakai (bukan res.sendFile) karena
  //     berkas public/ disajikan CDN di Vercel, tidak ada di dalam bundel fungsi.
  app.get("/", (req, res) => res.redirect("/index.html"));
}

// notFound dipasang SETELAH semua rute. Kalau request tidak cocok dengan rute mana pun
// di atas, request akan sampai ke sini dan dijawab "404 Endpoint tidak ditemukan".
app.use(notFound);
// errorHandler harus paling akhir. Setiap error yang terjadi di rute atau middleware
// mana pun akan "jatuh" ke sini, lalu diubah menjadi jawaban JSON yang rapi.
app.use(errorHandler);

// "export default" = menjadikan "app" sebagai isi utama file ini, supaya bisa diimpor
// oleh server.js (untuk dinyalakan) dan oleh file tes (untuk diuji).
export default app;
