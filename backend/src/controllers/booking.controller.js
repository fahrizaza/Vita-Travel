// =============================================================================
// controllers/booking.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller untuk PESANAN (booking), jantung dari marketplace ini. Buyer membuat
//   pesanan lalu mengunggah bukti transfer. Seller memverifikasi pembayaran dan
//   menandai pesanan selesai. Buyer atau seller bisa membatalkan. Setelah selesai,
//   buyer boleh memberi ulasan (rating dan komentar).
//
// DIPAKAI OLEH SIAPA?
//   - routes/booking.routes.js : menghubungkan alamat /api/bookings/... ke fungsi-fungsi
//     di sini sambil memasang satpam (verifyToken, allowRoles, uploadImage, validate).
//
// ALURNYA GARIS BESAR (siklus hidup sebuah pesanan)
//   1. Buyer memesan (createBooking)               -> status "pending_payment".
//   2. Buyer upload bukti transfer (uploadPayment) -> "waiting_verification".
//   3. Seller memeriksa bukti (verifyPayment)      -> disetujui "confirmed", atau
//      ditolak dan kembali ke "pending_payment" supaya buyer mengunggah ulang.
//   4. Seller menandai selesai (completeBooking)   -> "completed".
//   5. Buyer memberi ulasan (createReview).
//   6. Sebelum selesai, pesanan bisa dibatalkan (cancelBooking) -> "cancelled".
//
// ISTILAH PENTING
//   - Transaksi database : beberapa langkah yang dianggap satu paket. Semua berhasil
//     atau semuanya dibatalkan. Dipakai saat membuat pesanan supaya kuota tidak bisa
//     kebobolan (dua orang tidak bisa memesan kursi terakhir yang sama).
//   - Controller : fungsi yang menerima req (permintaan) dan res (jawaban),
//     lalu mengerjakan urusannya.
//   - req.user : diisi oleh middleware auth.js setelah token diperiksa. Isinya
//     { id, role, name } milik pengguna yang sedang login.
// =============================================================================

// "import" artinya kita meminjam kode dari file lain supaya bisa dipakai di file ini.
// "pool" (tanpa kurung kurawal) = isi utama db.js, yaitu kolam koneksi untuk
// menjalankan query SQL.
// { transaction } (dengan kurung kurawal) = fungsi bernama dari db.js yang menjalankan
// beberapa query sebagai satu paket (semua berhasil, atau semuanya dibatalkan).
import pool, { transaction } from "../db.js";
// deleteFile = hapus file gambar dari folder uploads.
// savedPath = susun path file untuk disimpan di database (lihat middleware/upload.js).
import { deleteFile, savedPath } from "../middleware/upload.js";
// ApiError = error buatan kita yang membawa kode status HTTP.
// fileUrl = ubah path gambar menjadi URL lengkap.
// sendSuccess = jawab sukses dengan format seragam.
// today = tanggal hari ini "YYYY-MM-DD".
import { ApiError, fileUrl, sendSuccess, today } from "../utils/response.js";

// -----------------------------------------------------------------------------
// CATATAN ALUR STATUS PESANAN
// -----------------------------------------------------------------------------
// pending_payment → (buyer upload bukti) → waiting_verification
//   → seller setuju → confirmed → seller tandai selesai → completed
//   → seller tolak  → kembali ke pending_payment (buyer upload ulang)
// Sebelum completed, pesanan bisa dibatalkan → cancelled
//
// Status ini juga tertulis di database sebagai tipe ENUM "booking_status"
// (lihat backend/database/schema.sql). Karena itu semua nilai harus sama persis,
// huruf kecil dan memakai garis bawah.

