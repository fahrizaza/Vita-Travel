// =============================================================================
// controllers/listing.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller untuk LISTING, yaitu produk jasa yang dijual seller: paket trip
//   dan jasa pemandu lokal (guide). Ada dua kelompok fungsi:
//   1. PUBLIK : melihat daftar listing (dengan pencarian, filter, urutan) dan
//      detail satu listing. Boleh dibuka siapa saja tanpa login.
//   2. SELLER : melihat listing miliknya, menambah, mengubah, dan menghapus.
//
// DIPAKAI OLEH SIAPA?
//   - routes/listing.routes.js : rute publik (getListings, getListingById).
//   - routes/seller.routes.js  : rute seller (getMyListings, createListing,
//                                updateListing, deleteListing).
//
// ALURNYA GARIS BESAR
//   Publik : Flutter memanggil GET /api/listings?search=bali -> kita rakit query
//            SQL dengan filter yang dikirim -> jalankan -> kirim daftar listing
//            (path gambar diubah jadi URL lengkap).
//   Seller : middleware memeriksa login, peran seller, dan status disetujui;
//            multer menyimpan gambar; validate() memeriksa isi form; baru
//            controller menyimpan ke database.
//
// ISTILAH PENTING
//   - LISTING : satu produk yang dipasang seller di katalog. Bisa paket trip
//     (tanggal berangkat tetap) atau jasa pemandu (tanggal dipilih buyer).
//   - Filter : syarat penyaring, misalnya hanya harga di bawah 5 juta.
// =============================================================================

// "import" artinya meminjam kode dari file lain supaya bisa dipakai di file ini.
// pool = kolam koneksi ke database (isi utama db.js), dipakai menjalankan query SQL.
import pool from "../db.js";
// Kurung kurawal { } = mengambil nilai bernama (named export).
// deleteFile = hapus file gambar dari folder uploads.
// savedPath = susun path file untuk disimpan di database (lihat middleware/upload.js).
import { deleteFile, savedPath } from "../middleware/upload.js";
// LISTING_SELECT = query dasar listing berbentuk teks SQL.
// formatListing = fungsi yang mengubah path gambar menjadi URL lengkap.
// Keduanya ada di utils/listingQuery.js supaya tidak ditulis ulang di banyak tempat.
import { LISTING_SELECT, formatListing } from "../utils/listingQuery.js";
// ApiError = error buatan kita yang membawa kode status HTTP.
// sendSuccess = jawab sukses dengan format JSON seragam.
// today = tanggal hari ini berformat "YYYY-MM-DD".
import { ApiError, sendSuccess, today } from "../utils/response.js";

// "const" = variabel yang nilainya tidak boleh diganti.
// FOLDER = nama sub-folder di uploads/ tempat foto listing disimpan.
// Jadi gambarnya tersimpan di backend/uploads/listings/, terpisah dari bukti
// transfer (uploads/payments/) supaya mudah dicari saat membersihkan berkas.
const FOLDER = "listings";

// =============================================================================
// SORT_OPTIONS — DAFTAR PILIHAN PENGURUTAN
// -----------------------------------------------------------------------------
// Ini objek berisi pasangan "kunci: nilai".
//   kunci = nilai yang dikirim klien lewat ?sort=...
//   nilai = potongan SQL untuk ORDER BY
//
// KENAPA TIDAK LANGSUNG MEMAKAI TEKS DARI KLIEN?
//   Karena itu celah SQL injection. Kalau klien bisa mengirim "ORDER BY ..." apa
//   pun, ia bisa menyisipkan perintah berbahaya. Dengan daftar tetap ini, klien
//   hanya boleh memilih dari empat pilihan; teks yang masuk ke SQL selalu berasal
//   dari kode kita sendiri, bukan dari luar.
//
// ASC  = menaik (kecil ke besar), dipakai untuk harga termurah.
// DESC = menurun (besar ke kecil), dipakai untuk harga termahal dan terbaru.
const SORT_OPTIONS = {
  newest: "l.created_at DESC", // paling baru dipasang tampil lebih dulu
  price_low: "l.price ASC", // harga termurah lebih dulu
  price_high: "l.price DESC", // harga termahal lebih dulu
  // rating = rata-rata bintang. Kalau nilainya sama, yang jumlah ulasannya lebih
  // banyak ditaruh lebih dulu — karena rating 5 dari 1 ulasan tidak sekuat
  // rating 5 dari 50 ulasan.
  rating: "rating DESC, review_count DESC",
};

