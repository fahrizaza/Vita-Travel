// =============================================================================
// middleware/upload.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Mengurus upload gambar dari aplikasi Flutter (foto listing, foto destinasi,
//   bukti transfer). Memakai paket "multer", yaitu alat untuk menerima file yang
//   dikirim lewat form-data. File ini juga punya dua fungsi bantu untuk
//   menyusun path file di database dan menghapus file lama.
//
// ADA DUA MODE PENYIMPANAN
//   1. MODE DISK (bawaan): gambar ditulis ke folder backend/uploads/<folder>/.
//      Dipakai saat mengembangkan di laptop. Tidak butuh kredensial apa pun.
//   2. MODE AWAN (Cloudinary): gambar dikirim ke Cloudinary, tidak menyentuh
//      hard disk. WAJIB dipakai kalau API dijalankan di Vercel, karena hard disk
//      di sana sementara — gambar akan hilang setiap fungsi dimulai ulang.
//
//   Mode dipilih otomatis: kalau CLOUDINARY diisi di .env, mode awan aktif.
//   Kalau kosong, mode disk. Kode pemanggil (controller) TIDAK perlu tahu bedanya.
//
// DIPAKAI OLEH SIAPA?
//   - routes/seller.routes.js      : uploadImage("listings")      -> foto listing.
//   - routes/destination.routes.js : uploadImage("destinations")  -> foto destinasi.
//   - routes/booking.routes.js     : uploadImage("payments")      -> bukti pembayaran.
//   - controllers (listing, destination, booking): savedPath() dan deleteFile().
//   - middleware/errorHandler.js   : MAX_FILE_MB untuk pesan "ukuran gambar maksimal".
//
// ALURNYA GARIS BESAR
//   1. Rute memasang uploadImage("nama-folder") sebagai middleware.
//   2. Multer memeriksa tipe file (JPG/PNG/WEBP) dan ukurannya (maksimal 2 MB).
//   3. Mode disk: file langsung ditulis ke folder uploads/<nama-folder>/.
//      Mode awan: file ditahan di MEMORI, lalu dikirim ke Cloudinary.
//   4. Multer mengisi req.file (info file) dan req.body (field teks lain).
//   5. Controller menyimpan path pendek ke database memakai savedPath().
//   6. Saat gambar diganti atau datanya dihapus, deleteFile() membersihkan yang lama.
//
// ISTILAH PENTING
//   - form-data (multipart) : bentuk kiriman form yang bisa membawa file sekaligus teks.
//   - MIME type : "label jenis file", misalnya "image/jpeg" untuk foto JPG.
//   - public_id : nama berkas di Cloudinary. Di proyek ini sengaja disamakan dengan
//                 path di database, supaya 18 gambar lama bisa dipindah tanpa
//                 mengubah satu baris database pun.
// =============================================================================
//
// "import" artinya meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// fs = modul bawaan Node.js untuk bekerja dengan file dan folder (membuat folder, menghapus file).
// Awalan "node:" menandakan modul bawaan Node.js, bukan paket npm.
import fs from "node:fs";
// path = modul bawaan Node.js untuk menyusun alamat folder/file dengan benar di semua sistem operasi.
import path from "node:path";
// multer = paket untuk menerima upload file di Express.
import multer from "multer";
// cloudinary = paket resmi Cloudinary untuk mengunggah dan menghapus gambar.
// Kredensialnya diatur lewat cloudinary.config({...}) di bawah.
import { v2 as cloudinary } from "cloudinary";
// UPLOAD_DIR = folder utama tempat semua gambar disimpan (lihat config.js).
// CLOUDINARY = kredensial awan, atau null kalau memakai mode disk.
// "../" artinya naik satu folder dari middleware/ ke src/.
import { CLOUDINARY, UPLOAD_DIR } from "../config.js";
// ApiError = error buatan kita yang membawa kode status HTTP (lihat utils/response.js).
import { ApiError } from "../utils/response.js";

// "export" = nilai ini boleh dipakai file lain. "const" = variabel yang nilainya tetap.
// Batas ukuran gambar: 2 megabyte. Disimpan sebagai angka tersendiri supaya mudah diubah
// dan bisa dipakai juga di pesan error.
export const MAX_FILE_MB = 2;
// Daftar jenis gambar yang diizinkan, berbentuk objek (pasangan kunci: nilai).
// Kunci = MIME type (label jenis file), nilai = ekstensi file yang akan dipakai saat menyimpan.
// Jenis file yang tidak ada di daftar ini akan ditolak.
const ALLOWED_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

