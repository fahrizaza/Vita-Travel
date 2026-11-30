// =============================================================================
// controllers/admin.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller khusus ADMIN, pengelola platform. Isinya: dashboard ringkasan,
//   daftar dan penonaktifan pengguna, verifikasi seller baru, serta moderasi
//   (menangguhkan atau memulihkan) listing.
//
//   Controller = "petugas loket" yang mengerjakan permintaan setelah lolos semua
//   satpam (middleware).
//
// DIPAKAI OLEH SIAPA?
//   - routes/admin.routes.js : menghubungkan alamat /api/admin/... ke fungsi di
//     sini. Semua rutenya sudah dijaga verifyToken + allowRoles("admin"), jadi
//     hanya admin yang sampai ke fungsi-fungsi ini.
//
// ALURNYA GARIS BESAR
//   1. Admin login lalu memanggil salah satu endpoint /api/admin/...
//   2. Middleware memastikan tokennya valid dan perannya admin; validate()
//      memeriksa isi body.
//   3. Fungsi di file ini menjalankan query SQL lalu menjawab lewat sendSuccess()
//      atau melempar ApiError.
// =============================================================================

// "import" = meminjam kode dari file lain supaya bisa dipakai di sini.
// pool = kolam koneksi ke database (isi utama db.js).
import pool from "../db.js";
// Kurung kurawal { } = mengambil nilai bernama (named export).
// LISTING_SELECT = query dasar listing berbentuk teks SQL.
// formatListing = fungsi yang mengubah path gambar menjadi URL lengkap.
import { LISTING_SELECT, formatListing } from "../utils/listingQuery.js";
// ApiError = error buatan kita yang membawa kode status HTTP.
// sendSuccess = jawab sukses dengan format JSON yang seragam.
import { ApiError, sendSuccess } from "../utils/response.js";