// =============================================================================
// findListing — AMBIL SATU LISTING LENGKAP
// -----------------------------------------------------------------------------
// Dipakai berulang setelah menambah/mengubah listing untuk mengirim balik data
// terbaru ke aplikasi.
//
// "async" = fungsi ini menunggu database, jadi di dalamnya boleh memakai "await".
// Parameter: req (untuk tahu alamat server), id (listing yang dicari).
async function findListing(req, id) {
  // "await" = tunggu database menjawab dulu, baru lanjut.
  // LISTING_SELECT ditempel dengan WHERE l.id = $1, artinya hanya listing dengan
  // id tersebut.
  // "$1" = lubang kosong (placeholder) yang diisi nilai dari array [id].
  // Kenapa lewat placeholder? Supaya aman dari SQL injection.
  const result = await pool.query(`${LISTING_SELECT} WHERE l.id = $1`, [id]);
  // rowCount = jumlah baris hasil query. 0 berarti listing tidak ada.
  // "throw" = lempar error dan hentikan fungsi; errorHandler yang menjawab klien.
  // 404 = Not Found (tidak ditemukan).
  if (result.rowCount === 0) throw new ApiError(404, "Listing tidak ditemukan");
  // rows[0] = baris pertama hasil. formatListing mengubah path gambar menjadi
  // URL lengkap, lalu hasilnya dikembalikan ke pemanggil.
  return formatListing(req, result.rows[0]);
}

// =============================================================================
// BAGIAN PUBLIK — BISA DIBUKA TANPA LOGIN
// =============================================================================