// Kalau kredensial awan ada, beri tahu paket Cloudinary sekali saja di sini.
// "if (CLOUDINARY)" = hanya dijalankan pada mode awan; mode disk tidak menyentuh ini.
if (CLOUDINARY) {
  cloudinary.config({
    cloud_name: CLOUDINARY.cloud_name,
    api_key: CLOUDINARY.api_key,
    api_secret: CLOUDINARY.api_secret,
    // secure: true = semua alamat gambar yang dihasilkan memakai https, bukan http.
    secure: true,
  });
}

// =============================================================================
// kirimKeCloudinary — UNGGAH SATU FILE DARI MEMORI KE CLOUDINARY
// -----------------------------------------------------------------------------
// KENAPA "memoryStorage" DAN BUKAN DISK, DI SINI?
//   Di Vercel, hard disk sementara. Kalau file ditulis ke disk lalu diunggah,
//   ada dua langkah yang bisa gagal di tengah, dan file sementara itu bisa
//   tertinggal. Dengan memoryStorage, file hanya ada di RAM sebentar lalu
//   langsung dikirim keluar.
//
// KENAPA MEMAKAI Promise?
//   cloudinary.uploader.upload_stream memakai "stream" (saluran data), bukan
//   fungsi yang langsung mengembalikan hasil. Supaya bisa dipakai dengan "await"
//   seperti kode lain, hasilnya dibungkus Promise: "resolve" saat berhasil,
//   "reject" saat gagal.
function kirimKeCloudinary(buffer, publicId) {
  return new Promise((resolve, reject) => {
    // upload_stream(options, callback) mengembalikan stream yang harus "diisi" data.
    // Opsi yang dipakai:
    //   public_id = nama berkas di Cloudinary, TANPA ekstensi. Cloudinary memisahkan
    //               ekstensi ke kolom "format" sendiri.
    //               Contoh: public_id "listings/1731-123" -> format "jpg".
    //   resource_type image = berkas ini gambar (bukan video atau berkas mentah).
    //   overwrite false     = jangan menimpa berkas lain yang namanya sama. Nama kita
    //                         sudah unik (waktu + angka acak), jadi ini pengaman tambahan.
    const stream = cloudinary.uploader.upload_stream(
      { public_id: publicId, resource_type: "image", overwrite: false },
      // callback(error, hasil): dipanggil Cloudinary setelah unggahan selesai.
      (error, hasil) => {
        // Kalau ada error, hentikan Promise dengan status galat, supaya bisa
        // diterjemahkan menjadi jawaban HTTP yang jelas di bawah.
        if (error) reject(error);
        else resolve(hasil);
      },
    );
    // "end(buffer)" = masukkan seluruh isi file ke stream, lalu tutup.
    // Setelah ini Cloudinary yang melanjutkan pengirimannya.
    stream.end(buffer);
  });
}

// Di bawah ini adalah penjelasan uploadImage.
// Fungsi ini adalah "pabrik middleware": setiap kali dipanggil dengan nama folder,
// ia membuat middleware upload baru yang menyimpan file di folder itu.
// "function" = membuat fungsi (sekumpulan langkah bernama). "folder" = bahan masukan fungsi.
/**
 * Middleware upload satu gambar dari field form-data bernama "image".
 * File divalidasi tipe (JPG/PNG/WEBP) dan ukurannya (maks 2 MB), lalu disimpan
 * ke disk atau ke Cloudinary tergantung konfigurasi.
 */