// =============================================================================
// getDashboard — RINGKASAN SELURUH PLATFORM
// -----------------------------------------------------------------------------
// Menghasilkan semua angka yang tampil di layar dashboard admin: jumlah pengguna,
// seller menunggu verifikasi, jumlah listing, ringkasan pesanan, dan grafik
// pendapatan enam bulan.
//
// Dibentuk dari LIMA query kecil yang hasilnya digabung, bukan satu query raksasa.
// Alasannya sama seperti di seller.controller.js: tiap bagian menghitung hal yang
// berbeda dengan pengelompokan berbeda, sehingga satu query besar akan sulit
// dibaca dan mudah salah.
// GET /api/admin/dashboard
export async function getDashboard(req, res) {
  // ---------------------------------------------------------------------------
  // BAGIAN 1: JUMLAH PENGGUNA
  // ---------------------------------------------------------------------------
  // Cara baca:
  //   COUNT(*) FILTER (WHERE role = 'buyer')
  //     = hitung baris, TAPI hanya yang role-nya buyer. "FILTER (WHERE ...)"
  //       adalah cara PostgreSQL menghitung sebagian baris tanpa CASE.
  //   AS buyers
  //     = beri nama kolom hasilnya "buyers", supaya mudah dibaca di JavaScript.
  //   FROM users
  //     = datanya dari tabel users.
  // Query ini tidak butuh nilai dari klien, jadi tidak memakai $1 sama sekali.
  const users = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE role = 'buyer') AS buyers,
            COUNT(*) FILTER (WHERE role = 'seller') AS sellers,
            COUNT(*) FILTER (WHERE is_active = FALSE) AS inactive_users
     FROM users`,
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 2: SELLER YANG MENUNGGU VERIFIKASI
  // ---------------------------------------------------------------------------
  // Ini angka yang paling penting bagi admin: berapa pengajuan seller yang belum
  // diproses. Kalau angkanya tinggi, ada seller yang tertahan tidak bisa berjualan.
  // WHERE verification_status = 'pending' = hanya baris dengan status itu.
  const sellers = await pool.query(
    "SELECT COUNT(*) AS pending_sellers FROM seller_profiles WHERE verification_status = 'pending'",
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 3: JUMLAH LISTING
  // ---------------------------------------------------------------------------
  // Dua angka dalam satu query:
  //   yang aktif (tampil di katalog)
  //   yang ditangguhkan (disembunyikan karena melanggar aturan)
  const listings = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE status = 'active') AS active_listings,
            COUNT(*) FILTER (WHERE status = 'suspended') AS suspended_listings
     FROM listings`,
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 4: RINGKASAN PESANAN
  // ---------------------------------------------------------------------------
  //   COUNT(*)                          = jumlah SEMUA pesanan, apa pun statusnya.
  //   COUNT(*) FILTER (... 'completed') = hanya yang sudah selesai.
  //   SUM(total_price) FILTER (WHERE status IN ('confirmed', 'completed'))
  //     = jumlahkan nilai pesanan yang sudah dibayar.
  //       "IN (...)" artinya "salah satu dari daftar ini".
  //       Kenapa dua status? "confirmed" = pembayaran disetujui, "completed" =
  //       layanan sudah selesai. Keduanya berarti uang sudah masuk. Status
  //       "pending_payment" dan "waiting_verification" belum tentu dibayar, dan
  //       "cancelled" tidak menghasilkan uang.
  //   COALESCE(..., 0) = kalau belum ada pesanan (hasilnya NULL), pakai 0.
  const bookings = await pool.query(
    `SELECT COUNT(*) AS total_bookings,
            COUNT(*) FILTER (WHERE status = 'completed') AS completed_bookings,
            COALESCE(SUM(total_price) FILTER (WHERE status IN ('confirmed', 'completed')), 0)
              AS total_transactions
     FROM bookings`,
  );

  // ---------------------------------------------------------------------------
  // BAGIAN 5: PENDAPATAN PER BULAN, 6 BULAN TERAKHIR
  // ---------------------------------------------------------------------------
  // Ini query yang sama polanya dengan laporan seller, bedanya di sini TIDAK
  // dibatasi seller tertentu — admin melihat seluruh platform.
  //
  //   generate_series(awal, akhir, langkah)
  //     = buat DAFTAR TANGGAL buatan: dari 5 bulan lalu sampai bulan ini,
  //       melangkah 1 bulan. Hasilnya 6 titik.
  //   DATE_TRUNC('month', CURRENT_DATE)
  //     = potong tanggal hari ini ke tanggal 1 bulan itu, supaya semua tanggal
  //       dalam satu bulan jatuh pada titik yang sama.
  //   INTERVAL '5 months'
  //     = lima bulan. Ditambah bulan ini sendiri, totalnya 6 bulan.
  //   AS m(month)
  //     = beri nama tabel buatan itu "m" dengan satu kolom "month".
  //   TO_CHAR(m.month, 'YYYY-MM')
  //     = ubah tanggal menjadi teks seperti "2026-11".
  //   LEFT JOIN bookings b ON ...
  //     = tempelkan pesanan ke bulannya. "LEFT" penting: bulan yang tidak punya
  //       pesanan TETAP muncul dengan nilai 0. Kalau memakai JOIN biasa (inner),
  //       bulan kosong akan hilang dan garis grafiknya melompat.
  //   GROUP BY m.month = hitung SUM dan COUNT per bulan.
  //   ORDER BY m.month = urut dari bulan terlama ke terbaru.
  const monthly = await pool.query(
    `SELECT TO_CHAR(m.month, 'YYYY-MM') AS month,
            COALESCE(SUM(b.total_price), 0) AS revenue,
            COUNT(b.id) AS bookings
     FROM generate_series(DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months',
                          DATE_TRUNC('month', CURRENT_DATE), INTERVAL '1 month') AS m(month)
     LEFT JOIN bookings b
       ON DATE_TRUNC('month', b.created_at) = m.month
      AND b.status IN ('confirmed', 'completed')
     GROUP BY m.month
     ORDER BY m.month`,
  );

  // Gabungkan semua hasil jadi SATU objek jawaban.
  // "..." (spread) = salin semua isi objek ke objek baru.
  // rows[0] = baris pertama. Bagian 1-4 masing-masing menghasilkan TEPAT SATU
  // baris (hanya berisi hitungan ringkasan), jadi cukup diambil [0].
  // Bagian 5 menghasilkan banyak baris, jadi dikirim seluruhnya (.rows).
  sendSuccess(res, {
    ...users.rows[0],
    ...sellers.rows[0],
    ...listings.rows[0],
    ...bookings.rows[0],
    monthly: monthly.rows,
  });
}