// =============================================================================
// getListings — DAFTAR LISTING DENGAN PENCARIAN, FILTER, DAN URUTAN
// -----------------------------------------------------------------------------
// Contoh alamat yang bisa dibuka:
//   GET /api/listings?search=bali&type=trip&max_price=5000000&sort=price_low
//
// Semua bagian setelah "?" bersifat OPSIONAL. Kalau klien tidak mengirim apa pun,
// yang tampil adalah semua listing yang sah, urut dari yang terbaru.
// =============================================================================
export async function getListings(req, res) {
  // req.query = data setelah tanda "?" di URL.
  // Contoh: ?type=trip&sort=rating -> req.query = { type: "trip", sort: "rating" }
  // Destructuring { ... } = ambil semua properti itu sekaligus ke variabel
  // dengan nama yang sama.
  // Kalau tidak dikirim, nilainya undefined (kosong), dan itu wajar di sini.
  const { search, type, category_id, destination_id, min_price, max_price, sort } = req.query;

  // ---------------------------------------------------------------------------
  // SYARAT YANG SELALU DIPASANG
  // ---------------------------------------------------------------------------
  // Ini bukan filter pilihan, tapi aturan wajib. Tanpa keempat syarat ini,
  // katalog bisa menampilkan listing yang tidak seharusnya dilihat pembeli.
  const conditions = [
    // 1. Hanya listing berstatus aktif. Listing nonaktif atau yang ditangguhkan
    //    admin tidak boleh muncul di katalog publik.
    "l.status = 'active'",
    // 2. Seller-nya harus sudah diverifikasi admin. Ini menjaga agar orang yang
    //    belum dicek identitasnya tidak bisa menjual.
    "sp.verification_status = 'approved'",
    // 3. Akun seller masih aktif (tidak dinonaktifkan admin).
    "su.is_active = TRUE",
    // 4. Paket trip yang tanggal berangkatnya sudah lewat tidak ditampilkan.
    //    Untuk guide, syarat bagian kiri otomatis benar (karena type = 'guide'),
    //    jadi guide selalu lolos — guide memang tidak punya tanggal berangkat.
    //    "OR" di dalam kurung itu sebabnya kurungnya penting: tanpa kurung,
    //    syaratnya akan bercampur salah dengan syarat lain saat digabung AND.
    "(l.type = 'guide' OR l.start_date >= CURRENT_DATE)",
  ];
  // params = daftar nilai yang akan mengisi $1, $2, dst. Diisi bertahap.
  // Keempat syarat di atas belum butuh nilai, jadi params masih kosong.
  const params = [];

  // ---------------------------------------------------------------------------
  // addFilter — FUNGSI KECIL UNTUK MENAMBAH SATU FILTER
  // ---------------------------------------------------------------------------
  // Kenapa perlu fungsi terpisah? Karena polanya berulang: tambahkan nilai,
  // lalu tempel syaratnya. Kalau ditulis manual enam kali, mudah ada yang lupa.
  //
  // CARA KERJANYA:
  //   Syarat ditulis dengan tanda "?" sebagai penanda, misalnya "l.type = ?".
  //   Lalu setiap "?" diganti nomor urut menjadi "$1", "$2", dan seterusnya.
  //   Penggantinya harus cocok dengan urutan params, kalau tidak nilainya tertukar.
  function addFilter(sql, value) {
    // Tambahkan nilai ke akhir daftar params.
    // params.length = jumlah isi array SEKARANG. Setelah push pertama, nilainya 1.
    params.push(value);
    // "$${params.length}" menghasilkan teks seperti "$1".
    //   "$" pertama = karakter biasa, ditulis apa adanya.
    //   "${params.length}" = disisipkan nilai jumlah parameter saat ini.
    // replaceAll("?", ...) = ganti SEMUA tanda "?" di teks syarat.
    conditions.push(sql.replaceAll("?", `$${params.length}`));
  }

  // ---------------------------------------------------------------------------
  // FILTER PILIHAN — HANYA DIPASANG KALAU KLIEN MENGIRIMNYA
  // ---------------------------------------------------------------------------
  // Setiap baris dibaca: "kalau klien mengirim nilai ini, pasang syaratnya".

  // PENCARIAN KATA KUNCI.
  // ILIKE = pencarian teks TANPA membedakan huruf besar/kecil. "Bali" akan
  // menemukan "bali" dan "BALI". (Kalau memakai LIKE, huruf besar-kecil
  // dibedakan sehingga pencarian sering gagal padahal datanya ada.)
  // Tanda "%" di kiri-kanan kata berarti "boleh ada teks apa saja sebelum dan
  // sesudahnya" — jadi pencarian "bali" menemukan "Paket Trip Bali 7 Hari".
  // Dicari di DUA tempat: judul listing ATAU nama destinasi.
  // Kalau addFilter dipanggil dengan dua tanda "?", keduanya diisi nilai yang SAMA.
  if (search) addFilter("(l.title ILIKE ? OR d.name ILIKE ?)", `%${search}%`);

  // Filter jenis: "trip" (paket perjalanan) atau "guide" (jasa pemandu).
  if (type) addFilter("l.type = ?", type);

  // Filter kategori, misalnya hanya "Retreat & Wellness".
  if (category_id) addFilter("l.category_id = ?", category_id);

  // Filter destinasi, misalnya hanya listing di Bali.
  if (destination_id) addFilter("l.destination_id = ?", destination_id);

  // Filter harga minimum. ">=" = lebih besar atau sama dengan.
  if (min_price) addFilter("l.price >= ?", min_price);

  // Filter harga maksimum. "<=" = lebih kecil atau sama dengan.
  if (max_price) addFilter("l.price <= ?", max_price);

  // ---------------------------------------------------------------------------
  // URUTAN
  // ---------------------------------------------------------------------------
  // Ambil potongan SQL dari SORT_OPTIONS berdasarkan ?sort=...
  // Kalau ?sort tidak dikirim, atau isinya tidak dikenal, pakai "newest".
  // "||" = atau. SORT_OPTIONS[sort] bernilai undefined kalau kuncinya tidak ada,
  // dan undefined dianggap salah, sehingga bagian kanan yang dipakai.
  const orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

  // ---------------------------------------------------------------------------
  // RAKIT DAN JALANKAN QUERY
  // ---------------------------------------------------------------------------
  // Cara baca query yang dirakit:
  //   ${LISTING_SELECT}                  = query dasar (SELECT ... FROM ... JOIN ...).
  //   WHERE ${conditions.join(" AND ")}  = gabungkan SEMUA syarat dengan AND,
  //                                        artinya semuanya harus terpenuhi.
  //   ORDER BY ${orderBy}                = urutan yang dipilih di atas.
  //   LIMIT 100                          = ambil paling banyak 100 baris, supaya
  //                                        jawaban tidak terlalu besar dan cepat.
  // params dikirim sebagai argumen kedua untuk mengisi $1, $2, dst.
  const result = await pool.query(
    `${LISTING_SELECT} WHERE ${conditions.join(" AND ")} ORDER BY ${orderBy} LIMIT 100`,
    params,
  );
  // Kirim jawaban sukses.
  // .map(...) = jalankan formatListing untuk SETIAP baris, kumpulkan hasilnya
  // jadi array baru. Jadi semua gambar di dalamnya sudah berupa URL lengkap.
  sendSuccess(
    res,
    result.rows.map((row) => formatListing(req, row)),
  );
}

