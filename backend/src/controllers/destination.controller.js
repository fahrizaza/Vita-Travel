// =============================================================================
// controllers/destination.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller untuk DESTINASI wisata (misalnya "Bali", "Maroko"). Siapa saja
//   boleh melihat daftarnya. Hanya admin yang boleh menambah, mengubah, dan
//   menghapus, dan setiap destinasi punya satu foto yang diunggah lewat form-data.
//
// DIPAKAI OLEH SIAPA?
//   - routes/destination.routes.js : menghubungkan /api/destinations ke fungsi di
//     sini sambil memasang uploadImage("destinations") untuk menerima foto.
//
// ALURNYA GARIS BESAR
//   Tambah : multer menyimpan foto -> validate memeriksa teks -> INSERT ke
//            database dengan path foto.
//   Ubah   : foto baru OPSIONAL. Kalau ada, foto lama dihapus dari folder uploads.
//   Hapus  : DELETE dari database, lalu file fotonya ikut dihapus.
//
// KENAPA FOTO IKUT DIHAPUS?
//   Kalau hanya barisnya yang dihapus, file gambarnya akan tertinggal di folder
//   uploads selamanya tanpa ada yang merujuk. Berkas seperti itu disebut
//   "file yatim" (orphan file) dan lama-lama memenuhi ruang penyimpanan.
// =============================================================================

// "import" = meminjam kode dari file lain supaya bisa dipakai di sini.
// pool = kolam koneksi ke database (isi utama db.js).
import pool from "../db.js";
// Kurung kurawal { } = mengambil nilai bernama (named export).
// deleteFile = hapus file dari folder uploads.
// savedPath = susun path file untuk disimpan di database.
import { deleteFile, savedPath } from "../middleware/upload.js";
// ApiError = error buatan kita yang membawa kode status HTTP.
// fileUrl = ubah path gambar menjadi URL lengkap.
// sendSuccess = jawab sukses dengan format JSON seragam.
import { ApiError, fileUrl, sendSuccess } from "../utils/response.js";

// "const" = variabel yang nilainya tidak boleh diganti.
// FOLDER = nama sub-folder di uploads/ tempat foto destinasi disimpan.
// Jadi gambarnya di backend/uploads/destinations/, terpisah dari foto listing.
const FOLDER = "destinations";

// =============================================================================
// formatDestination — UBAH PATH GAMBAR MENJADI URL LENGKAP
// -----------------------------------------------------------------------------
// Sama seperti formatListing dan formatBooking: di database kita hanya menyimpan
// path pendek (misalnya "destinations/abc.jpg"), karena alamat server bisa
// berubah. Alamat lengkapnya baru disusun saat data dikirim ke aplikasi.
function formatDestination(req, row) {
  // Destructuring dengan "..." (rest): ambil image_path keluar, sisanya
  // (...destination) dikumpulkan jadi objek baru.
  const { image_path, ...destination } = row;
  // Kembalikan salinan semua kolom sisa, ditambah image_url yang sudah lengkap.
  // "..." (spread) = sebar isi objek destination ke objek baru ini.
  return { ...destination, image_url: fileUrl(req, image_path) };
}

// =============================================================================
// getDestinations — DAFTAR SEMUA DESTINASI
// -----------------------------------------------------------------------------
// Dipakai halaman jelajah: pengguna memilih destinasi untuk menyaring listing.
// GET /api/destinations  (publik, tanpa login)
export async function getDestinations(req, res) {
  // Cara baca query:
  //   SELECT d.id, d.name, ..., COUNT(l.id) AS listing_count
  //     = ambil kolom destinasi, ditambah HITUNG berapa listing di destinasi itu.
  //       "AS listing_count" memberi nama pada kolom hasil hitungan.
  //   FROM destinations d
  //     = tabel utamanya destinasi (alias d).
  //   LEFT JOIN listings l ON l.destination_id = d.id AND l.status = 'active'
  //     = gabungkan dengan listing yang destinasinya cocok DAN statusnya aktif.
  //       "LEFT" penting: destinasi yang belum punya listing TETAP MUNCUL dengan
  //       jumlah 0. Kalau memakai JOIN biasa, destinasi kosong akan hilang dari
  //       daftar dan admin tidak bisa melihatnya lagi.
  //       Syarat "status = 'active'" ditaruh di ON, bukan WHERE, justru supaya
  //       destinasi kosong tetap muncul — kalau di WHERE, barisnya ikut terbuang.
  //   GROUP BY d.id
  //     = kelompokkan per destinasi, supaya COUNT dihitung per destinasi.
  //   ORDER BY d.name
  //     = urut nama dari A ke Z.
  const result = await pool.query(
    `SELECT d.id, d.name, d.region, d.image_path, COUNT(l.id) AS listing_count
     FROM destinations d
     LEFT JOIN listings l ON l.destination_id = d.id AND l.status = 'active'
     GROUP BY d.id
     ORDER BY d.name`,
  );
  // .map(...) = jalankan formatDestination untuk SETIAP baris, kumpulkan jadi
  // array baru. Gambarnya sudah berupa URL lengkap.
  sendSuccess(
    res,
    result.rows.map((row) => formatDestination(req, row)),
  );
}

