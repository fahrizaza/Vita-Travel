// =============================================================================
// controllers/category.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller untuk KATEGORI listing (misalnya "Petualangan", "Budaya"). Kategori dipakai
//   untuk mengelompokkan listing. Siapa saja boleh melihat daftarnya, tetapi hanya admin
//   yang boleh menambah, mengubah, dan menghapus. Ini contoh CRUD sederhana:
//   Create (tambah), Read (lihat), Update (ubah), Delete (hapus).
//
// DIPAKAI OLEH SIAPA?
//   - routes/category.routes.js : menghubungkan alamat /api/categories ke fungsi-fungsi di sini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> (untuk tambah/ubah/hapus: verifyToken + allowRoles("admin") + validate)
//   -> fungsi di file ini menjalankan satu query SQL -> jawab lewat sendSuccess().
// =============================================================================
//
// "import" artinya kita meminjam kode dari file lain supaya bisa dipakai di file ini.
// pool = kolam koneksi ke database (isi utama db.js), dipakai untuk menjalankan query SQL.
import pool from "../db.js";
// Kurung kurawal { } = mengambil nilai bernama (named export).
// ApiError = error buatan kita yang membawa kode status HTTP.
// sendSuccess = jawab sukses dengan format JSON seragam.
import { ApiError, sendSuccess } from "../utils/response.js";

// Penjelasan getCategories: daftar semua kategori beserta jumlah listing di dalamnya.
// "export" = fungsi ini boleh dipakai file lain. "async" = di dalamnya boleh memakai "await"
// (menunggu proses yang butuh waktu, seperti bertanya ke database).
// Parameter req (request) = isi permintaan dari klien, res (response) = alat untuk menjawab klien.
// GET /api/categories (publik)
export async function getCategories(req, res) {
  // "const" = variabel yang nilainya tidak boleh diganti. "await" = tunggu database menjawab dulu.
  // pool.query(sql) = kirim query SQL ke database. Hasilnya punya "rows" (daftar baris data).
  // Penjelasan query SQL di bawah ini:
  //   SELECT c.id, c.name, COUNT(l.id) AS listing_count = ambil id dan nama kategori, plus hitung berapa
  //                                    listing di dalamnya (COUNT). "AS" memberi nama baru untuk kolom hasil.
  //   FROM categories c                = tabel utamanya kategori (alias c).
  //   LEFT JOIN listings l ON l.category_id = c.id = gabungkan dengan listing yang kategorinya cocok.
  //                                    LEFT JOIN membuat kategori yang belum punya listing TETAP muncul
  //                                    (jumlahnya 0), bukan hilang dari daftar.
  //   GROUP BY c.id                    = kelompokkan per kategori, supaya COUNT dihitung per kategori.
  //   ORDER BY c.name                  = urutkan nama dari A ke Z.
  const result = await pool.query(
    `SELECT c.id, c.name, COUNT(l.id) AS listing_count
     FROM categories c
     LEFT JOIN listings l ON l.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name`,
  );
  // result.rows = semua baris hasil. Kirim langsung sebagai data jawaban.
  sendSuccess(res, result.rows);
}

// Penjelasan createCategory: admin menambah kategori baru.
// POST /api/categories (admin)
export async function createCategory(req, res) {
  // req.body.name = nama kategori dari body JSON (sudah divalidasi categorySchema).
  // INSERT INTO categories (name) VALUES ($1) RETURNING * = tambahkan baris baru ke tabel categories.
  // $1 = lubang kosong (placeholder) yang diisi dengan nilai di dalam [ ... ], aman dari SQL injection.
  // RETURNING * = minta database mengembalikan baris yang baru dibuat (semua kolom).
  // Kalau nama sudah ada, database menolak karena kolom name bersifat UNIQUE (schema.sql); errorHandler
  // mengubahnya menjadi jawaban 409.
  const result = await pool.query("INSERT INTO categories (name) VALUES ($1) RETURNING *", [
    req.body.name,
  ]);
  // Status 201 = Created (data baru berhasil dibuat). rows[0] = baris pertama hasil query.
  sendSuccess(res, result.rows[0], "Kategori berhasil ditambahkan", 201);
}

// Penjelasan updateCategory: admin mengubah nama kategori. req.params.id = bagian ":id" dari alamat URL.
// PUT /api/categories/:id (admin)
export async function updateCategory(req, res) {
  // UPDATE categories SET name = $1 WHERE id = $2 RETURNING * = ubah kolom name pada baris yang id-nya
  // $2, lalu kembalikan baris yang sudah diubah. Awas: tanpa WHERE, semua baris akan ikut berubah.
  const result = await pool.query("UPDATE categories SET name = $1 WHERE id = $2 RETURNING *", [
    req.body.name,
    req.params.id,
  ]);
  // rowCount = jumlah baris yang terpengaruh. 0 berarti id tidak ada: lempar ApiError 404 (Not Found).
  // "throw" menghentikan fungsi seketika, lalu errorHandler menjawab klien.
  if (result.rowCount === 0) throw new ApiError(404, "Kategori tidak ditemukan");
  sendSuccess(res, result.rows[0], "Kategori berhasil diperbarui");
}

// Penjelasan deleteCategory: admin menghapus kategori.
// DELETE /api/categories/:id (admin)
// Jika kategori masih dipakai listing, database menolak (FOREIGN KEY RESTRICT) → 409.
export async function deleteCategory(req, res) {
  // DELETE FROM categories WHERE id = $1 = hapus baris kategori dengan id tersebut dari tabel.
  const result = await pool.query("DELETE FROM categories WHERE id = $1", [req.params.id]);
  // Tidak ada baris yang terhapus berarti id tidak ada: jawab 404.
  if (result.rowCount === 0) throw new ApiError(404, "Kategori tidak ditemukan");
  // Jawab sukses tanpa data (null), hanya pesan.
  sendSuccess(res, null, "Kategori berhasil dihapus");
}
