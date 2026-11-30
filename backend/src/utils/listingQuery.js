// =============================================================================
// utils/listingQuery.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Menyimpan satu query SQL besar yang dipakai berulang kali (LISTING_SELECT) dan
//   satu fungsi pembantu (formatListing). Daripada menulis ulang query yang sama panjang
//   di banyak tempat, kita tulis SEKALI di sini lalu dipinjam file lain.
//   LISTING_SELECT mengambil data listing sekaligus nama kategori, destinasi, seller,
//   rata-rata rating, dan sisa kuota.
//
// DIPAKAI OLEH SIAPA?
//   - controllers/listing.controller.js : daftar listing publik, detail, dan listing milik seller.
//   - controllers/admin.controller.js   : daftar semua listing untuk admin.
//   - controllers/wishlist.controller.js : daftar favorit milik pembeli.
//
// ALURNYA GARIS BESAR
//   1. Controller menempelkan WHERE (filter) dan ORDER BY (urutan) di belakang LISTING_SELECT.
//   2. Query dijalankan ke database lewat pool.query(...).
//   3. Tiap baris hasilnya dilewatkan formatListing() agar path gambar berubah jadi URL lengkap.
// =============================================================================
//
// "import" artinya meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// Kurung kurawal { } = mengambil satu nilai bernama (named export).
// fileUrl = fungsi yang mengubah path gambar di database menjadi URL lengkap (lihat utils/response.js).
import { fileUrl } from "./response.js";

/**
 * Query dasar listing yang dipakai di banyak endpoint: data listing + nama kategori, destinasi,
 * seller, rata-rata rating, dan sisa kuota (khusus trip).
 * Tambahkan WHERE / ORDER BY di belakangnya.
 */
// Penjelasan query SQL di bawah ini, bagian demi bagian:
// "const" = variabel yang nilainya tetap. "export" = boleh dipakai file lain.
// Teks di antara tanda backtick (`...`) disebut template literal. Keuntungannya, teks boleh
// panjang dan berbaris-baris, cocok untuk query SQL. Jangan menulis komentar di dalamnya.
//
//   SELECT l.id, l.seller_id, ...   = pilih kolom-kolom yang mau diambil. Huruf "l" di depan titik
//                                     adalah nama singkat (alias) tabel listings, jadi l.id artinya
//                                     "kolom id milik tabel listings".
//   c.name AS category_name         = ambil nama kategori, lalu beri nama baru (AS) category_name
//                                     supaya tidak tertukar dengan kolom "name" milik tabel lain.
//   d.name AS destination_name      = sama, tetapi untuk nama destinasi (tabel destinations).
//   sp.business_name AS seller_name = nama usaha seller (tabel seller_profiles).
//   COALESCE(r.rating, 0)           = "kalau nilainya kosong (NULL), pakai 0". Listing yang belum
//                                     punya ulasan jadi berating 0, bukan NULL.
//   CASE WHEN ... THEN ... ELSE ... END = if-else di dalam SQL. Untuk trip, sisa kuota = kuota
//                                     dikurangi jumlah peserta yang sudah memesan. Untuk guide,
//                                     kuota dipakai apa adanya.
//   FROM listings l                 = tabel utama yang dibaca adalah listings (alias l).
//   JOIN categories c ON c.id = l.category_id = "gabungkan" tiap listing dengan kategori yang
//                                     id-nya cocok (ON = syarat pencocokan). JOIN biasa (inner join)
//                                     hanya mengambil baris yang punya pasangan.
//   JOIN destinations d / seller_profiles sp / users su = cara yang sama untuk destinasi, profil
//                                     seller, dan akun seller. Alias su dipakai controller untuk
//                                     memfilter seller yang akunnya masih aktif.
//   LEFT JOIN ( ... ) r ON ...      = seperti JOIN, tetapi listing yang tidak punya pasangan TETAP
//                                     muncul (kolom pasangannya berisi NULL). Cocok untuk listing
//                                     baru yang belum punya ulasan atau pesanan.
//   Subquery r (SELECT di dalam kurung) = membuat "tabel sementara" berisi rating tiap listing:
//        AVG(rv.rating)  = rata-rata rating,   ROUND(..., 1) = dibulatkan 1 angka di belakang koma,
//        COUNT(*)        = jumlah ulasan,      GROUP BY bk.listing_id = hitung per listing.
//        reviews tidak punya listing_id, jadi digabung dulu dengan bookings lewat booking_id.
//   Subquery b                      = tabel sementara berisi total peserta yang sudah memesan per
//                                     listing. SUM(participants) = jumlah semua peserta.
//                                     WHERE status <> 'cancelled' = abaikan pesanan yang batal
//                                     ("<>" artinya "tidak sama dengan").
// Query ini sengaja TIDAK punya WHERE dan ORDER BY. Pemakainya yang menambahkan di belakang.
export const LISTING_SELECT = `
  SELECT l.id, l.seller_id, l.category_id, l.destination_id, l.type, l.title, l.description,
         l.price, l.quota, l.start_date, l.duration_days, l.languages, l.includes, l.image_path,
         l.status, l.moderation_note, l.created_at,
         c.name AS category_name,
         d.name AS destination_name, d.region AS destination_region,
         sp.business_name AS seller_name, sp.city AS seller_city,
         COALESCE(r.rating, 0) AS rating,
         COALESCE(r.review_count, 0) AS review_count,
         CASE WHEN l.type = 'trip' THEN l.quota - COALESCE(b.booked, 0) ELSE l.quota END
           AS remaining_quota
  FROM listings l
  JOIN categories c ON c.id = l.category_id
  JOIN destinations d ON d.id = l.destination_id
  JOIN seller_profiles sp ON sp.user_id = l.seller_id
  JOIN users su ON su.id = l.seller_id
  LEFT JOIN (
    SELECT bk.listing_id, ROUND(AVG(rv.rating), 1) AS rating, COUNT(*) AS review_count
    FROM reviews rv JOIN bookings bk ON bk.id = rv.booking_id
    GROUP BY bk.listing_id
  ) r ON r.listing_id = l.id
  LEFT JOIN (
    SELECT listing_id, SUM(participants) AS booked
    FROM bookings WHERE status <> 'cancelled'
    GROUP BY listing_id
  ) b ON b.listing_id = l.id
`;

// Penjelasan formatListing:
// Di database kita menyimpan image_path (path pendek). Aplikasi Flutter butuh alamat lengkap
// yang bisa langsung dibuka, jadi fungsi ini mengganti image_path dengan image_url.
// "function" = membuat fungsi bernama. "req" dibutuhkan untuk mengetahui alamat server.
// "row" = satu baris hasil query.
/** Mengganti image_path dengan URL gambar lengkap sebelum dikirim ke app. */
export function formatListing(req, row) {
  // Destructuring dengan rest: ambil image_path dan pisahkan dari "sisa" kolom lainnya.
  // "...listing" artinya "kumpulkan semua kolom selain image_path ke dalam objek bernama listing".
  const { image_path, ...listing } = row;
  // Kembalikan objek baru: semua isi listing (tanda "..." = salin semuanya) ditambah image_url.
  // image_path asli tidak ikut terkirim ke klien, hanya URL lengkapnya.
  return { ...listing, image_url: fileUrl(req, image_path) };
}
