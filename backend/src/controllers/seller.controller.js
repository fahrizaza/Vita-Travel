// =============================================================================
// controllers/seller.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller khusus SELLER (penjual), untuk dua hal di luar urusan listing:
//   1. updateSellerProfile : mengubah profil usaha (nama usaha, kota, deskripsi,
//      rekening bank).
//   2. getSalesReport      : laporan penjualan untuk dashboard seller (total
//      pendapatan, pesanan yang menunggu, rating, pendapatan 6 bulan terakhir,
//      dan listing terlaris).
//
// DIPAKAI OLEH SIAPA?
//   - routes/seller.routes.js : menghubungkan /api/seller/profile dan
//     /api/seller/report ke fungsi-fungsi di sini. Rutenya sudah dijaga
//     verifyToken + allowRoles("seller").
//
// ALURNYA GARIS BESAR
//   Request masuk -> middleware memastikan pengguna login sebagai seller ->
//   fungsi di sini menjalankan query SQL (untuk laporan ada beberapa query,
//   hasilnya digabung) -> jawab lewat sendSuccess().
// =============================================================================

// "import" artinya meminjam kode dari file lain supaya bisa dipakai di sini.
// pool = kolam koneksi ke database (isi utama db.js), dipakai menjalankan query SQL.
import pool from "../db.js";
// Kurung kurawal { } = mengambil nilai bernama (named export).
// sendSuccess = jawab sukses dengan format JSON seragam.
import { sendSuccess } from "../utils/response.js";
// getUserData = fungsi dari auth.controller.js yang mengambil data user
// (beserta profil seller-nya) yang paling baru.
import { getUserData } from "./auth.controller.js";

// =============================================================================
// PAID — DAFTAR STATUS YANG DIHITUNG SEBAGAI PENDAPATAN
// -----------------------------------------------------------------------------
// Ini teks SQL yang nanti disisipkan ke dalam query lewat ${PAID}.
//
// KENAPA HANYA DUA STATUS INI?
//   "confirmed" = pembayaran sudah disetujui seller.
//   "completed" = layanan sudah selesai.
//   Dua-duanya berarti uangnya sudah masuk. Status lain TIDAK dihitung:
//     pending_payment     -> buyer belum tentu membayar
//     waiting_verification -> bukti sudah diunggah, tapi belum dicek seller
//     cancelled           -> dibatalkan, tidak ada uang
//   Kalau semua status dihitung, laporan penjualan akan terlihat lebih bagus
//   daripada kenyataan, dan seller mengambil keputusan dari angka yang salah.
//
// KENAPA BOLEH DITEMPEK LANGSUNG KE SQL (tanpa placeholder $)?
//   Karena isinya teks TETAP yang kita tulis sendiri di kode ini, bukan kiriman
//   dari pengguna. Yang berbahaya untuk SQL injection adalah nilai yang berasal
//   dari luar (body/query), dan itu selalu lewat placeholder $1, $2, dst.
const PAID = "('confirmed', 'completed')";