export function uploadImage(folder) {
  // ===========================================================================
  // BAGIAN A: PENERIMA FILE (multer)
  // ===========================================================================
  // Ada dua cara menyimpan, jadi objek "storage" dipilih sesuai mode.

  // --- Mode awan: tahan di memori, unggah belakangan (lihat Bagian B) ---
  // memoryStorage() tidak menulis apa pun ke disk; isi file tersedia di
  // req.file.buffer sebagai Buffer (data biner di memori).
  const storage = CLOUDINARY
    ? multer.memoryStorage()
    : (() => {
        // --- Mode disk: tulis langsung ke folder uploads/<folder>/ ---
        // path.join = menyambung alamat. Hasilnya misalnya backend/uploads/listings.
        const destination = path.join(UPLOAD_DIR, folder);
        // Buat folder tujuan kalau belum ada.
        //
        // DIBUNGKUS try/catch DENGAN SENGAJA. Di hosting seperti Vercel sistem berkasnya
        // HANYA-BACA. Tanpa penjagaan, kegagalan di sini membuat SELURUH API mati —
        // termasuk endpoint yang hanya membaca data, yang tidak butuh folder upload.
        try {
          fs.mkdirSync(destination, { recursive: true });
        } catch {
          // Sengaja tidak dilempar ulang. Kegagalan membuat folder bukan alasan
          // mematikan seluruh server.
        }
        return multer.diskStorage({
          // PENTING: dikirim sebagai FUNGSI, bukan sebagai string.
          //
          // Kalau yang dikirim string, multer memanggil fs.mkdirSync() SENDIRI
          // (lihat node_modules/multer/storage/disk.js baris 53) — tanpa try/catch,
          // sehingga di Vercel yang hanya-baca seluruh fungsi gagal dimuat dan
          // setiap endpoint menjawab 500.
          //
          // Dengan bentuk fungsi, multer hanya memanggil callback ini dan tidak
          // menyentuh fs sama sekali di luar kendali kita.
          destination: (req, file, callback) => callback(null, destination),
          // filename = fungsi untuk menentukan nama file yang disimpan.
          // Nama asli dari pengguna TIDAK dipakai, karena bisa bentrok atau berbahaya.
          filename: (req, file, callback) => {
            // Nama unik = waktu sekarang dalam milidetik + angka acak.
            // Contoh hasil: "1731400000-123456789".
            const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
            // callback(error, hasil): argumen pertama null artinya "tidak ada error".
            callback(null, uniqueName + ALLOWED_TYPES[file.mimetype]);
          },
        });
      })();

  // multer({...}) membuat middleware upload dengan pengaturan di dalam kurung kurawal.
  const penerima = multer({
    storage,
    // limits = batas-batas upload. fileSize dihitung dalam byte, jadi MB dikali 1024 dikali 1024.
    // 1 KB = 1024 byte dan 1 MB = 1024 KB. Jadi 2 MB = 2 x 1024 x 1024 byte.
    limits: { fileSize: MAX_FILE_MB * 1024 * 1024 },
    // fileFilter = "penyaring" yang memutuskan file ini diterima atau ditolak,
    // dijalankan sebelum file disimpan.
    fileFilter: (req, file, callback) => {
      // Kalau jenis file ada di daftar ALLOWED_TYPES, terima: callback(null, true)
      // artinya "tidak ada error, file diterima".
      if (ALLOWED_TYPES[file.mimetype]) callback(null, true);
      // Kalau tidak, tolak dengan error 415 (Unsupported Media Type, format tidak didukung).
      else callback(new ApiError(415, "Format gambar harus JPG, PNG, atau WEBP"));
    },
    // .single("image") = terima TEPAT SATU file dari field form-data yang bernama "image".
    // Nama field ini harus sama dengan yang dikirim aplikasi Flutter.
  }).single("image");

  // ===========================================================================
  // BAGIAN B: MIDDLEWARE YANG DIKEMBALIKAN KE RUTE
  // ===========================================================================
  // Middleware ini menjalankan "penerima" lebih dulu, lalu (pada mode awan)
  // mengunggah isinya ke Cloudinary sebelum diteruskan ke controller.
  return (req, res, next) => {
    // -----------------------------------------------------------------------
    // PENGAMAN: MENULIS GAMBAR TIDAK MUNGKIN DI VERCEL TANPA PENYIMPANAN AWAN
    // -----------------------------------------------------------------------
    // HARUS DIPERIKSA SEBELUM "penerima" DIJALANKAN, bukan sesudahnya.
    // Alasannya terbukti dari log: multer menulis berkas ke disk DI DALAM
    // penerima(req, res, callback) — jadi saat callback dipanggil, galat
    // ENOENT '/var/task/uploads/...' sudah terjadi lebih dulu, dan pemeriksaan
    // yang ditaruh di dalam callback tidak pernah sempat berjalan.
    //
    // Vercel menjalankan fungsi dengan sistem berkas hanya-baca. Tanpa
    // pemeriksaan di sini, pengguna melihat "Terjadi kesalahan pada server" (500)
    // tanpa petunjuk. Dengan pemeriksaan di sini: 503 dengan sebab yang jelas.
    if (!CLOUDINARY && process.env.VERCEL) {
      return next(
        new ApiError(
          503,
          "Fitur unggah gambar belum aktif di server ini. Isi CLOUDINARY_URL " +
            "di Environment Variables Vercel, lalu deploy ulang.",
        ),
      );
    }

    penerima(req, res, (error) => {
      // Error dari multer diteruskan apa adanya: format salah (415), terlalu besar
      // (413), dan sebagainya. errorHandler yang akan menjawab klien.
      if (error) return next(error);

      // Mode disk: tidak ada yang perlu dikerjakan lagi. req.file sudah berisi
      // nama berkas di disk, dan controller tinggal menyimpan path-nya.
      if (!CLOUDINARY) return next();

      // Mode awan: kalau tidak ada file (misalnya hanya teks yang dikirim),
      // lewati saja — controller yang memutuskan apakah foto wajib atau tidak.
      if (!req.file) return next();

      // Nama unik dibuat di sini (mode awan tidak memakai "filename" milik multer,
      // karena memoryStorage tidak menyentuh nama berkas).
      // Contoh hasil: "1731400000-123456789".
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      // public_id = folder/nama TANPA ekstensi, misalnya "listings/1731400000-123456789".
      // Dibuat tanpa ekstensi karena Cloudinary memisahkan ekstensi ke kolom "format".
      const publicId = `${folder}/${uniqueName}`;

      kirimKeCloudinary(req.file.buffer, publicId)
        .then(() => {
          // PENTING: "filename" diisi SAMA PERSIS dengan pola mode disk,
          // yaitu nama + ekstensi. Dengan begitu savedPath() dan seluruh controller
          // tidak perlu diubah, dan path di database tetap berbentuk
          // "listings/1731400000-123456789.jpg" seperti sebelumnya.
          req.file.filename = uniqueName + ALLOWED_TYPES[req.file.mimetype];
          // Setelah berhasil, teruskan ke middleware/controller berikutnya.
          next();
        })
        // Gagal mengunggah ke awan: jawab 502 (Bad Gateway, layanan di luar gagal).
        // Memakai 400 akan menyesatkan: permintaan penggunanya sudah benar,
        // yang gagal adalah layanan penyimpanan.
        .catch(() => next(new ApiError(502, "Gagal menyimpan gambar, coba lagi")));
    });
  };
}

