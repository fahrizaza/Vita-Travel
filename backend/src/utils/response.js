// =============================================================================
// utils/response.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Kumpulan "alat bantu kecil" yang dipakai berulang kali di banyak file:
//   1. ApiError    : jenis error khusus yang membawa kode status HTTP (404, 403, dst.).
//   2. sendSuccess : cara seragam mengirim jawaban sukses ke klien.
//   3. fileUrl     : mengubah path file di database menjadi alamat URL lengkap gambar.
//   4. today       : mengambil tanggal hari ini dalam format "YYYY-MM-DD".
//   Tujuannya supaya semua jawaban API punya bentuk yang sama dan kode tidak ditulis berulang.
//
// DIPAKAI OLEH SIAPA?
//   - Semua controller (auth, booking, listing, dst.): ApiError, sendSuccess, fileUrl, today.
//   - middleware/auth.js, upload.js, validate.js: ApiError untuk melempar error.
//   - utils/listingQuery.js: fileUrl.
//   - app.js: sendSuccess untuk rute /api.
//
// ALURNYA GARIS BESAR
//   Controller memanggil sendSuccess(res, data) untuk menjawab sukses, atau
//   melempar new ApiError(status, pesan) untuk menjawab gagal. Error yang dilempar
//   akan ditangkap errorHandler (middleware/errorHandler.js) dan diubah menjadi JSON.
// =============================================================================
//
// "import" = meminjam nilai dari file lain supaya bisa dipakai di sini.
// CLOUDINARY_CLOUD = nama cloud Cloudinary (misalnya "dxxxxx"), atau null kalau
// gambar disimpan di disk. Dipakai fileUrl() untuk menyusun alamat gambar.
// Kalau nilainya null, fileUrl() memakai alamat /uploads/... seperti biasa.
import { CLOUDINARY_CLOUD } from "../config.js";
//
// Di bawah ini adalah penjelasan class ApiError.
// "class" = cetakan untuk membuat objek. ApiError adalah cetakan error buatan kita sendiri.
// "extends Error" = ApiError adalah turunan dari Error bawaan JavaScript, jadi ia mewarisi
// semua sifat Error (misalnya punya pesan) dan kita tambahkan "status" dan "errors".
// "export" = class ini boleh dipakai di file lain.
/** Error yang sengaja dilempar controller, berisi HTTP status code untuk response. */
export class ApiError extends Error {
  // constructor = fungsi khusus yang otomatis jalan saat objek dibuat dengan "new ApiError(...)".
  // Parameternya: status (kode HTTP), message (pesan untuk pengguna),
  // errors (daftar detail, opsional, misalnya daftar field yang salah).
  constructor(status, message, errors) {
    // super(...) = panggil constructor milik Error (induknya) supaya pesan tersimpan dengan benar.
    super(message);
    // "this" = objek yang sedang dibuat. Simpan status dan errors di dalamnya
    // supaya errorHandler bisa membacanya nanti.
    this.status = status;
    this.errors = errors;
  }
}

// Di bawah ini adalah penjelasan fungsi sendSuccess.
// "function" = membuat fungsi (sekumpulan langkah bernama yang bisa dipanggil berulang).
// Parameter yang punya tanda "=" (message = "Berhasil", status = 200) memiliki nilai default:
// kalau pemanggil tidak mengisinya, nilai itu yang dipakai.
// "res" (response) = alat bawaan Express untuk menjawab klien.
/** Format response sukses yang sama untuk semua endpoint. */
export function sendSuccess(res, data, message = "Berhasil", status = 200) {
  // res.status(...) = tetapkan kode status HTTP, .json({...}) = kirim jawaban berformat JSON.
  // Bentuk jawaban selalu { success: true, message, data } supaya mudah diolah aplikasi Flutter.
  // "return" = hentikan fungsi dan kirim hasilnya ke pemanggil.
  return res.status(status).json({ success: true, message, data });
}

// Di bawah ini adalah penjelasan fungsi fileUrl.
// Di database kita hanya menyimpan path pendek (misalnya "listings/abc.jpg"), karena alamat
// server bisa berubah-ubah. Alamat lengkapnya baru disusun saat gambar dikirim ke klien.
//
// ADA DUA BENTUK ALAMAT, tergantung tempat gambar disimpan:
//   mode disk (laptop) : http://localhost:3001/uploads/listings/abc.jpg
//   mode awan (Vercel) : https://res.cloudinary.com/<cloud>/image/upload/listings/abc.jpg
// Pemanggil tidak perlu tahu bedanya — cukup memanggil fileUrl() seperti biasa.
/** Mengubah path file di database (mis. "listings/abc.jpg") menjadi URL lengkap. */
export function fileUrl(req, filePath) {
  // Kalau tidak ada gambar (null atau kosong), kembalikan null. "!" artinya "tidak ada".
  if (!filePath) return null;

  // --- Mode awan ---
  // Alamat gambar Cloudinary berbentuk tetap:
  //   https://res.cloudinary.com/<cloud_name>/image/upload/<public_id>.<format>
  // Perhatikan bahwa path di database SUDAH berbentuk "<folder>/<nama>.<ext>", yang
  // persis sama dengan "<public_id>.<format>". Karena itu cukup ditempel apa adanya —
  // tidak perlu memotong atau menambah apa pun.
  // Kenapa tidak memakai req.protocol dan req.get("host")? Karena alamat ini tidak
  // bergantung pada server kita; gambarnya dilayani CDN Cloudinary.
  if (CLOUDINARY_CLOUD) {
    return `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/${filePath}`;
  }

  // --- Mode disk ---
  // req.protocol = "http" atau "https". req.get("host") = nama server beserta port-nya,
  // misalnya "localhost:3001". Backtick (`...`) dengan ${...} = template literal untuk
  // menyisipkan variabel ke dalam teks. Hasil akhir contohnya:
  // "http://localhost:3001/uploads/listings/abc.jpg".
  return `${req.protocol}://${req.get("host")}/uploads/${filePath}`;
}

// Di bawah ini adalah penjelasan fungsi today.
// Fungsi ini dipakai misalnya untuk membandingkan tanggal keberangkatan dengan hari ini.
/** Tanggal hari ini dalam format "YYYY-MM-DD" (zona waktu lokal server). */
export function today() {
  // new Date() = objek tanggal dan jam saat ini.
  // toLocaleDateString("sv-SE") = ubah ke teks tanggal ala Swedia, yang kebetulan
  // berbentuk "2026-11-26" (tahun-bulan-tanggal), format yang sama dengan kolom DATE di database.
  return new Date().toLocaleDateString("sv-SE");
}