// =============================================================================
// updateSellerProfile — SELLER MENGUBAH PROFIL USAHANYA
// -----------------------------------------------------------------------------
// Isi yang boleh diubah: nama usaha, kota, deskripsi, dan rekening bank.
// Rekening penting karena dipakai buyer untuk mentransfer uang.
// PUT /api/seller/profile
export async function updateSellerProfile(req, res) {
  // req.body = isi JSON dari klien, SUDAH diperiksa sellerProfileSchema.
  // Destructuring = ambil enam kolom sekaligus ke variabel dengan nama sama.
  const { business_name, city, description, bank_name, bank_account_number, bank_account_name } =
    req.body;

  // ---------------------------------------------------------------------------
  // SIMPAN PERUBAHAN PROFIL
  // ---------------------------------------------------------------------------
  // Cara baca query:
  //   UPDATE seller_profiles SET kolom = $1, ... = ubah kolom-kolom tersebut.
  //   $1 sampai $7 = lubang kosong (placeholder) yang diisi nilai dari array di
  //                  bawah, berurutan. Aman dari SQL injection.
  //   WHERE user_id = $7 = HANYA profil milik seller yang sedang login.
  //                  Tanpa WHERE, profil SEMUA seller akan ikut berubah.
  //
  // DUA BARIS "CASE WHEN" DI BAWAH ADALAH YANG PALING PENTING:
  //   CASE WHEN ... THEN ... ELSE ... END adalah if-else di dalam SQL.
  //
  //   verification_status = CASE WHEN verification_status = 'rejected'
  //                              THEN 'pending' ELSE verification_status END
  //     Artinya: kalau status sebelumnya "rejected" (ditolak admin), ubah
  //     kembali menjadi "pending" (menunggu verifikasi). Jadi seller yang
  //     memperbaiki datanya otomatis mengajukan ulang, tanpa tombol terpisah.
  //     Kalau statusnya bukan rejected, biarkan apa adanya — jangan sampai
  //     seller yang SUDAH "approved" turun status hanya karena mengubah kota.
  //
  //   rejection_reason = CASE WHEN verification_status = 'rejected'
  //                           THEN NULL ELSE rejection_reason END
  //     Artinya: kalau diajukan ulang, alasan penolakan yang lama DIHAPUS,
  //     karena sudah tidak berlaku dan bisa membingungkan seller.
  //
  // PERHATIKAN URUTAN: kedua CASE membaca nilai "verification_status" yang LAMA
  // (sebelum UPDATE ini), karena di PostgreSQL semua kolom di SET dihitung dari
  // nilai lama, bukan berurutan. Jadi keduanya konsisten.
  await pool.query(
    `UPDATE seller_profiles
     SET business_name = $1, city = $2, description = $3, bank_name = $4,
         bank_account_number = $5, bank_account_name = $6,
         verification_status = CASE WHEN verification_status = 'rejected' THEN 'pending'
                                    ELSE verification_status END,
         rejection_reason = CASE WHEN verification_status = 'rejected' THEN NULL
                                 ELSE rejection_reason END
     WHERE user_id = $7`,
    // Urutan nilai $1..$7 harus sama dengan urutan kolom di atas:
    // $1 business_name, $2 city, $3 description, $4 bank_name,
    // $5 bank_account_number, $6 bank_account_name, $7 user_id (pemiliknya).
    [
      business_name,
      city,
      description,
      bank_name,
      bank_account_number,
      bank_account_name,
      req.user.id,
    ],
  );
  // Ambil data user terbaru (termasuk profil usaha yang baru diubah), lalu kirim.
  // Kenapa ambil ulang? Supaya aplikasi menerima data yang BENAR-BENAR tersimpan
  // di database, bukan tebakan dari isi form.
  sendSuccess(res, await getUserData(req.user.id), "Profil usaha berhasil diperbarui");
}