// =============================================================================
// getListingById — DETAIL SATU LISTING + ULASAN TERBARU
// -----------------------------------------------------------------------------
// req.params.id = bagian ":id" dari alamat URL.
// Contoh: GET /api/listings/12 -> req.params.id = "12"
// =============================================================================
export async function getListingById(req, res) {
  // Ambil data listing. Kalau tidak ada, findListing sudah melempar error 404,
  // jadi di sini kita tidak perlu memeriksa lagi.
  const listing = await findListing(req, req.params.id);

  // ---------------------------------------------------------------------------
  // AMBIL ULASAN UNTUK LISTING INI
  // ---------------------------------------------------------------------------
  // Cara baca query:
  //   SELECT rv.id, rv.rating, ...      = ambil kolom-kolom ulasan.
  //   u.name AS buyer_name              = ambil nama pembeli, beri nama baru
  //                                       buyer_name supaya jelas asalnya.
  //   FROM reviews rv                   = tabel utamanya reviews (alias rv).
  //   JOIN bookings b ON b.id = rv.booking_id
  //                                     = gabungkan dengan tabel pesanan.
  //                                       Ulasan TIDAK langsung menunjuk listing;
  //                                       ia menunjuk pesanan, dan pesanan itu
  //                                       yang menunjuk listing. Karena itu perlu
  //                                       dua langkah join.
  //   JOIN users u ON u.id = b.buyer_id  = ambil nama orang yang memesan.
  //   WHERE b.listing_id = $1           = hanya ulasan untuk listing ini.
  //   ORDER BY rv.created_at DESC       = yang paling baru di atas.
  //   LIMIT 20                          = maksimal 20 ulasan supaya ringan.
  const reviews = await pool.query(
    `SELECT rv.id, rv.rating, rv.comment, rv.created_at, u.name AS buyer_name
     FROM reviews rv
     JOIN bookings b ON b.id = rv.booking_id
     JOIN users u ON u.id = b.buyer_id
     WHERE b.listing_id = $1
     ORDER BY rv.created_at DESC
     LIMIT 20`,
    [req.params.id],
  );
  // Gabungkan data listing dengan daftar ulasan jadi SATU objek.
  // "..." (spread) = salin semua isi objek listing, lalu tambahkan properti
  // "reviews" di belakangnya. Hasilnya aplikasi cukup memanggil satu endpoint
  // untuk mendapat detail sekaligus ulasannya.
  sendSuccess(res, { ...listing, reviews: reviews.rows });
}