// =============================================================================
// getUsers — DAFTAR SEMUA PENGGUNA, BISA DISARING
// -----------------------------------------------------------------------------
// Contoh alamat: /api/admin/users?role=seller&search=budi
//
// Pola menyusun filter (sama seperti di booking dan listing):
//   conditions = daftar potongan syarat WHERE
//   params     = daftar nilai untuk $1, $2, dst
//
// Dipisah begini supaya jumlah filternya bisa berubah-ubah tanpa menyambung
// nilai kiriman klien langsung ke teks SQL — cara itu membuka celah SQL injection.
// GET /api/admin/users?role=&search=
export async function getUsers(req, res) {
  // Dua array kosong, nanti diisi bertahap.
  const conditions = [];
  const params = [];

  // ---------------------------------------------------------------------------
  // FILTER PERAN
  // ---------------------------------------------------------------------------
  // req.query = data setelah tanda "?" di URL.
  // Contoh: /api/admin/users?role=seller -> req.query.role = "seller"
  if (req.query.role) {
    // Tambahkan nilainya ke daftar params.
    params.push(req.query.role);
    // "$${params.length}" menghasilkan teks seperti "$1".
    //   "$" pertama ditulis apa adanya.
    //   "${params.length}" diganti jumlah params saat ini (setelah push = 1).
    conditions.push(`role = $${params.length}`);
  }

  // ---------------------------------------------------------------------------
  // PENCARIAN NAMA ATAU EMAIL
  // ---------------------------------------------------------------------------
  // ILIKE = pencarian teks yang TIDAK membedakan huruf besar/kecil.
  // Tanda "%" di kiri-kanan kata = "boleh ada teks apa saja sebelum/sesudahnya",
  // jadi kata yang dicari cukup menjadi BAGIAN dari nama atau email.
  // Contoh: cari "budi" menemukan "Budi Santoso" dan "budi@mail.com".
  if (req.query.search) {
    params.push(`%${req.query.search}%`);
    // Kedua "?" pada dasarnya memakai nomor yang SAMA, karena hanya satu nilai
    // yang di-push. Jadi menulis $${params.length} dua kali itu benar.
    conditions.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length})`);
  }

  // ---------------------------------------------------------------------------
  // RAKIT WHERE
  // ---------------------------------------------------------------------------
  // Kalau ada syarat: gabungkan dengan " AND " (semua harus terpenuhi), beri
  // awalan WHERE. Kalau tidak ada syarat: where = "" sehingga semua baris terambil.
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  // Cara baca query:
  //   SELECT id, name, ... = ambil kolom-kolom ini. password_hash SENGAJA tidak
  //                          diambil, supaya hash tidak pernah keluar dari server.
  //   FROM users           = dari tabel users.
  //   ${where}             = diganti bagian WHERE yang dirakit di atas.
  //   ORDER BY created_at DESC = urut dari yang paling baru (DESC = menurun).
  const result = await pool.query(
    `SELECT id, name, email, phone, role, is_active, created_at FROM users ${where}
     ORDER BY created_at DESC`,
    params,
  );
  sendSuccess(res, result.rows);
}

// =============================================================================
// updateUserStatus — MENGAKTIFKAN ATAU MENONAKTIFKAN AKUN
// -----------------------------------------------------------------------------
// Akun yang dinonaktifkan tidak bisa login — pemeriksaannya ada di
// auth.controller.js saat login (kalau is_active false, ditolak dengan 403).
// PATCH /api/admin/users/:id/status  body: { is_active }
export async function updateUserStatus(req, res) {
  // PENGAMAN: admin tidak boleh menonaktifkan akunnya sendiri.
  // Kalau tidak dicegah, admin bisa terkunci di luar sistemnya sendiri dan tidak
  // ada orang lain yang bisa membuka — karena hanya admin yang berhak.
  //
  // req.params.id selalu berupa TEKS ("5", bukan 5), jadi harus diubah dulu
  // dengan Number() sebelum dibandingkan dengan req.user.id yang berupa ANGKA.
  // Tanpa Number(), "5" === 5 bernilai false dan pengamannya tidak bekerja.
  if (Number(req.params.id) === req.user.id) {
    throw new ApiError(400, "Anda tidak bisa menonaktifkan akun sendiri");
  }

  // Cara baca query:
  //   UPDATE users SET is_active = $1 WHERE id = $2
  //     = ubah kolom is_active untuk satu user saja.
  //   RETURNING id, name, email, role, is_active
  //     = langsung kembalikan data baris yang baru diubah, jadi tidak perlu
  //       query SELECT terpisah. Sekaligus jadi bukti barisnya memang ada.
  const result = await pool.query(
    "UPDATE users SET is_active = $1 WHERE id = $2 RETURNING id, name, email, role, is_active",
    [req.body.is_active, req.params.id],
  );
  // rowCount = berapa baris yang terpengaruh. 0 berarti id-nya tidak ada.
  if (result.rowCount === 0) throw new ApiError(404, "User tidak ditemukan");
  // Pesan jawaban menyesuaikan aksi. Ternary: kalau is_active true -> "diaktifkan".
  sendSuccess(res, result.rows[0], req.body.is_active ? "User diaktifkan" : "User dinonaktifkan");
}

// =============================================================================
// getSellers — DAFTAR SELLER BESERTA STATUS VERIFIKASINYA
// -----------------------------------------------------------------------------
// Ini halaman kerja admin: melihat pengajuan seller dan memutuskan disetujui
// atau ditolak. Bisa disaring lewat ?status=pending|approved|rejected
// GET /api/admin/sellers?status=...
export async function getSellers(req, res) {
  // params = daftar nilai untuk placeholder.
  // "let" dipakai (bukan const) karena "where" nilainya boleh berubah di bawah.
  const params = [];
  let where = "";

  // Kalau klien mengirim ?status=..., siapkan syarat WHERE-nya.
  // Nilainya tetap lewat $1, jadi aman dari SQL injection.
  if (req.query.status) {
    params.push(req.query.status);
    where = "WHERE sp.verification_status = $1";
  }

  // Cara baca query:
  //   SELECT u.id, ..., sp.business_name
  //     = ambil kolom dari DUA tabel sekaligus (u = users, sp = seller_profiles).
  //   (SELECT COUNT(*) FROM listings l WHERE l.seller_id = u.id) AS listing_count
  //     = SUBQUERY: query kecil di dalam query. Untuk tiap seller, hitung berapa
  //       listing yang ia punya. Hasilnya jadi satu kolom tambahan "listing_count".
  //       Ini berguna karena admin perlu tahu seller ini aktif atau tidak.
  //   FROM seller_profiles sp
  //     = tabel utamanya profil seller. Kenapa bukan users? Karena yang ingin
  //       ditampilkan adalah pengajuan seller, dan data itu ada di seller_profiles.
  //   JOIN users u ON u.id = sp.user_id
  //     = gabungkan dengan data akunnya (nama, email, status aktif).
  //   ${where} = bagian WHERE opsional.
  //   ORDER BY u.created_at DESC = pengajuan terbaru di atas, supaya yang baru
  //     masuk langsung terlihat dan bisa segera diproses.
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.phone, u.is_active, u.created_at,
            sp.business_name, sp.city, sp.description, sp.bank_name, sp.bank_account_number,
            sp.bank_account_name, sp.verification_status, sp.rejection_reason,
            (SELECT COUNT(*) FROM listings l WHERE l.seller_id = u.id) AS listing_count
     FROM seller_profiles sp
     JOIN users u ON u.id = sp.user_id
     ${where}
     ORDER BY u.created_at DESC`,
    params,
  );
  sendSuccess(res, result.rows);
}