// =============================================================================
// QUERY DASAR PESANAN
// -----------------------------------------------------------------------------
// Query ini dipakai berulang (daftar pesanan, detail, setelah setiap perubahan),
// jadi ditulis sekali di sini lalu ditambah WHERE di belakangnya.
//
// "const BOOKING_SELECT" = variabel tetap bernama BOOKING_SELECT (huruf besar
//   hanya kebiasaan penamaan untuk nilai yang tidak berubah).
// "= `...`" = nilainya teks berbaris-baris di antara backtick (template literal).
//
// CARA BACA QUERY DI BAWAH (dibaca per baris):
//   SELECT b.*                  = ambil SEMUA kolom tabel b (bookings).
//   l.title AS listing_title    = ambil kolom title dari tabel l, beri nama baru
//                                 listing_title supaya tidak bentrok dengan title lain.
//   FROM bookings b             = tabel utamanya bookings, disingkat "b" (alias).
//   JOIN listings l ON ...      = gabungkan dengan tabel listings; syaratnya
//                                 l.id harus sama dengan b.listing_id.
//   JOIN seller_profiles sp     = gabungkan dengan profil seller (nama usaha + rekening).
//   JOIN users u ON u.id = b.buyer_id = gabungkan dengan data pembeli.
//   LEFT JOIN reviews rv        = tempelkan ulasan KALAU ADA. "LEFT" artinya pesanan
//                                 yang belum diulas tetap muncul (kolom ulasan jadi NULL).
//                                 Kalau memakai JOIN biasa, pesanan tanpa ulasan akan hilang.
const BOOKING_SELECT = `
  SELECT b.*, l.title AS listing_title, l.type AS listing_type, l.image_path, l.seller_id,
         sp.business_name AS seller_name, sp.bank_name, sp.bank_account_number, sp.bank_account_name,
         u.name AS buyer_name, u.email AS buyer_email, u.phone AS buyer_phone,
         rv.rating AS review_rating, rv.comment AS review_comment
  FROM bookings b
  JOIN listings l ON l.id = b.listing_id
  JOIN seller_profiles sp ON sp.user_id = l.seller_id
  JOIN users u ON u.id = b.buyer_id
  LEFT JOIN reviews rv ON rv.booking_id = b.id
`;

// =============================================================================
// formatBooking
// -----------------------------------------------------------------------------
// FUNGSINYA: mengganti path gambar (foto listing dan bukti transfer) dengan URL
// lengkap, supaya aplikasi Flutter bisa langsung membuka gambarnya.
//
// KENAPA PERLU DIUBAH?
//   Di database kita hanya menyimpan path pendek, misalnya "payments/abc.jpg".
//   Aplikasi tidak tahu alamat server-nya, jadi harus dilengkapi menjadi
//   "http://localhost:3001/uploads/payments/abc.jpg".
//
// "function formatBooking(req, row)" = membuat fungsi bernama.
//   req  = permintaan (dipakai untuk tahu nama server).
//   row  = satu baris hasil query database.
function formatBooking(req, row) {
  // Destructuring dengan "..." (rest): ambil image_path dan proof_path keluar,
  // sisanya (...booking) dikumpulkan jadi satu objek baru.
  // Contoh: { id: 1, title: "Bali", image_path: "x.jpg", proof_path: null }
  //   -> image_path = "x.jpg", proof_path = null, booking = { id: 1, title: "Bali" }
  const { image_path, proof_path, ...booking } = row;
  // Kembalikan objek baru: salinan semua kolom sisa, ditambah dua URL gambar.
  // "..." (spread) di sini menyebarkan isi objek booking ke objek baru.
  return {
    ...booking,
    listing_image_url: fileUrl(req, image_path), // null kalau tidak ada gambar
    proof_url: fileUrl(req, proof_path), // null kalau belum upload bukti
  };
}

// =============================================================================
// findBooking
// -----------------------------------------------------------------------------
// FUNGSINYA: ambil SATU pesanan, sekaligus memastikan orang yang memintanya
// memang berhak melihat pesanan itu.
//
// KENAPA HARUS DIPERIKSA?
//   Tanpa pemeriksaan ini, seorang buyer bisa mengintip pesanan orang lain hanya
//   dengan menebak angka id di URL: /api/bookings/5, /api/bookings/6, dan seterusnya.
//   Ini disebut masalah "IDOR" (Insecure Direct Object Reference) dan termasuk
//   kesalahan keamanan yang sering terjadi.
//
// YANG BOLEH MELIHAT: admin (semua), buyer yang membuat pesanan itu, atau seller
// pemilik listing yang dipesan.
async function findBooking(req, id) {
  // "await" = tunggu database menjawab dulu, baru lanjut ke baris berikutnya.
  // "$1" = lubang kosong (placeholder) yang diisi nilai dari array [id].
  // Kenapa tidak langsung menempel id ke teks? Karena cara itu membuka celah
  // SQL injection: orang bisa mengirim id berisi perintah SQL.
  const result = await pool.query(`${BOOKING_SELECT} WHERE b.id = $1`, [id]);
  // result.rows = daftar baris hasil query. [0] = baris pertama.
  // Kalau tidak ada hasil, nilainya undefined.
  const booking = result.rows[0];
  // Kalau pesanan tidak ada, lempar error 404 (Not Found = tidak ditemukan).
  // "throw" menghentikan fungsi seketika; errorHandler yang akan menjawab klien.
  if (!booking) throw new ApiError(404, "Pesanan tidak ditemukan");

  // Ambil id dan role dari req.user. "id: userId" artinya kolom id diambil
  // lalu disimpan dengan nama variabel baru "userId" (supaya tidak bentrok
  // dengan variabel id milik parameter fungsi).
  const { id: userId, role } = req.user;
  // Tiga kemungkinan orang yang BOLEH melihat:
  //   "||" = atau, "&&" = dan, "===" = sama persis (termasuk tipenya).
  const allowed =
    role === "admin" || // admin boleh melihat semua pesanan
    (role === "buyer" && booking.buyer_id === userId) || // buyer, hanya pesanannya sendiri
    (role === "seller" && booking.seller_id === userId); // seller, hanya listing miliknya
  // Kalau tidak termasuk ketiganya, tolak dengan 403 (Forbidden = dilarang).
  if (!allowed) throw new ApiError(403, "Anda tidak memiliki akses ke pesanan ini");
  // Kirim data pesanan ke pemanggil fungsi.
  return booking;
}