// =============================================================================
// BAGIAN SELLER — HANYA UNTUK PENJUAL
// =============================================================================

// =============================================================================
// findOwnListing — AMBIL LISTING MILIK SELLER YANG SEDANG LOGIN
// -----------------------------------------------------------------------------
// KENAPA PERLU DIPERIKSA?
//   Tanpa pemeriksaan ini, seller A bisa mengubah atau menghapus listing seller B
//   hanya dengan menebak angka id di URL. Ini kesalahan keamanan yang sering
//   terjadi (namanya IDOR: Insecure Direct Object Reference).
//
// Perhatikan: fungsi ini mengembalikan data MENTAH (SELECT *), bukan yang sudah
// diformat, karena pemanggilnya butuh kolom seperti "image_path" untuk dihapus.
async function findOwnListing(listingId, sellerId) {
  // SELECT * = ambil SEMUA kolom. Alasan memakai semua kolom: pemanggil butuh
  // image_path (untuk dihapus), status (untuk cek suspended), dan seller_id.
  const result = await pool.query("SELECT * FROM listings WHERE id = $1", [listingId]);
  const listing = result.rows[0];
  // Listing tidak ada -> 404 Not Found.
  if (!listing) throw new ApiError(404, "Listing tidak ditemukan");
  // seller_id di database berbeda dengan id seller yang sedang login -> 403.
  // "!==" = tidak sama persis. Ini pemeriksaan KEPEMILIKAN, bukan sekadar login:
  // sudah login saja belum cukup, harus pemilik yang sah.
  if (listing.seller_id !== sellerId) throw new ApiError(403, "Ini bukan listing milik Anda");
  return listing;
}

// =============================================================================
// typeSpecificFields — KOSONGKAN KOLOM YANG TIDAK RELEVAN
// -----------------------------------------------------------------------------
// MASALAH YANG DIPECAHKAN:
//   Tabel listings menampung DUA jenis produk dengan kolom berbeda:
//     trip  -> memakai start_date dan duration_days
//     guide -> memakai languages
//   Kalau kolom yang tidak relevan dibiarkan terisi, datanya jadi membingungkan:
//   misalnya guide yang punya "tanggal berangkat" padahal pemandu tidak berangkat.
//
// SOLUSINYA: kolom yang tidak dipakai diisi null (kosong), bukan dibiarkan.
function typeSpecificFields(body) {
  // isTrip = true kalau jenisnya trip. "===" = sama persis.
  const isTrip = body.type === "trip";
  // Ternary "kondisi ? nilai_benar : nilai_salah" = if-else singkat satu baris.
  return {
    // Trip: pakai isian dari form. Guide: kosongkan (null).
    start_date: isTrip ? body.start_date : null,
    duration_days: isTrip ? body.duration_days : null,
    // Kebalikannya: guide pakai bahasa, trip dikosongkan.
    languages: isTrip ? null : body.languages,
  };
}

// =============================================================================
// getMyListings — SELLER MELIHAT SEMUA LISTING MILIKNYA
// -----------------------------------------------------------------------------
// Berbeda dengan katalog publik, di sini listing NONAKTIF ikut tampil, karena
// seller perlu melihat dan mengaktifkan kembali listingnya sendiri.
// GET /api/seller/listings
export async function getMyListings(req, res) {
  // WHERE l.seller_id = $1 = hanya listing milik seller yang sedang login.
  // req.user.id diisi middleware auth.js setelah token diperiksa, jadi seller
  // tidak bisa melihat listing orang lain — nilainya tidak diambil dari URL.
  // ORDER BY l.created_at DESC = yang paling baru di atas.
  const result = await pool.query(
    `${LISTING_SELECT} WHERE l.seller_id = $1 ORDER BY l.created_at DESC`,
    [req.user.id],
  );
  sendSuccess(
    res,
    result.rows.map((row) => formatListing(req, row)),
  );
}

