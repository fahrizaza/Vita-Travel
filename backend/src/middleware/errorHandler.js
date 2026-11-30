// =============================================================================
// middleware/errorHandler.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Berisi dua "penjaga terakhir" backend:
//   1. notFound     : menjawab "404" kalau alamat URL yang diminta tidak ada.
//   2. errorHandler : menangkap SEMUA error yang terjadi di rute, controller, atau
//      middleware, lalu mengubahnya menjadi jawaban JSON yang rapi dan mudah dibaca
//      aplikasi Flutter.
//   Analogi: ini seperti bagian "layanan pelanggan" di mal. Apa pun masalahnya,
//   (salah alamat, barang habis, kasir error) semuanya berakhir di sini dan dijawab
//   dengan bahasa yang sopan, bukan dengan layar error yang menyeramkan.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js memasangnya paling akhir dengan app.use(notFound) dan app.use(errorHandler).
//
// ALURNYA GARIS BESAR
//   1. Controller/middleware melempar error (misalnya new ApiError(404, "...")), atau
//      sistem melempar error sendiri (misalnya database menolak data).
//   2. Express melompati rute-rute lain dan langsung memanggil errorHandler.
//   3. errorHandler menentukan kode status HTTP dan pesan yang cocok.
//   4. Jawaban dikirim dalam bentuk: { success: false, message: "...", errors?: [...] }.
//
// ISTILAH PENTING
//   - Kode status HTTP : angka yang memberi tahu hasil request. 200 = sukses,
//     400 = permintaan salah, 401 = belum login, 403 = tidak boleh, 404 = tidak ketemu,
//     409 = bentrok dengan data lain, 413 = file terlalu besar, 415 = format file tidak didukung,
//     500 = server error (salah kita, bukan salah pengguna).
// =============================================================================
//
// "import" artinya meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// fs = modul bawaan Node.js untuk bekerja dengan file (di sini dipakai untuk menghapus file).
// Awalan "node:" menandakan modul ini bawaan Node.js, bukan paket npm.
import fs from "node:fs";
// multer = paket untuk menerima upload file. Kita butuh namanya di sini untuk
// mengenali error yang berasal dari proses upload (MulterError).
import multer from "multer";
// MAX_FILE_MB = batas ukuran gambar (dalam megabyte), dipakai untuk pesan error.
import { MAX_FILE_MB } from "./upload.js";

// "export" = fungsi ini boleh dipakai file lain (app.js).
// notFound dipanggil kalau tidak ada rute yang cocok dengan alamat yang diminta.
// "req" (request) = permintaan dari klien, "res" (response) = alat untuk menjawab klien.
// Karena notFound tidak punya parameter "err", Express menganggapnya middleware biasa.
export function notFound(req, res) {
  // res.status(404) = tetapkan kode status 404 ("Not Found", tidak ditemukan).
  // .json({...}) = kirim jawaban berformat JSON lalu akhiri request.
  // Format jawaban gagal selalu punya success: false dan message.
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
}

// Di bawah ini adalah penjelasan lengkap fungsi errorHandler.
// Express mengenali error handler dari jumlah parameternya: harus ada EMPAT
// (err, req, res, next). Parameter "err" berisi error yang terjadi.
// Nama "_next" diawali garis bawah sebagai tanda "tidak dipakai, tapi wajib ditulis".
/** Semua error dari route/middleware berakhir di sini dan diubah menjadi response JSON. */
// Express mengenali error handler dari 4 parameternya, jadi _next tetap ditulis walau tidak dipakai.
export function errorHandler(err, req, res, _next) {
  // Request gagal: hapus gambar yang sempat terupload agar tidak menumpuk.
  // req.file diisi multer kalau ada gambar yang sudah tersimpan di folder uploads.
  // fs.rm = hapus file. force: true = jangan error kalau file-nya ternyata sudah tidak ada.
  // "() => {}" = fungsi kosong sebagai callback, artinya kita tidak peduli hasilnya.
  if (req.file) fs.rm(req.file.path, { force: true }, () => {});

  // "let" = variabel yang nilainya boleh diganti nanti (beda dengan const).
  // err.status berasal dari ApiError yang kita lempar sendiri. Tanda "||" artinya "atau":
  // kalau error tidak punya status, anggap 500 (server error).
  let status = err.status || 500;
  // err.message = pesan bawaan error tersebut. Mungkin diganti di bawah agar lebih ramah.
  let message = err.message;

  // Sekarang kita periksa jenis error-nya satu per satu (rantai if / else if).
  // "instanceof" = cek apakah err dibuat dari "cetakan" tertentu, di sini MulterError
  // (error khusus dari proses upload file).
  if (err instanceof multer.MulterError) {
    // Kode LIMIT_FILE_SIZE berarti file kebesaran, maka status 413. Selain itu 400 (permintaan salah).
    // Tanda "? :" adalah ternary: "kalau kondisi benar pakai nilai kiri, kalau salah pakai nilai kanan".
    status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    // Pesan disesuaikan juga. Template literal (`...${...}`) menyisipkan batas ukuran file ke dalam teks.
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? `Ukuran gambar maksimal ${MAX_FILE_MB} MB`
        : "Upload gagal: kirim satu file dengan nama field 'image'";
  } else if (err.type === "entity.parse.failed") {
    // express.json() gagal membaca isi request karena formatnya bukan JSON yang benar
    // (misalnya kurang tanda kutip atau kurung). Ini salah klien, jadi 400.
    status = 400;
    message = "Format JSON tidak valid";
  } else if (err.code === "22P02") {
    // Kode "22P02" datang dari PostgreSQL: nilai yang dikirim bentuknya salah,
    // misalnya ID berisi huruf "abc" padahal seharusnya angka.
    status = 400;
    message = "ID atau nilai yang dikirim tidak valid";
  } else if (err.code === "23505") {
    // Kode "23505" dari PostgreSQL = pelanggaran UNIQUE: data yang sama sudah ada
    // (misalnya nama kategori kembar). 409 = Conflict (bentrok).
    status = 409;
    message = "Data dengan nama tersebut sudah ada";
  } else if (err.code === "23001") {
    // Kode "23001" dari PostgreSQL = penghapusan ditolak karena data masih dipakai tabel lain.
    // Foreign key ON DELETE RESTRICT: data masih dipakai tabel lain
    status = 409;
    message = "Data tidak bisa dihapus karena masih dipakai data lain";
  } else if (err.code === "23503") {
    // Kode "23503" dari PostgreSQL = foreign key menunjuk ke data yang tidak ada
    // (misalnya category_id yang tidak pernah ada di tabel categories).
    // Foreign key menunjuk ke data yang tidak ada
    status = 400;
    message = "Data terkait (kategori/destinasi) tidak ditemukan";
  } else if (status === 500) {
    // Error yang tidak kita duga (bug). Catat lengkap di terminal supaya developer bisa
    // memperbaikinya, tetapi pengguna hanya melihat pesan umum agar detail internal
    // (yang bisa membocorkan struktur server) tidak ikut terkirim.
    // console.error = mencetak pesan error ke terminal.
    console.error(err);
    message = "Terjadi kesalahan pada server";
  }

  // Kirim jawaban akhir. { success: false, message } selalu ada.
  // Bagian "...(err.errors && { errors: err.errors })" memakai spread (...):
  // kalau err.errors ada (misalnya daftar field yang salah dari validasi), ikut dikirim;
  // kalau tidak ada, bagian ini tidak menambah apa pun.
  res.status(status).json({ success: false, message, ...(err.errors && { errors: err.errors }) });
}