// Di bawah ini adalah penjelasan savedPath.
// Database hanya menyimpan path pendek, bukan alamat lengkap, supaya tidak ikut rusak
// kalau alamat server berubah.
/** Path yang disimpan di database, misalnya "listings/1731400000-123.jpg". */
export function savedPath(folder, file) {
  // Kalau ada file (file tidak kosong), susun "folder/namafile". Kalau tidak ada, hasilnya null.
  // file.filename = nama file yang dibuat di atas (mode disk maupun mode awan).
  // Tanda "? :" (ternary) artinya "kalau benar pakai yang kiri, kalau salah pakai yang kanan".
  return file ? `${folder}/${file.filename}` : null;
}

// =============================================================================
// publicIdCloudinary — UBAH PATH DATABASE MENJADI public_id CLOUDINARY
// -----------------------------------------------------------------------------
// MASALAHNYA: path di database berbentuk "listings/1731-123.jpg" (memakai ekstensi),
// sedangkan public_id Cloudinary TIDAK memakai ekstensi — Cloudinary memisahkannya
// ke kolom "format". Kalau ekstensinya ikut dikirim saat menghapus, penghapusan
// bisa gagal karena public_id-nya dianggap tidak ada.
//
// Jadi ekstensi dibuang lebih dulu: "listings/1731-123.jpg" -> "listings/1731-123".
// Pola \.[^./]+$ artinya "titik, lalu karakter bukan titik/garis miring, sampai akhir teks".
// Ini hanya membuang ekstensi DI AKHIR — titik di tengah nama folder tetap utuh.
function publicIdCloudinary(filePath) {
  return filePath.replace(/\.[^./]+$/, "");
}

// Di bawah ini adalah penjelasan deleteFile.
// Tanpa pembersihan ini, tempat penyimpanan akan penuh berkas yang tidak dipakai lagi.
/** Menghapus file lama (dipakai saat gambar diganti atau data dihapus). */
export function deleteFile(filePath) {
  // Hanya jalan kalau filePath ada isinya (kalau data tidak punya gambar, tidak ada yang dihapus).
  if (!filePath) return;

  // --- Mode awan: hapus dari Cloudinary ---
  if (CLOUDINARY) {
    // uploader.destroy(public_id) = hapus satu berkas di Cloudinary.
    // "invalidate: true" = bersihkan juga salinan yang tersimpan di CDN, supaya
    // gambar yang sudah dihapus tidak tetap tampil dari cache.
    // Kesalahannya sengaja diabaikan: gambar lama yang hampir sama sekali tidak
    // ditemukan bukan alasan untuk menggagalkan permintaan pengguna.
    cloudinary.uploader
      .destroy(publicIdCloudinary(filePath), { invalidate: true })
      .catch(() => {});
    return;
  }

  // --- Mode disk: hapus dari folder uploads ---
  // fs.rm = hapus file. force: true = jangan error kalau file-nya ternyata sudah tidak ada.
  // "() => {}" = fungsi kosong sebagai callback, artinya kita tidak peduli hasil penghapusannya.
  fs.rm(path.join(UPLOAD_DIR, filePath), { force: true }, () => {});
}
