// =============================================================================
// controllers/wishlist.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller untuk WISHLIST (daftar favorit) milik buyer: melihat daftar
//   favorit, menambahkan listing ke favorit, dan menghapusnya dari favorit.
//
//   Satu buyer bisa punya banyak favorit, dan satu listing bisa difavoritkan
//   banyak buyer. Hubungan seperti ini disebut "banyak-ke-banyak", dan cara
//   menyimpannya di database adalah lewat tabel perantara bernama "wishlists".
//   Tabel itu hanya berisi pasangan (buyer_id, listing_id).
//
// DIPAKAI OLEH SIAPA?
//   - routes/wishlist.routes.js : menghubungkan /api/wishlist ke fungsi di sini.
//     Rutenya sudah dijaga verifyToken + allowRoles("buyer").
//
// ALURNYA GARIS BESAR
//   Request masuk -> middleware memastikan pengguna login sebagai buyer ->
//   fungsi di sini menjalankan query SQL berdasarkan id buyer dari token
//   (req.user.id) -> jawab lewat sendSuccess().
//
// ISTILAH PENTING
//   - req.user.id : id buyer yang sedang login, diisi middleware auth.js setelah
//     token diperiksa. Nilainya TIDAK diambil dari URL, supaya buyer tidak bisa
//     mengaku-ngaku sebagai orang lain.
// =============================================================================

// "import" = meminjam kode dari file lain supaya bisa dipakai di sini.
// pool = kolam koneksi ke database (isi utama db.js).
import pool from "../db.js";
// Kurung kurawal { } = mengambil nilai bernama (named export).
// LISTING_SELECT = query dasar listing berbentuk teks SQL.
// formatListing = fungsi yang mengubah path gambar menjadi URL lengkap.
import { LISTING_SELECT, formatListing } from "../utils/listingQuery.js";
// ApiError = error buatan kita yang membawa kode status HTTP.
// sendSuccess = jawab sukses dengan format JSON seragam.
import { ApiError, sendSuccess } from "../utils/response.js";

// =============================================================================
// getWishlist — DAFTAR LISTING FAVORIT MILIK BUYER YANG SEDANG LOGIN
// -----------------------------------------------------------------------------
// GET /api/wishlist  (hanya buyer)
export async function getWishlist(req, res) {
  // Cara baca query:
  //   ${LISTING_SELECT}
  //     = query dasar listing lengkap (SELECT ... FROM listings JOIN ...).
  //       Dipakai supaya data yang tampil di daftar favorit SAMA dengan data di
  //       katalog — termasuk rating dan sisa kuota.
  //   WHERE l.id IN (SELECT listing_id FROM wishlists WHERE buyer_id = $1)
  //     = hanya listing yang id-nya ADA DI DALAM daftar favorit buyer ini.
  //       "IN (...)" artinya "salah satu dari daftar ini".
  //       Bagian di dalam kurung disebut SUBQUERY: query kecil yang dijalankan
  //       lebih dulu untuk menghasilkan daftar id, lalu dipakai oleh query luar.
  //       Kenapa tidak langsung JOIN? Keduanya bisa; subquery di sini lebih mudah
  //       dibaca karena maksudnya jelas: "id-nya ada di daftar favorit saya".
  //   ORDER BY l.created_at DESC
  //     = yang paling baru dipasang di atas (DESC = menurun).
  const result = await pool.query(
    `${LISTING_SELECT}
     WHERE l.id IN (SELECT listing_id FROM wishlists WHERE buyer_id = $1)
     ORDER BY l.created_at DESC`,
    [req.user.id],
  );
  // .map(...) = jalankan formatListing untuk SETIAP baris, kumpulkan hasilnya
  // jadi array baru. Jadi semua gambarnya sudah berupa URL lengkap.
  sendSuccess(
    res,
    result.rows.map((row) => formatListing(req, row)),
  );
}

// =============================================================================
// addToWishlist — MENAMBAHKAN LISTING KE FAVORIT
// -----------------------------------------------------------------------------
// req.params.listingId = bagian ":listingId" dari alamat URL.
// Contoh: POST /api/wishlist/12 -> req.params.listingId = "12"
// POST /api/wishlist/:listingId  (buyer)
export async function addToWishlist(req, res) {
  // LANGKAH 1: pastikan listing-nya benar-benar ada.
  // Tanpa pemeriksaan ini, buyer bisa menyimpan id yang tidak ada, dan database
  // akan menolak dengan galat kunci asing yang pesannya sulit dipahami pengguna.
  const listing = await pool.query("SELECT id FROM listings WHERE id = $1", [req.params.listingId]);
  // rowCount = jumlah baris hasil. 0 berarti listing itu tidak ada.
  // 404 = Not Found.
  if (listing.rowCount === 0) throw new ApiError(404, "Listing tidak ditemukan");

  // ---------------------------------------------------------------------------
  // LANGKAH 2: simpan pasangan buyer-listing ke tabel wishlists
  // ---------------------------------------------------------------------------
  // Cara baca query:
  //   INSERT INTO wishlists (buyer_id, listing_id) VALUES ($1, $2)
  //     = tambah satu baris pasangan buyer dan listing.
  //   ON CONFLICT DO NOTHING
  //     = KALAU pasangan itu SUDAH ADA, jangan lakukan apa-apa dan jangan
  //       anggap error.
  //
  // KENAPA PERLU "ON CONFLICT"?
  //   Tabel wishlists punya PRIMARY KEY gabungan (buyer_id, listing_id). Artinya
  //   pasangan yang sama tidak boleh ada dua kali. Tanpa ON CONFLICT, menekan
  //   tombol favorit dua kali akan menghasilkan galat "duplicate key" — padahal
  //   bagi pengguna, menekan dua kali itu wajar dan hasilnya seharusnya tetap
  //   "sudah ada di favorit", bukan pesan error.
  //   Dengan DO NOTHING, operasinya aman diulang (idempoten).
  await pool.query(
    "INSERT INTO wishlists (buyer_id, listing_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [req.user.id, req.params.listingId],
  );
  // 201 = Created (data baru berhasil dibuat).
  sendSuccess(res, null, "Ditambahkan ke favorit", 201);
}

// =============================================================================
// removeFromWishlist — MENGHAPUS LISTING DARI FAVORIT
// -----------------------------------------------------------------------------
// DELETE /api/wishlist/:listingId  (buyer)
export async function removeFromWishlist(req, res) {
  // Cara baca query:
  //   DELETE FROM wishlists            = hapus baris dari tabel wishlists.
  //   WHERE buyer_id = $1 AND listing_id = $2
  //     = HANYA baris milik buyer ini DAN listing itu. Dua syarat digabung AND.
  //
  // KENAPA buyer_id HARUS ADA DI WHERE?
  //   Tanpa syarat itu, buyer mana pun bisa menghapus favorit orang lain hanya
  //   dengan mengirim listing_id. Dengan syarat itu, yang terhapus hanya favorit
  //   miliknya sendiri — walaupun ia mengirim id listing orang lain.
  const result = await pool.query("DELETE FROM wishlists WHERE buyer_id = $1 AND listing_id = $2", [
    req.user.id,
    req.params.listingId,
  ]);
  // rowCount = berapa baris yang terhapus. 0 berarti listing itu memang tidak
  // ada di favorit buyer ini. 404 = Not Found.
  if (result.rowCount === 0) throw new ApiError(404, "Listing tidak ada di favorit");
  sendSuccess(res, null, "Dihapus dari favorit");
}