// =============================================================================
// createDestination — ADMIN MENAMBAH DESTINASI BARU
// -----------------------------------------------------------------------------
// Teks (nama, wilayah) ada di req.body. File foto ada di req.file, diisi oleh
// middleware uploadImage sebelum fungsi ini dijalankan.
// POST /api/destinations  (admin, form-data: name, region, image)
export async function createDestination(req, res) {
  // Foto WAJIB ada. Kalau tidak ada, tolak dengan 400 (Bad Request).
  // Tanpa foto, kartu destinasi di halaman jelajah akan tampil kosong.
  if (!req.file) throw new ApiError(400, "Foto destinasi wajib diupload");

  // Cara baca query:
  //   INSERT INTO destinations (name, region, image_path)
  //     = tambah satu baris baru dengan tiga kolom itu.
  //   VALUES ($1, $2, $3)
  //     = nilainya diambil BERURUTAN dari array di bawah.
  //   RETURNING *
  //     = langsung kembalikan seluruh kolom baris yang baru dibuat, jadi kita
  //       tidak perlu query SELECT lagi.
  //
  // savedPath(FOLDER, req.file) = susun path simpan, misalnya
  // "destinations/1699999-abc.jpg". Isinya path saja; file gambarnya sudah
  // disimpan multer ke folder uploads.
  const result = await pool.query(
    "INSERT INTO destinations (name, region, image_path) VALUES ($1, $2, $3) RETURNING *",
    [req.body.name, req.body.region, savedPath(FOLDER, req.file)],
  );
  // 201 = Created. rows[0] = baris pertama (satu-satunya) hasil query.
  sendSuccess(res, formatDestination(req, result.rows[0]), "Destinasi berhasil ditambahkan", 201);
}

// =============================================================================
// updateDestination — ADMIN MENGUBAH DESTINASI
// -----------------------------------------------------------------------------
// Foto baru boleh TIDAK dikirim. Kalau tidak dikirim, foto lama tetap dipakai,
// supaya admin tidak wajib mengunggah ulang gambar hanya untuk mengganti nama.
// req.params.id = bagian ":id" dari alamat URL.
// PUT /api/destinations/:id  (admin, gambar opsional)
export async function updateDestination(req, res) {
  // LANGKAH 1: ambil dulu path foto LAMA.
  // Kenapa harus diambil sebelum UPDATE? Karena setelah UPDATE, nilai lamanya
  // sudah tertimpa. Padahal kita butuh nilai lama untuk dua hal: dipakai lagi
  // kalau tidak ada foto baru, dan dihapus dari folder kalau ada foto baru.
  // SELECT image_path FROM destinations WHERE id = $1 = hanya kolom itu saja.
  const old = await pool.query("SELECT image_path FROM destinations WHERE id = $1", [
    req.params.id,
  ]);
  // rowCount = jumlah baris hasil. 0 berarti destinasi tidak ada -> 404.
  if (old.rowCount === 0) throw new ApiError(404, "Destinasi tidak ditemukan");

  // Simpan path foto lama ke variabel tersendiri supaya mudah dibaca.
  const oldImage = old.rows[0].image_path;
  // Tentukan path foto yang akan disimpan:
  //   kalau ada req.file (foto baru) -> simpan path foto baru
  //   kalau tidak ada                 -> pakai foto lama
  // Ternary "kondisi ? nilai_benar : nilai_salah" = if-else singkat satu baris.
  const newImage = req.file ? savedPath(FOLDER, req.file) : oldImage;

  // Cara baca query:
  //   UPDATE destinations SET name = $1, region = $2, image_path = $3
  //     = ubah tiga kolom itu.
  //   WHERE id = $4
  //     = HANYA destinasi dengan id tersebut. Tanpa WHERE, SELURUH destinasi
  //       di database akan berubah menjadi sama — kesalahan yang mematikan.
  //   RETURNING *
  //     = kembalikan baris yang sudah diubah, jadi tidak perlu SELECT lagi.
  const result = await pool.query(
    "UPDATE destinations SET name = $1, region = $2, image_path = $3 WHERE id = $4 RETURNING *",
    [req.body.name, req.body.region, newImage, req.params.id],
  );
  // Kalau memang ada foto BARU, hapus file foto lama dari folder uploads.
  // Kalau tidak ada foto baru, jangan dihapus — nanti destinasi ini kehilangan
  // gambarnya padahal gambarnya masih dipakai.
  if (req.file) deleteFile(oldImage);
  sendSuccess(res, formatDestination(req, result.rows[0]), "Destinasi berhasil diperbarui");
}

// =============================================================================
// deleteDestination — ADMIN MENGHAPUS DESTINASI
// -----------------------------------------------------------------------------
// Destinasi yang masih dipakai listing TIDAK bisa dihapus. Database menolaknya
// lewat aturan ON DELETE RESTRICT di schema.sql, dan errorHandler mengubahnya
// menjadi jawaban 409 (Conflict). Ini menjaga agar listing tidak kehilangan
// destinasi dan menjadi data menggantung.
// DELETE /api/destinations/:id  (admin)
export async function deleteDestination(req, res) {
  // Cara baca query:
  //   DELETE FROM destinations WHERE id = $1
  //     = hapus satu baris destinasi.
  //   RETURNING image_path
  //     = sekaligus minta database mengembalikan path fotonya. Tanpa ini, kita
  //       tidak akan tahu file mana yang harus dihapus setelah barisnya hilang.
  const result = await pool.query("DELETE FROM destinations WHERE id = $1 RETURNING image_path", [
    req.params.id,
  ]);
  // Tidak ada baris terhapus berarti destinasi itu tidak ada -> 404.
  if (result.rowCount === 0) throw new ApiError(404, "Destinasi tidak ditemukan");
  // Hapus file fotonya dari folder uploads, supaya tidak jadi file yatim.
  deleteFile(result.rows[0].image_path);
  // Jawab sukses tanpa data (null), hanya pesan.
  sendSuccess(res, null, "Destinasi berhasil dihapus");
}