// =============================================================================
// createListing — SELLER MENAMBAH LISTING BARU
// -----------------------------------------------------------------------------
// Rute ini memakai dua middleware sebelum sampai ke sini:
//   uploadImage        = menyimpan gambar, mengisi req.file
//   validate(listingSchema) = memeriksa isi form
// Jadi di dalam fungsi ini, isinya sudah dipercaya bersih.
// POST /api/seller/listings  (form-data + gambar)
export async function createListing(req, res) {
  // Foto WAJIB ada. Kalau req.file kosong, berarti tidak ada gambar terkirim.
  // 400 = Bad Request (permintaan tidak lengkap).
  if (!req.file) throw new ApiError(400, "Foto listing wajib diupload");
  // req.body = isi form yang sudah divalidasi dan dibersihkan.
  const body = req.body;
  // Ambil kolom khusus jenis listing (kolom yang tidak relevan sudah jadi null).
  const extra = typeSpecificFields(body);
  // Trip tidak boleh punya tanggal berangkat di masa lalu.
  // Dua tanggal berbentuk "YYYY-MM-DD" bisa dibandingkan langsung sebagai teks,
  // karena urutannya dari tahun ke hari — sama seperti urutan tanggal sebenarnya.
  if (body.type === "trip" && extra.start_date < today()) {
    throw new ApiError(400, "Tanggal berangkat tidak boleh di masa lalu");
  }

  // ---------------------------------------------------------------------------
  // SIMPAN KE DATABASE
  // ---------------------------------------------------------------------------
  // Cara baca query:
  //   INSERT INTO listings (kolom...)  = tambah satu baris baru.
  //   VALUES ($1, ..., $14)            = nilainya diambil BERURUTAN dari array
  //                                      di bawah. Urutannya harus sama persis
  //                                      dengan urutan kolom di atas, kalau
  //                                      tertukar maka datanya masuk ke kolom salah.
  //   RETURNING id                     = langsung kembalikan id baris yang baru
  //                                      dibuat, jadi tidak perlu query ulang.
  const result = await pool.query(
    `INSERT INTO listings (seller_id, category_id, destination_id, type, title, description, price,
       quota, start_date, duration_days, languages, includes, image_path, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     RETURNING id`,
    // Array nilai untuk $1 sampai $14:
    //   $1  req.user.id   = pemilik listing (seller yang sedang login)
    //   $2  category_id   = kategori pilihan seller
    //   $3  destination_id= destinasi pilihan seller
    //   $4  type          = "trip" atau "guide"
    //   $5  title         = judul listing
    //   $6  description   = penjelasan lengkap
    //   $7  price         = harga (per orang untuk trip, per hari untuk guide)
    //   $8  quota         = jumlah kursi (trip) atau ukuran grup (guide)
    //   $9  start_date    = tanggal berangkat (trip) / null (guide)
    //   $10 duration_days = lama perjalanan (trip) / null (guide)
    //   $11 languages     = bahasa pemandu (guide) / null (trip)
    //   $12 includes      = fasilitas yang termasuk
    //   $13 image_path    = lokasi file gambar
    //   $14 status        = aktif atau nonaktif
    [
      req.user.id,
      body.category_id,
      body.destination_id,
      body.type,
      body.title,
      body.description,
      body.price,
      body.quota,
      extra.start_date,
      extra.duration_days,
      extra.languages,
      body.includes,
      // Simpan PATH gambar (misalnya "listings/123.jpg") di database, BUKAN
      // file gambarnya. File aslinya ada di folder uploads/.
      // Karena itu kalau nanti pindah server, cukup salin foldernya.
      savedPath(FOLDER, req.file),
      // Kalau seller tidak memilih status, pakai "active". "||" = atau.
      body.status || "active",
    ],
  );
  // Ambil data lengkap listing yang baru dibuat, lalu kirim.
  // 201 = Created (data baru berhasil dibuat) — beda dengan 200 yang berarti
  // "berhasil membaca data".
  const listing = await findListing(req, result.rows[0].id);
  sendSuccess(res, listing, "Listing berhasil ditambahkan", 201);
}