// =============================================================================
// verifySeller — ADMIN MENYETUJUI ATAU MENOLAK SELLER
// -----------------------------------------------------------------------------
// Kalau ditolak, alasannya WAJIB diisi (sudah diperiksa sellerVerificationSchema
// di src/validators.js). Alasannya penting supaya seller tahu apa yang harus
// diperbaiki sebelum mengajukan ulang.
// PATCH /api/admin/sellers/:id/verify  body: { status: approved|rejected, reason }
export async function verifySeller(req, res) {
  // Ambil status baru ("approved" atau "rejected") dan alasan dari body.
  const { status, reason } = req.body;

  // Cara baca query:
  //   UPDATE seller_profiles SET verification_status = $1, rejection_reason = $2
  //     = ubah status verifikasi dan alasan penolakannya.
  //   WHERE user_id = $3
  //     = hanya profil seller dengan user_id tersebut (id dari URL).
  //       Perhatikan: kolomnya bernama "user_id", bukan "id", karena di tabel
  //       seller_profiles kunci utamanya adalah user_id (satu user satu profil).
  //   RETURNING user_id
  //     = kembalikan user_id supaya kita tahu ada baris yang benar-benar terubah.
  //
  // Nilai $2 memakai ternary: kalau ditolak, isi alasannya; kalau disetujui,
  // kosongkan (null). Menyimpan alasan pada seller yang DISETUJUI akan
  // membingungkan — seolah ada masalah padahal justru lolos.
  const result = await pool.query(
    `UPDATE seller_profiles SET verification_status = $1, rejection_reason = $2
     WHERE user_id = $3 RETURNING user_id`,
    [status, status === "rejected" ? reason : null, req.params.id],
  );
  // 0 baris terubah berarti seller dengan id itu tidak ada.
  if (result.rowCount === 0) throw new ApiError(404, "Seller tidak ditemukan");
  sendSuccess(res, null, status === "approved" ? "Seller disetujui" : "Seller ditolak");
}