// =============================================================================
// createBooking — BUYER MEMBUAT PESANAN BARU
// -----------------------------------------------------------------------------
// "export" = fungsi ini boleh dipakai file lain (di-import oleh routes).
// "async" = di dalamnya ada "await", jadi hasilnya berupa Promise.
// POST /api/bookings  (hanya buyer)
export async function createBooking(req, res) {
  // req.body = isi JSON dari klien, SUDAH diperiksa oleh middleware validate
  // dengan bookingSchema. Jadi di sini kita boleh percaya isinya sudah bersih.
  // Destructuring = ambil lima kolom sekaligus ke variabel dengan nama sama.
  const { listing_id, participants, service_date, days, note } = req.body;

  // ---------------------------------------------------------------------------
  // TRANSAKSI + FOR UPDATE
  // ---------------------------------------------------------------------------
  // Kenapa perlu transaksi? Karena kita melakukan beberapa langkah yang harus
  // dianggap satu paket: (1) baca listing, (2) hitung sisa kuota, (3) simpan pesanan.
  //
  // KENAPA PERLU "FOR UPDATE"?
  //   Bayangkan kuota tinggal 1 kursi, dan dua buyer menekan "Pesan" pada saat
  //   yang hampir bersamaan. Tanpa kunci, keduanya bisa membaca "sisa 1", lalu
  //   keduanya menyimpan pesanan → kursi terjual 2 kali.
  //   "FOR UPDATE" mengunci baris listing itu sampai transaksi selesai, sehingga
  //   buyer kedua HARUS menunggu buyer pertama selesai. Kasirnya melayani satu per satu.
  //
  // Nilai yang dikembalikan blok ini (return di dalam) disimpan ke bookingId.
  const bookingId = await transaction(async (client) => {
    // "client" = koneksi khusus milik transaksi ini. Semua query WAJIB memakai
    // client.query (bukan pool.query), supaya ikut masuk ke dalam paket transaksi.
    //
    // CARA BACA QUERY:
    //   SELECT l.* FROM listings l      = ambil semua kolom tabel listings.
    //   JOIN users / seller_profiles    = ikut melihat akun dan verifikasi pemiliknya.
    //   WHERE l.id = $1                 = hanya listing dengan id yang dikirim buyer.
    //   AND l.status = 'active'         = dan hanya yang berstatus aktif
    //                                     (listing nonaktif/ditangguhkan tidak bisa dipesan).
    //   AND su.is_active = TRUE         = akun seller tidak sedang dinonaktifkan admin.
    //   AND sp.verification_status      = seller masih terverifikasi.
    //   FOR UPDATE OF l                 = kunci baris listing sampai transaksi selesai.
    //
    // Dua syarat tentang seller sama dengan syarat pencarian publik (getListings),
    // supaya listing yang disembunyikan juga tidak bisa dipesan lewat Favorit.
    const found = await client.query(
      `SELECT l.* FROM listings l
       JOIN users su ON su.id = l.seller_id
       JOIN seller_profiles sp ON sp.user_id = l.seller_id
       WHERE l.id = $1 AND l.status = 'active'
         AND su.is_active = TRUE AND sp.verification_status = 'approved'
       FOR UPDATE OF l`,
      [listing_id],
    );
    // Ambil listing hasil query.
    const listing = found.rows[0];
    // Kalau tidak ada, berarti id-nya salah ATAU listing sedang tidak aktif.
    // Pesannya sengaja digabung supaya orang tidak bisa menebak-nebak id listing
    // yang ada tetapi disembunyikan.
    if (!listing) throw new ApiError(404, "Listing tidak ditemukan atau sedang tidak aktif");

    // Tiga variabel yang isinya ditentukan nanti, tergantung jenis listing.
    // "let" = nilainya boleh diisi/diganti setelah dideklarasikan (beda dengan const).
    //   date       = tanggal layanan yang akan disimpan
    //   totalDays  = berapa hari layanannya
    //   totalPrice = berapa total biayanya
    let date, totalDays, totalPrice;

    // -------------------------------------------------------------------------
    // CABANG 1: LISTING BERTIPE "trip" (paket perjalanan)
    // -------------------------------------------------------------------------
    // Trip punya tanggal berangkat tetap dan kuota kursi. Harga dihitung PER ORANG.
    if (listing.type === "trip") {
      // "start_date < today()" = tanggal berangkat sudah lewat dari hari ini.
      // Perbandingan teks tanggal berbentuk "YYYY-MM-DD" bisa dibandingkan
      // langsung karena urutannya dari tahun ke hari.
      // 409 = Conflict (bentrok dengan keadaan data saat ini).
      if (listing.start_date < today()) throw new ApiError(409, "Paket trip ini sudah berangkat");

      // Hitung berapa peserta yang SUDAH memesan trip ini. Penjelasan query:
      //   SUM(participants)  = jumlahkan kolom participants dari semua baris yang cocok.
      //   COALESCE(..., 0)   = kalau hasilnya NULL (belum ada pesanan), pakai 0.
      //                        Tanpa ini, hasilnya NULL dan perhitungan jadi NaN.
      //   status <> 'cancelled' = "<>" artinya "tidak sama dengan"; pesanan yang
      //                        dibatalkan tidak dihitung, kursinya kembali tersedia.
      const booked = await client.query(
        `SELECT COALESCE(SUM(participants), 0) AS total FROM bookings
         WHERE listing_id = $1 AND status <> 'cancelled'`,
        [listing.id],
      );
      // Sisa kursi = kuota total dikurangi yang sudah terisi.
      const remaining = listing.quota - booked.rows[0].total;
      // Kalau buyer minta lebih banyak dari sisa kursi, tolak.
      if (participants > remaining) {
        // "kondisi ? a : b" (ternary) = if-else singkat dalam satu baris.
        // Kalau masih ada sisa, sebutkan jumlahnya; kalau habis, bilang "penuh".
        throw new ApiError(
          409,
          remaining > 0 ? `Sisa kuota hanya ${remaining} orang` : "Kuota sudah penuh",
        );
      }
      // Untuk trip: tanggal dan durasi IKUT DATA LISTING (buyer tidak memilih).
      date = listing.start_date;
      totalDays = listing.duration_days;
      // HARGA TRIP = harga per orang × jumlah peserta.
      // Kenapa dikali peserta? Karena satu kursi = satu orang. Kalau harga
      // dianggap per paket, peserta kedua dan seterusnya jadi gratis.
      totalPrice = listing.price * participants; // harga trip per orang

      // -----------------------------------------------------------------------
      // CABANG 2: LISTING BERTIPE "guide" (jasa pemandu)
      // -----------------------------------------------------------------------
      // Guide dijual sebagai WAKTU, bukan kursi. Harga dihitung PER HARI.
      // "else" = kalau bukan trip, berarti guide.
    } else {
      // Buyer WAJIB memilih tanggal layanan untuk pemandu.
      // "!service_date" = kosong/tidak diisi.
      if (!service_date) throw new ApiError(400, "Tanggal layanan wajib diisi");
      // Tanggal yang sudah lewat tidak masuk akal untuk dipesan.
      if (service_date < today())
        throw new ApiError(400, "Tanggal layanan tidak boleh di masa lalu");
      // Untuk guide, kolom "quota" berarti UKURAN GRUP MAKSIMAL, bukan jumlah kursi.
      // Grup 5 orang tidak boleh memesan pemandu yang maksimalnya 4 orang.
      if (participants > listing.quota) {
        throw new ApiError(400, `Maksimal ${listing.quota} orang per grup`);
      }
      // Lama pemakaian jasa. "days || 1" = pakai nilai days; kalau kosong (undefined),
      // pakai 1. Jadi kalau buyer tidak memilih jumlah hari, dianggap 1 hari.
      totalDays = days || 1;

      // ---------------------------------------------------------------------
      // CEK BENTROK JADWAL PEMANDU
      // ---------------------------------------------------------------------
      // Satu pemandu tidak mungkin memandu dua tempat pada hari yang sama.
      // Penjelasan query:
      //   SELECT id FROM bookings            = hanya butuh id, tidak perlu semua kolom.
      //   status <> 'cancelled'              = pesanan yang dibatalkan tidak dihitung.
      //   service_date < $2::date + $3::int  = tanggal mulai pesanan LAMA lebih awal
      //                                        dari tanggal SELESAI pesanan baru.
      //   service_date + days > $2::date     = tanggal selesai pesanan LAMA lebih akhir
      //                                        dari tanggal MULAI pesanan baru.
      //   Kedua syarat harus benar bersamaan → rentangnya bersinggungan.
      //   "::date" dan "::int" = cast, mengubah tipe nilai menjadi tanggal / bilangan bulat.
      const clash = await client.query(
        `SELECT id FROM bookings
         WHERE listing_id = $1 AND status <> 'cancelled'
           AND service_date < $2::date + $3::int
           AND service_date + days > $2::date`,
        [listing.id, service_date, totalDays],
      );
      // rowCount = jumlah baris hasil. Kalau ada satu saja, berarti bentrok.
      if (clash.rowCount > 0) {
        throw new ApiError(409, "Pemandu sudah dipesan pada tanggal tersebut, pilih tanggal lain");
      }
      // Untuk guide: tanggal dari pilihan buyer.
      date = service_date;
      // HARGA PEMANDU = harga per hari × jumlah hari.
      // Perhatikan: jumlah ORANG tidak memengaruhi harga, karena satu pemandu
      // memandu satu grup sekaligus, berapa pun orangnya.
      totalPrice = listing.price * totalDays; // harga pemandu per hari
    }

    // -------------------------------------------------------------------------
    // SIMPAN PESANAN
    // -------------------------------------------------------------------------
    // CARA BACA QUERY:
    //   INSERT INTO bookings (kolom...)  = tambah satu baris baru ke tabel bookings.
    //   VALUES ($1, ..., $7)             = nilainya diambil BERURUTAN dari array di bawah.
    //   RETURNING id                     = langsung kembalikan id baris yang baru dibuat,
    //                                      jadi kita tidak perlu query ulang.
    //
    // Status TIDAK ditulis di sini karena kolom status punya nilai bawaan
    // "pending_payment" di schema.sql. Default itu menghemat satu tulisan dan
    // memastikan semua pesanan baru selalu mulai dari status yang sama.
    const inserted = await client.query(
      `INSERT INTO bookings (buyer_id, listing_id, service_date, days, participants, total_price, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      // Urutan nilai HARUS sama dengan urutan kolom di atas:
      // $1 buyer_id ($ req.user.id = id buyer yang sedang login), $2 listing_id,
      // $3 service_date (date), $4 days (totalDays), $5 participants,
      // $6 total_price (totalPrice), $7 note.
      [req.user.id, listing.id, date, totalDays, participants, totalPrice, note],
    );
    // Kembalikan id pesanan ke luar transaksi. Setelah blok ini selesai,
    // transaction() otomatis menjalankan COMMIT (simpan permanen).
    // Kalau ada "throw" di mana pun di atas, ROLLBACK membatalkan semuanya —
    // termasuk kalau pesanan sudah sempat disimpan.
    return inserted.rows[0].id;
  });

  // Ambil data pesanan lengkap (dengan nama seller, rekening, dll) untuk dikirim.
  // Kita hanya punya id dari transaksi tadi, jadi perlu query sekali lagi.
  const booking = await findBooking(req, bookingId);
  // Jawab sukses. Status 201 = Created (data baru berhasil dibuat).
  // Perhatikan: 201 dipakai untuk "membuat", sedangkan 200 untuk "membaca".
  sendSuccess(
    res,
    formatBooking(req, booking),
    "Pesanan berhasil dibuat, silakan lakukan pembayaran",
    201,
  );
}

// =============================================================================
// getBookings — DAFTAR PESANAN
// -----------------------------------------------------------------------------
// Isinya menyesuaikan siapa yang meminta:
//   buyer  -> hanya pesanannya sendiri
//   seller -> hanya pesanan masuk untuk listing miliknya
//   admin  -> semua pesanan
// Bisa disaring lewat alamat, misalnya /api/bookings?status=completed
//
// Cara menyusun query secara bertahap:
//   conditions = potongan syarat WHERE (misalnya "b.buyer_id = $1")
//   params     = nilai untuk $1, $2, dst (misalnya [7])
// Dipisah begini supaya jumlah syaratnya bisa berubah, tetapi query tetap aman
// dari SQL injection karena semua nilai tetap lewat placeholder.
// GET /api/bookings?status=...
export async function getBookings(req, res) {
  // Dua array kosong: nanti diisi sesuai peran dan filter yang dikirim.
  const conditions = [];
  const params = [];

  // ---------------------------------------------------------------------------
  // FILTER MENURUT PERAN
  // ---------------------------------------------------------------------------
  // req.user.role diisi middleware auth.js setelah token diperiksa.
  if (req.user.role === "buyer") {
    // params.push(nilai) = tambahkan nilai ke akhir array.
    // params.length = jumlah isi array SEKARANG. Setelah push pertama, nilainya 1,
    // jadi baris di bawah menghasilkan teks "$1".
    // Kenapa dihitung begini? Supaya nomor $ selalu cocok dengan urutan params,
    // berapa pun jumlah syaratnya nanti.
    params.push(req.user.id);
    conditions.push(`b.buyer_id = $${params.length}`); // buyer hanya pesanannya sendiri
  } else if (req.user.role === "seller") {
    params.push(req.user.id);
    conditions.push(`l.seller_id = $${params.length}`); // seller hanya listing miliknya
  }
  // Kalau admin: tidak ada syarat tambahan, jadi semua pesanan ikut terambil.

  // ---------------------------------------------------------------------------
  // FILTER STATUS (OPSIONAL)
  // ---------------------------------------------------------------------------
  // req.query = data yang dikirim setelah tanda "?" di URL.
  // Contoh: /api/bookings?status=completed -> req.query.status = "completed"
  if (req.query.status) {
    params.push(req.query.status);
    conditions.push(`b.status = $${params.length}`);
  }

  // ---------------------------------------------------------------------------
  // RAKIT QUERY FINAL
  // ---------------------------------------------------------------------------
  // Kalau ada syarat, gabungkan dengan " AND " lalu beri awalan WHERE.
  // Kalau tidak ada syarat sama sekali, where = "" (teks kosong).
  // conditions.join(" AND ") = gabungkan isi array menjadi satu teks.
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  // ORDER BY b.created_at DESC = urutkan dari yang terbaru ke terlama
  // (DESC = descending = menurun).
  const result = await pool.query(`${BOOKING_SELECT} ${where} ORDER BY b.created_at DESC`, params);
  // .map(...) = jalankan formatBooking untuk SETIAP baris, kumpulkan hasilnya
  // jadi array baru. Jadi daftar gambar di dalamnya sudah berupa URL lengkap.
  sendSuccess(
    res,
    result.rows.map((row) => formatBooking(req, row)),
  );
}

// =============================================================================
// getBookingById — DETAIL SATU PESANAN
// -----------------------------------------------------------------------------
// req.params.id = bagian ":id" dari alamat URL.
// Contoh: GET /api/bookings/12 -> req.params.id = "12"
// findBooking sudah memeriksa apakah peminta berhak melihat pesanan ini.
// GET /api/bookings/:id
export async function getBookingById(req, res) {
  // Ditulis satu baris karena seluruh pekerjaannya sudah ada di findBooking
  // dan formatBooking. "await" di dalam kurung = tunggu hasilnya dulu,
  // baru dikirim ke sendSuccess.
  sendSuccess(res, formatBooking(req, await findBooking(req, req.params.id)));
}

// =============================================================================
// uploadPayment — BUYER MENGUNGGAH BUKTI TRANSFER
// -----------------------------------------------------------------------------
// Rute ini memakai middleware uploadImage, yang menyimpan gambar lalu mengisi
// req.file. Teks form (nama pengirim dan bank) tetap ada di req.body.
// PATCH /api/bookings/:id/payment  (buyer, form-data: image, sender_name, sender_bank)
export async function uploadPayment(req, res) {
  // Kalau req.file kosong, berarti klien tidak mengirim gambar sama sekali.
  // 400 = Bad Request (permintaan tidak lengkap/salah).
  if (!req.file) throw new ApiError(400, "Foto bukti transfer wajib diupload");
  // findBooking = ambil pesanan + pastikan buyer ini memang berhak atas pesanan itu.
  const booking = await findBooking(req, req.params.id);
  // Bukti hanya boleh diunggah saat status masih "pending_payment".
  // Kalau sudah "waiting_verification", berarti sudah pernah upload, jadi
  // tidak perlu upload lagi. "!==" = tidak sama persis.
  if (booking.status !== "pending_payment") {
    throw new ApiError(409, "Bukti transfer hanya bisa diupload saat status Menunggu Pembayaran");
  }

  // CARA BACA QUERY:
  //   UPDATE bookings SET kolom = nilai  = ubah nilai kolom pada tabel bookings.
  //   proof_path = $1                    = simpan lokasi file bukti.
  //   status = 'waiting_verification'    = status langsung berpindah, buyer tidak
  //                                        perlu menekan tombol tambahan.
  //   status_note = NULL                 = HAPUS catatan penolakan lama. Penting:
  //                                        kalau buyer mengunggah ulang setelah
  //                                        ditolak, alasan penolakan yang lama
  //                                        sudah tidak berlaku dan bisa
  //                                        membingungkan.
  //   WHERE id = $4                      = hanya pesanan yang dimaksud.
  await pool.query(
    `UPDATE bookings SET proof_path = $1, sender_name = $2, sender_bank = $3,
       status = 'waiting_verification', status_note = NULL
     WHERE id = $4`,
    // savedPath("payments", req.file) = susun path simpan, misalnya "payments/abc.jpg".
    [savedPath("payments", req.file), req.body.sender_name, req.body.sender_bank, booking.id],
  );
  // Hapus file bukti yang LAMA (kalau sebelumnya ditolak lalu diunggah ulang),
  // supaya folder uploads tidak menumpuk file yang sudah tidak dipakai.
  deleteFile(booking.proof_path); // bukti lama (jika sebelumnya ditolak)

  // Ambil data terbaru setelah diubah, lalu kirim ke klien supaya aplikasi
  // langsung menampilkan status baru tanpa perlu meminta ulang.
  const updated = await findBooking(req, booking.id);
  sendSuccess(
    res,
    formatBooking(req, updated),
    "Bukti transfer terkirim, menunggu verifikasi seller",
  );
}

// =============================================================================
// verifyPayment — SELLER MEMERIKSA BUKTI TRANSFER
// -----------------------------------------------------------------------------
// Seller hanya punya dua pilihan: setujui (approve: true) atau tolak (false).
// Kalau menolak, alasannya wajib diisi (sudah diperiksa verifyPaymentSchema).
// PATCH /api/bookings/:id/verify  (seller)  body: { approve: true/false, note }
export async function verifyPayment(req, res) {
  // Ambil pesanan sekaligus cek hak akses: hanya seller pemilik listing yang boleh.
  const booking = await findBooking(req, req.params.id);
  // Hanya pesanan yang sedang menunggu verifikasi yang bisa diverifikasi.
  // Ini mencegah seller menekan "setujui" dua kali atau pada pesanan yang salah.
  if (booking.status !== "waiting_verification") {
    throw new ApiError(409, "Pesanan ini tidak sedang menunggu verifikasi");
  }

  // Ambil dua nilai dari body yang sudah divalidasi.
  const { approve, note } = req.body;
  // CARA BACA QUERY:
  //   UPDATE bookings SET status = $1, status_note = $2 WHERE id = $3
  //   = ubah status dan catatan pesanan ini.
  //
  // Nilai $1 ditentukan ternary di bawah:
  //   approve bernilai true  -> "confirmed"        (pembayaran sah)
  //   approve bernilai false -> "pending_payment"  (kembali ke awal, buyer upload ulang)
  // Nilai $2: kalau disetujui, catatan dikosongkan (null); kalau ditolak, simpan alasannya.
  await pool.query("UPDATE bookings SET status = $1, status_note = $2 WHERE id = $3", [
    approve ? "confirmed" : "pending_payment",
    approve ? null : note,
    booking.id,
  ]);

  const updated = await findBooking(req, booking.id);
  // Pesan jawaban menyesuaikan keputusan seller.
  const message = approve
    ? "Pembayaran disetujui"
    : "Bukti transfer ditolak, buyer diminta upload ulang";
  sendSuccess(res, formatBooking(req, updated), message);
}

// =============================================================================
// completeBooking — SELLER MENANDAI LAYANAN SELESAI
// -----------------------------------------------------------------------------
// Dipanggil setelah trip benar-benar sudah dijalani.
// PATCH /api/bookings/:id/complete  (seller)
export async function completeBooking(req, res) {
  const booking = await findBooking(req, req.params.id);
  // Hanya pesanan yang pembayarannya sudah disetujui yang bisa diselesaikan.
  // Tanpa aturan ini, seller bisa menandai "selesai" pesanan yang belum dibayar,
  // lalu buyer bisa memberi ulasan untuk transaksi yang tidak pernah terjadi.
  if (booking.status !== "confirmed") {
    throw new ApiError(409, "Hanya pesanan yang sudah dikonfirmasi yang bisa diselesaikan");
  }

  // Ubah status menjadi "completed". Tidak ada parameternya karena nilainya
  // sudah pasti (teks tetap), jadi aman ditulis langsung di dalam query.
  await pool.query("UPDATE bookings SET status = 'completed' WHERE id = $1", [booking.id]);
  sendSuccess(
    res,
    formatBooking(req, await findBooking(req, booking.id)),
    "Pesanan ditandai selesai",
  );
}

// =============================================================================
// cancelBooking — BUYER ATAU SELLER MEMBATALKAN PESANAN
// -----------------------------------------------------------------------------
// Aturan siapa boleh membatalkan pada status apa berbeda:
//   buyer  : hanya sebelum pembayaran disetujui
//   seller : sampai pesanan dikonfirmasi
// Alasannya: setelah "confirmed", buyer sudah menyerahkan uang; pembatalan
// sebaiknya lewat seller agar ada catatan alasannya.
// PATCH /api/bookings/:id/cancel  (buyer / seller)  body: { reason }
export async function cancelBooking(req, res) {
  // Cek hak akses dan ambil data pesanan.
  const booking = await findBooking(req, req.params.id);

  // Ternary bertingkat: tentukan daftar status yang boleh dibatalkan.
  // Hasilnya berupa array (daftar) berisi nama-nama status.
  const allowedStatus =
    req.user.role === "buyer"
      ? ["pending_payment", "waiting_verification"] // buyer: sebelum dibayar
      : ["pending_payment", "waiting_verification", "confirmed"]; // seller: sampai dikonfirmasi
  // .includes(x) = periksa apakah x ada di dalam array.
  // "!" = bukan. Jadi: kalau status pesanan TIDAK ada di daftar, tolak.
  if (!allowedStatus.includes(booking.status)) {
    throw new ApiError(409, "Pesanan dengan status ini tidak bisa dibatalkan");
  }
  // Seller WAJIB memberi alasan pembatalan, karena pembatalan oleh penjual
  // merugikan buyer (misalnya buyer sudah menyiapkan perjalanan).
  // "!req.body.reason" = alasannya kosong.
  // Argumen ketiga ApiError = daftar error per field, supaya aplikasi bisa
  // menyorot kolom "reason" di layar.
  if (req.user.role === "seller" && !req.body.reason) {
    throw new ApiError(400, "Alasan pembatalan wajib diisi", [
      { field: "reason", message: "Alasan pembatalan wajib diisi" },
    ]);
  }

  // CARA BACA QUERY:
  //   UPDATE bookings SET status = 'cancelled', status_note = $1 WHERE id = $2
  //   = ubah status menjadi batal dan simpan alasannya.
  //
  // Penting: pesanan yang dibatalkan TIDAK dihitung lagi dalam sisa kuota,
  // karena semua perhitungan kuota memakai syarat "status <> 'cancelled'".
  // Jadi kursinya otomatis kembali tersedia.
  await pool.query("UPDATE bookings SET status = 'cancelled', status_note = $1 WHERE id = $2", [
    req.body.reason,
    booking.id,
  ]);
  sendSuccess(res, formatBooking(req, await findBooking(req, booking.id)), "Pesanan dibatalkan");
}

// =============================================================================
// createReview — BUYER MEMBERI ULASAN
// -----------------------------------------------------------------------------
// Ulasan hanya boleh diberikan untuk pesanan yang SUDAH SELESAI, dan hanya
// SEKALI per pesanan. Dua aturan ini yang membuat rating di katalog bisa
// dipercaya: tidak ada ulasan dari orang yang belum pernah membeli.
// POST /api/bookings/:id/review  (buyer)  body: { rating, comment }
export async function createReview(req, res) {
  // Cek hak akses dan ambil data pesanan.
  const booking = await findBooking(req, req.params.id);
  // Hanya pesanan berstatus "completed" yang bisa diulas.
  if (booking.status !== "completed") {
    throw new ApiError(409, "Ulasan hanya bisa diberikan setelah pesanan selesai");
  }
  // review_rating berasal dari LEFT JOIN reviews di BOOKING_SELECT.
  // Kalau kolom itu sudah berisi angka, berarti pesanan ini sudah pernah diulas.
  // Sebagai pengaman kedua, kolom booking_id di tabel reviews bersifat UNIQUE,
  // jadi database sendiri akan menolak ulasan ganda.
  if (booking.review_rating) throw new ApiError(409, "Anda sudah memberi ulasan untuk pesanan ini");

  // CARA BACA QUERY:
  //   INSERT INTO reviews (booking_id, rating, comment)  = tambah baris ulasan baru.
  //   VALUES ($1, $2, $3)                               = isi ketiga kolom itu.
  //   RETURNING *                                       = kembalikan SEMUA kolom baris
  //                                                       yang baru dibuat ("*" = semua).
  const result = await pool.query(
    "INSERT INTO reviews (booking_id, rating, comment) VALUES ($1, $2, $3) RETURNING *",
    [booking.id, req.body.rating, req.body.comment],
  );
  // 201 = Created. Kita kirim baris ulasan yang baru dibuat.
  sendSuccess(res, result.rows[0], "Terima kasih atas ulasan Anda", 201);
}