// =============================================================================
// updateListing — SELLER MENGUBAH LISTING MILIKNYA
// -----------------------------------------------------------------------------
// Gambar boleh TIDAK dikirim. Kalau tidak dikirim, gambar lama tetap dipakai,
// supaya seller tidak wajib mengunggah ulang foto hanya untuk mengubah harga.
// PUT /api/seller/listings/:id  (form-data, gambar opsional)
export async function updateListing(req, res) {
  // Pastikan listing ini milik seller yang login.
  // "old" = data SEBELUM diubah. Kita butuh ini untuk dua hal:
  //   1. membandingkan apakah tanggal berangkat berubah
  //   2. mengambil path gambar lama kalau gambar tidak diganti
  const old = await findOwnListing(req.params.id, req.user.id);
  const body = req.body;
  const extra = typeSpecificFields(body);

  // Tanggal berangkat hanya diperiksa kalau BERUBAH.
  // "!==" = tidak sama persis.
  // ALASAN: trip yang tanggalnya sudah lewat tetap harus bisa diedit (misalnya
  // untuk mengubah harga atau menonaktifkannya). Kalau tanggal lama ikut
  // diperiksa, seller tidak akan pernah bisa menyimpan perubahan apa pun.
  if (body.type === "trip" && extra.start_date !== old.start_date && extra.start_date < today()) {
    throw new ApiError(400, "Tanggal berangkat tidak boleh di masa lalu");
  }

  // ---------------------------------------------------------------------------
  // KUOTA TIDAK BOLEH DIKURANGI DI BAWAH PESERTA YANG SUDAH MEMESAN
  // ---------------------------------------------------------------------------
  // Bayangkan kuota 10 dan sudah ada 8 peserta. Kalau seller mengubah kuota jadi
  // 5, maka 3 orang yang sudah membayar kehilangan kursinya. Itu tidak boleh.
  if (body.type === "trip") {
    // Hitung peserta yang sudah memesan. Cara baca query:
    //   SUM(participants)   = jumlahkan semua peserta.
    //   COALESCE(..., 0)    = kalau belum ada pesanan (hasilnya NULL), pakai 0.
    //   status <> 'cancelled' = pesanan yang dibatalkan tidak dihitung, karena
    //                         kursinya sudah kembali tersedia.
    const booked = await pool.query(
      `SELECT COALESCE(SUM(participants), 0) AS total FROM bookings
       WHERE listing_id = $1 AND status <> 'cancelled'`,
      [old.id],
    );
    // Kuota baru lebih kecil dari yang sudah terisi -> tolak.
    // 409 = Conflict (bertentangan dengan data yang sudah ada).
    if (body.quota < booked.rows[0].total) {
      throw new ApiError(
        409,
        `Kuota tidak boleh kurang dari ${booked.rows[0].total} peserta yang sudah memesan`,
      );
    }
  }

  // ---------------------------------------------------------------------------
  // STATUS: LISTING YANG DITANGGUHKAN ADMIN TIDAK BISA DIAKTIFKAN SENDIRI
  // ---------------------------------------------------------------------------
  // Kalau admin menangguhkan listing (karena melanggar aturan), seller tidak
  // boleh mengaktifkannya kembali lewat form edit. Hanya admin yang boleh
  // memulihkannya. Tanpa aturan ini, penangguhan tidak ada artinya.
  const status = old.status === "suspended" ? "suspended" : body.status || old.status;
  // Kalau seller mengirim gambar baru, pakai path baru. Kalau tidak, pertahankan
  // gambar lama. Ternary: "req.file ? path_baru : path_lama".
  const imagePath = req.file ? savedPath(FOLDER, req.file) : old.image_path;

  // ---------------------------------------------------------------------------
  // SIMPAN PERUBAHAN
  // ---------------------------------------------------------------------------
  // Cara baca query:
  //   UPDATE listings SET kolom = $1, ... = ubah banyak kolom sekaligus.
  //   WHERE id = $14                       = HANYA listing ini yang berubah.
  //   Bagian WHERE sangat penting: tanpa WHERE, SELURUH listing di database
  //   akan ikut berubah menjadi sama. Ini kesalahan yang terkenal mematikan.
  await pool.query(
    `UPDATE listings SET category_id = $1, destination_id = $2, type = $3, title = $4,
       description = $5, price = $6, quota = $7, start_date = $8, duration_days = $9,
       languages = $10, includes = $11, image_path = $12, status = $13
     WHERE id = $14`,
    [
      body.category_id, // $1
      body.destination_id, // $2
      body.type, // $3
      body.title, // $4
      body.description, // $5
      body.price, // $6
      body.quota, // $7
      extra.start_date, // $8
      extra.duration_days, // $9
      extra.languages, // $10
      body.includes, // $11
      imagePath, // $12 = gambar baru, atau gambar lama
      status, // $13
      old.id, // $14 = listing mana yang diubah
    ],
  );
  // Kalau gambar DIGANTI, hapus file gambar lama supaya folder uploads tidak
  // menumpuk gambar yang sudah tidak dipakai. Kalau gambar tidak diganti,
  // jangan dihapus — nanti gambarnya hilang dari listing.
  if (req.file) deleteFile(old.image_path);

  // Ambil data terbaru lalu kirim ke klien.
  sendSuccess(res, await findListing(req, old.id), "Listing berhasil diperbarui");
}