// =============================================================================
// getAllListings — ADMIN MELIHAT SEMUA LISTING
// -----------------------------------------------------------------------------
// Berbeda dengan katalog publik, di sini listing NONAKTIF dan yang DITANGGUHKAN
// ikut tampil — admin perlu melihat semuanya untuk bisa mengambil tindakan.
// Bisa disaring: ?status=...&search=...
// GET /api/admin/listings?status=&search=
export async function getAllListings(req, res) {
  const conditions = [];
  const params = [];

  // Filter status, misalnya ?status=suspended untuk melihat listing yang
  // ditangguhkan saja.
  if (req.query.status) {
    params.push(req.query.status);
    conditions.push(`l.status = $${params.length}`);
  }

  // Pencarian: pada JUDUL listing ATAU NAMA USAHA seller.
  // ILIKE = tidak membedakan huruf besar/kecil.
  if (req.query.search) {
    params.push(`%${req.query.search}%`);
    conditions.push(
      `(l.title ILIKE $${params.length} OR sp.business_name ILIKE $${params.length})`,
    );
  }

  // Rakit WHERE (kosong kalau tidak ada filter).
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  // Pakai query dasar LISTING_SELECT supaya JOIN-nya tidak ditulis ulang, lalu
  // tempelkan WHERE dan urutan di belakangnya.
  const result = await pool.query(`${LISTING_SELECT} ${where} ORDER BY l.created_at DESC`, params);
  // .map(...) = ubah setiap baris menjadi bentuk siap kirim (gambar jadi URL).
  sendSuccess(
    res,
    result.rows.map((row) => formatListing(req, row)),
  );
}

// =============================================================================
// moderateListing — ADMIN MENANGGUHKAN ATAU MEMULIHKAN LISTING
// -----------------------------------------------------------------------------
// "suspend" = tangguhkan: listing disembunyikan dari katalog karena melanggar
//             aturan. Alasan wajib diisi (dicek moderationSchema).
// "restore" = pulihkan: listing tampil lagi di katalog.
// PATCH /api/admin/listings/:id/moderate  body: { action: suspend|restore, note }
export async function moderateListing(req, res) {
  const { action, note } = req.body;

  // Cara baca query:
  //   UPDATE listings SET status = $1, moderation_note = $2
  //     = ubah status listing dan catatan alasannya.
  //   WHERE id = $3 = hanya listing dari URL.
  //   RETURNING id  = bukti ada baris yang terubah.
  //
  // Nilai $1 dan $2 ditentukan ternary dari "action":
  //   suspend  -> status "suspended", catatan = alasan dari admin.
  //   restore  -> status "active", catatan DIKOSONGKAN (null), karena alasan
  //               penangguhan yang lama sudah tidak berlaku.
  const result = await pool.query(
    "UPDATE listings SET status = $1, moderation_note = $2 WHERE id = $3 RETURNING id",
    [
      action === "suspend" ? "suspended" : "active",
      action === "suspend" ? note : null,
      req.params.id,
    ],
  );
  // Tidak ada baris terubah = id listing tidak ada.
  if (result.rowCount === 0) throw new ApiError(404, "Listing tidak ditemukan");
  sendSuccess(res, null, action === "suspend" ? "Listing ditangguhkan" : "Listing dipulihkan");
}