// =============================================================================
// getSalesReport — LAPORAN PENJUALAN UNTUK DASHBOARD SELLER
// -----------------------------------------------------------------------------
// Laporan ini dibentuk dari LIMA query terpisah, lalu hasilnya digabung menjadi
// satu jawaban. Kenapa tidak satu query besar? Karena tiap bagian menghitung hal
// berbeda dengan pengelompokan berbeda; menggabungkannya jadi satu query akan
// sangat sulit dibaca dan mudah salah.
//
// Lima bagian itu:
//   1. ringkasan angka (pendapatan, jumlah pesanan per status)
//   2. jumlah listing (aktif dan seluruhnya)
//   3. rata-rata rating dan jumlah ulasan
//   4. pendapatan per bulan selama 6 bulan
//   5. lima listing terlaris
// GET /api/seller/report
export async function getSalesReport(req, res) {
  // id seller yang sedang login. req.user diisi middleware auth.js setelah token
  // diperiksa. Nilai ini dipakai sebagai $1 di SEMUA query di bawah, sehingga
  // seller hanya bisa melihat datanya sendiri.
  const sellerId = req.user.id;

  // ---------------------------------------------------------------------------
  // BAGIAN 1: RINGKASAN ANGKA
  // ---------------------------------------------------------------------------
  // Cara baca query:
  //   SUM(b.total_price) FILTER (WHERE b.status IN (...))
  //     = jumlahkan total_price, TAPI hanya baris yang statusnya ada di daftar itu.
  //       "FILTER (WHERE ...)" adalah cara PostgreSQL menjumlahkan sebagian baris
  //       saja, tanpa perlu menulis subquery atau CASE.
  //   COALESCE(..., 0)
  //     = kalau hasilnya NULL (seller belum punya pesanan sama sekali), pakai 0.
  //       Tanpa ini, jawabannya null dan grafik di aplikasi akan rusak.
  //   COUNT(b.id) FILTER (WHERE ...)
  //     = hitung jumlah pesanan untuk masing-masing status.
  //   FROM bookings b JOIN listings l ON l.id = b.listing_id
  //     = gabungkan pesanan dengan listing-nya. Kenapa perlu? Karena tabel
  //       bookings TIDAK menyimpan seller_id; pemiliknya hanya bisa diketahui
  //       lewat listing yang dipesan.
  //   WHERE l.seller_id = $1
  //     = hanya listing milik seller yang sedang login.
  const summary = await pool.query(
    `SELECT
       COALESCE(SUM(b.total_price) FILTER (WHERE b.status IN ${PAID}), 0) AS total_revenue,
       COUNT(b.id) FILTER (WHERE b.status IN ${PAID}) AS paid_bookings,
       COUNT(b.id) FILTER (WHERE b.status = 'waiting_verification') AS waiting_verification,
       COUNT(b.id) FILTER (WHERE b.status = 'pending_payment') AS pending_payment
     FROM bookings b
     JOIN listings l ON l.id = b.listing_id
     WHERE l.seller_id = $1`,
    [sellerId],
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 2: JUMLAH LISTING
  // ---------------------------------------------------------------------------
  //   COUNT(*) FILTER (WHERE status = 'active') = hitung yang aktif saja.
  //   COUNT(*)                                  = hitung SEMUA, apa pun statusnya.
  // Keduanya dijalankan dalam satu query supaya cukup satu kali kirim ke database.
  const listings = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE status = 'active') AS active_listings,
            COUNT(*) AS total_listings
     FROM listings WHERE seller_id = $1`,
    [sellerId],
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 3: RATA-RATA RATING
  // ---------------------------------------------------------------------------
  //   AVG(rv.rating)          = rata-rata nilai bintang.
  //   ROUND(..., 1)           = bulatkan 1 angka di belakang koma (4,666 -> 4,7).
  //   COALESCE(..., 0)        = kalau belum ada ulasan, tampilkan 0 bukan NULL.
  //   COUNT(rv.id)            = berapa banyak ulasan yang dihitung.
  //
  // Kenapa harus dua kali JOIN?
  //   Ulasan (reviews) menunjuk ke PESANAN (booking_id), bukan ke listing.
  //   Jadi untuk sampai ke seller, jalurnya: reviews -> bookings -> listings.
  //   Ini juga yang menjaga agar hanya pembeli sungguhan yang bisa mengulas.
  const rating = await pool.query(
    `SELECT COALESCE(ROUND(AVG(rv.rating), 1), 0) AS average_rating, COUNT(rv.id) AS review_count
     FROM reviews rv
     JOIN bookings b ON b.id = rv.booking_id
     JOIN listings l ON l.id = b.listing_id
     WHERE l.seller_id = $1`,
    [sellerId],
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 4: PENDAPATAN PER BULAN, 6 BULAN TERAKHIR
  // ---------------------------------------------------------------------------
  // Cara baca query (bagian paling rumit di berkas ini):
  //   generate_series(awal, akhir, langkah)
  //     = membuat DAFTAR TANGGAL buatan. Di sini: dari 5 bulan lalu sampai bulan
  //       ini, melangkah 1 bulan. Hasilnya 6 titik.
  //   DATE_TRUNC('month', CURRENT_DATE)
  //     = potong tanggal hari ini ke tanggal 1 bulan itu. Contoh: 2026-11-30
  //       menjadi 2026-11-01. Fungsinya supaya semua tanggal dalam satu bulan
  //       jatuh pada titik yang sama.
  //   INTERVAL '5 months'
  //     = lima bulan. Dikurangi dari bulan ini, jadi titik pertamanya 5 bulan lalu.
  //       Ditambah bulan ini sendiri, totalnya 6 bulan.
  //   AS m(month)
  //     = beri nama tabel buatan itu "m" dengan satu kolom "month".
  //   TO_CHAR(m.month, 'YYYY-MM')
  //     = ubah tanggal menjadi teks seperti "2026-11".
  //   LEFT JOIN bookings b ON ...
  //     = tempelkan pesanan ke bulan yang sesuai. "LEFT" penting: bulan yang
  //       tidak punya pesanan TETAP MUNCUL dengan nilai 0. Kalau memakai JOIN
  //       biasa, bulan kosong akan hilang dan grafiknya melompat.
  //   Syarat tambahan di ON (bukan WHERE):
  //     status IN ${PAID}     -> hanya pesanan yang sudah dibayar.
  //     listing_id IN (...)   -> hanya listing milik seller ini.
  //     Kenapa di ON, bukan WHERE? Karena kalau di WHERE, pesanan yang tidak
  //     memenuhi syarat akan membuang seluruh barisnya — termasuk baris bulannya.
  //     Akibatnya bulan kosong hilang, padahal justru itu yang mau ditampilkan.
  //   GROUP BY m.month
  //     = kelompokkan per bulan, supaya SUM dan COUNT dihitung per bulan.
  //   ORDER BY m.month
  //     = urutkan dari bulan terlama ke terbaru (kiri ke kanan di grafik).
  const monthly = await pool.query(
    `SELECT TO_CHAR(m.month, 'YYYY-MM') AS month,
            COALESCE(SUM(b.total_price), 0) AS revenue,
            COUNT(b.id) AS bookings
     FROM generate_series(DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months',
                          DATE_TRUNC('month', CURRENT_DATE), INTERVAL '1 month') AS m(month)
     LEFT JOIN bookings b
       ON DATE_TRUNC('month', b.created_at) = m.month
      AND b.status IN ${PAID}
      AND b.listing_id IN (SELECT id FROM listings WHERE seller_id = $1)
     GROUP BY m.month
     ORDER BY m.month`,
    [sellerId],
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 5: LIMA LISTING TERLARIS
  // ---------------------------------------------------------------------------
  //   LEFT JOIN bookings b ON b.listing_id = l.id AND b.status IN ${PAID}
  //     = tempelkan pesanan yang sudah dibayar ke tiap listing. "LEFT" membuat
  //       listing yang belum pernah laku tetap muncul dengan nilai 0 — seller
  //       perlu tahu mana yang tidak jalan, bukan hanya mana yang laku.
  //   GROUP BY l.id
  //     = hitung per listing (satu baris per listing).
  //   ORDER BY revenue DESC, bookings DESC
  //     = urutkan dari pendapatan terbesar. Kalau pendapatannya sama, yang
  //       jumlah pesanannya lebih banyak ditaruh lebih dulu.
  //   LIMIT 5
  //     = ambil lima teratas saja.
  const topListings = await pool.query(
    `SELECT l.id, l.title, l.type, COUNT(b.id) AS bookings, COALESCE(SUM(b.total_price), 0) AS revenue
     FROM listings l
     LEFT JOIN bookings b ON b.listing_id = l.id AND b.status IN ${PAID}
     WHERE l.seller_id = $1
     GROUP BY l.id
     ORDER BY revenue DESC, bookings DESC
     LIMIT 5`,
    [sellerId],
  );

  // ---------------------------------------------------------------------------
  // GABUNGKAN SEMUA HASIL JADI SATU JAWABAN
  // ---------------------------------------------------------------------------
  // "..." (spread) = salin semua isi objek ke objek baru.
  // rows[0] = baris pertama hasil. Bagian 1, 2, dan 3 masing-masing menghasilkan
  // TEPAT SATU baris (karena hanya menghitung ringkasan), jadi cukup diambil [0].
  // Bagian 4 dan 5 menghasilkan BANYAK baris, jadi dikirim seluruhnya (.rows).
  //
  // Hasil akhirnya satu objek berisi: total_revenue, paid_bookings,
  // waiting_verification, pending_payment, active_listings, total_listings,
  // average_rating, review_count, monthly (array), dan top_listings (array).
  // Aplikasi cukup memanggil satu endpoint untuk mengisi seluruh dashboard.
  sendSuccess(res, {
    ...summary.rows[0],
    ...listings.rows[0],
    ...rating.rows[0],
    monthly: monthly.rows,
    top_listings: topListings.rows,
  });
}