// =============================================================================
// deleteListing — SELLER MENGHAPUS LISTING MILIKNYA
// -----------------------------------------------------------------------------
// Listing yang SUDAH PUNYA PESANAN tidak boleh dihapus. Alasannya: riwayat
// transaksi harus tetap ada. Kalau listingnya dihapus, pesanan lama kehilangan
// rujukan dan laporan penjualan seller jadi tidak bisa dibaca.
// Saran untuk seller: nonaktifkan saja, jangan hapus.
// DELETE /api/seller/listings/:id
export async function deleteListing(req, res) {
  // Pastikan listing ini milik seller yang login.
  const listing = await findOwnListing(req.params.id, req.user.id);

  // Hitung berapa pesanan yang pernah dibuat untuk listing ini.
  // COUNT(*) = hitung jumlah baris. Tidak memakai syarat status, karena pesanan
  // yang dibatalkan pun tetap riwayat yang harus dijaga.
  const bookings = await pool.query(
    "SELECT COUNT(*) AS total FROM bookings WHERE listing_id = $1",
    [listing.id],
  );
  // Kalau ada pesanan (total > 0), tolak penghapusan.
  if (bookings.rows[0].total > 0) {
    throw new ApiError(
      409,
      "Listing sudah memiliki pesanan, jadi tidak bisa dihapus. Nonaktifkan saja.",
    );
  }

  // DELETE FROM listings WHERE id = $1 = hapus satu baris.
  // "Awas: tanpa WHERE, semua baris akan terhapus" — ini alasan WHERE selalu
  // ditulis meskipun terlihat jelas.
  await pool.query("DELETE FROM listings WHERE id = $1", [listing.id]);
  // Hapus file gambarnya dari folder uploads. Kalau tidak, file yatim akan
  // menumpuk dan memakan ruang penyimpanan tanpa pernah dipakai lagi.
  deleteFile(listing.image_path);
  // Jawab sukses tanpa data (null), hanya pesan.
  sendSuccess(res, null, "Listing berhasil dihapus");
}
