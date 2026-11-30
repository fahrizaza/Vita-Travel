// =============================================================================
// middleware/auth.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Berisi tiga "satpam" (middleware) yang menjaga pintu rute-rute backend:
//   1. verifyToken        : AUTENTIKASI. Memeriksa "kamu ini siapa?" lewat token login (JWT).
//   2. allowRoles         : OTORISASI. Memeriksa "kamu boleh masuk ke sini atau tidak?" berdasarkan peran.
//   3. approvedSellerOnly : khusus seller. Hanya seller yang sudah disetujui admin yang lolos.
//
// DIPAKAI OLEH SIAPA?
//   - Semua file di folder routes/ (admin, auth, booking, category, destination, seller, wishlist)
//     memasang satpam ini di depan rute yang perlu login atau perlu peran tertentu.
//
// ALURNYA GARIS BESAR
//   1. Pengguna login, lalu server memberinya token JWT (lihat auth.controller.js).
//   2. Untuk request berikutnya, aplikasi Flutter menaruh token itu di header
//      "Authorization: Bearer <token>".
//   3. verifyToken memeriksa token, mencari pemiliknya di database, lalu menyimpannya
//      di req.user supaya file berikutnya tahu siapa yang sedang meminta.
//   4. allowRoles / approvedSellerOnly memeriksa peran dan status akun.
//   5. Kalau semua lolos, next() meneruskan request ke controller.
//
// ISTILAH PENTING
//   - Middleware : fungsi yang berdiri di antara request dan controller, seperti satpam
//     yang memeriksa tiket sebelum kamu masuk. Ia punya tiga parameter: req, res, next.
//     Kalau lolos, ia memanggil next() ("silakan lanjut"). Kalau tidak, ia melempar error.
//   - JWT (JSON Web Token) : "tiket digital" yang ditandatangani server. Isinya identitas
//     singkat pengguna (id). Server bisa memastikan tiket itu asli tanpa menyimpannya.
//   - Autentikasi vs otorisasi : autentikasi = membuktikan siapa kamu (login).
//     Otorisasi = menentukan apa yang boleh kamu lakukan (peran admin/seller/buyer).
//   - Di Express 5, error yang dilempar (throw) di dalam fungsi async otomatis ditangkap
//     dan diteruskan ke errorHandler, jadi tidak perlu try/catch di setiap fungsi.
// =============================================================================
//
// "import" artinya meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// jwt = paket jsonwebtoken, alat untuk membuat dan memeriksa token JWT.
import jwt from "jsonwebtoken";
// pool = kolam koneksi ke database PostgreSQL (lihat db.js). "../" artinya naik satu folder.
import pool from "../db.js";
// JWT_SECRET = kata sandi rahasia server. Dipakai untuk memeriksa apakah token benar-benar
// ditandatangani oleh server kita.
import { JWT_SECRET } from "../config.js";
// ApiError = error buatan kita yang membawa kode status HTTP (lihat utils/response.js).
import { ApiError } from "../utils/response.js";

// Di bawah ini adalah penjelasan verifyToken.
// "export" = boleh dipakai file lain. "async" = fungsi ini punya proses yang perlu ditunggu
// (di sini: bertanya ke database), jadi di dalamnya kita boleh memakai "await".
// req = isi permintaan, res = alat untuk menjawab, next = tombol "silakan lanjut ke berikutnya".
/** Autentikasi: memastikan request membawa token JWT yang valid. */
export async function verifyToken(req, res, next) {
  // req.headers.authorization = isi header "Authorization" yang dikirim klien.
  // Tanda "||" artinya "atau": kalau header tidak ada, pakai teks kosong "" supaya
  // baris berikutnya tidak error.
  const header = req.headers.authorization || "";
  // Format header yang benar: "Bearer abc123..." ("Bearer" = pembawa, lalu spasi, lalu token).
  // startsWith("Bearer ") = cek apakah teks diawali kata itu.
  // slice(7) = buang 7 huruf pertama ("Bearer " ada 7 karakter) sehingga tersisa tokennya saja.
  // Tanda "? :" (ternary) artinya "kalau benar pakai yang kiri, kalau salah pakai yang kanan (null)".
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  // Tidak ada token = belum login. "throw" = lempar error, fungsi berhenti seketika dan
  // errorHandler akan menjawab klien dengan status 401 (Unauthorized, belum login).
  if (!token) throw new ApiError(401, "Silakan login terlebih dahulu");

  // "let" = variabel yang nilainya boleh diisi belakangan. Kita siapkan dulu "payload"
  // di luar blok try supaya masih bisa dipakai setelah blok try selesai.
  let payload;
  // try/catch = "coba jalankan ini; kalau error, jangan crash, pindah ke catch".
  try {
    // jwt.verify memeriksa dua hal: tanda tangan token asli (dibuat dengan JWT_SECRET kita)
    // dan token belum kedaluwarsa. Kalau lolos, ia mengembalikan isi token (payload),
    // misalnya { id: 5 }. Kalau tidak lolos, ia melempar error.
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    // Token palsu, rusak, atau sudah kedaluwarsa: tolak dengan status 401.
    throw new ApiError(401, "Sesi login sudah berakhir, silakan login ulang");
  }

  // Token benar saja belum cukup. Kita cek lagi ke database apakah akun ini masih ada
  // dan masih aktif (bisa saja akunnya sudah dihapus atau dinonaktifkan admin setelah token dibuat).
  // Penjelasan query SQL di bawah ini:
  //   SELECT id, name, ...  = ambil kolom-kolom ini saja (sengaja TIDAK mengambil password).
  //   FROM users            = dari tabel users.
  //   WHERE id = $1         = hanya baris yang id-nya sama dengan nilai pertama di daftar
  //                           di bawah. $1 adalah "lubang kosong" (placeholder) yang diisi
  //                           oleh payload.id, sehingga aman dari serangan SQL injection.
  // "await" = tunggu database menjawab dulu sebelum lanjut ke baris berikutnya.
  const result = await pool.query(
    "SELECT id, name, email, phone, role, is_active FROM users WHERE id = $1",
    [payload.id],
  );
  // result.rows = daftar baris hasil query. [0] = ambil baris pertama.
  // Kalau tidak ada baris, user bernilai undefined (kosong).
  const user = result.rows[0];
  // Akun tidak ada di database: tolak dengan 401.
  if (!user) throw new ApiError(401, "Akun tidak ditemukan");
  // is_active bernilai false kalau admin menonaktifkan akun ini. 403 = Forbidden (dilarang).
  if (!user.is_active) throw new ApiError(403, "Akun Anda dinonaktifkan oleh admin");

  // Simpan data pengguna di req.user. Controller berikutnya tinggal membaca req.user
  // untuk tahu siapa yang sedang mengakses, tanpa bertanya ke database lagi.
  req.user = user;
  // next() = "tiket valid, silakan lanjut" ke middleware atau controller berikutnya.
  next();
}

// Di bawah ini adalah penjelasan allowRoles.
// Fungsi ini adalah "pabrik satpam": ia menerima daftar peran yang diizinkan, lalu
// mengembalikan fungsi middleware yang siap dipasang di rute.
// "...roles" (rest parameter) = kumpulkan semua argumen menjadi satu array (daftar).
// Contoh: allowRoles("buyer", "seller") membuat roles = ["buyer", "seller"].
/** Otorisasi: hanya role yang disebutkan yang boleh lanjut. Contoh: allowRoles("admin") */
export function allowRoles(...roles) {
  // Fungsi ini mengembalikan fungsi lain (middleware). Fungsi dalam tetap "ingat" daftar
  // roles di atas walau dipanggil belakangan. Ini disebut closure.
  return (req, res, next) => {
    // roles.includes(x) = cek apakah x ada di dalam daftar roles.
    // req.user diisi oleh verifyToken, jadi verifyToken HARUS dipasang lebih dulu.
    // "!" = kebalikan: kalau peran pengguna TIDAK ada di daftar yang diizinkan...
    if (!roles.includes(req.user.role)) {
      // ...tolak dengan 403 (Forbidden: sudah login, tapi tidak punya hak).
      throw new ApiError(403, "Anda tidak memiliki akses ke fitur ini");
    }
    // Peran cocok, silakan lanjut.
    next();
  };
}

// Di bawah ini adalah penjelasan approvedSellerOnly.
// Seller yang baru daftar berstatus "menunggu verifikasi". Ia baru boleh membuat listing
// setelah admin menyetujui akunnya.
/** Seller baru bisa berjualan setelah akunnya disetujui admin. */
export async function approvedSellerOnly(req, res, next) {
  // Penjelasan query SQL di bawah ini:
  //   SELECT verification_status = ambil kolom status verifikasi saja.
  //   FROM seller_profiles       = dari tabel profil seller.
  //   WHERE user_id = $1         = hanya milik user yang sedang login ($1 diisi req.user.id).
  const result = await pool.query(
    "SELECT verification_status FROM seller_profiles WHERE user_id = $1",
    [req.user.id],
  );
  // "?." (optional chaining) = ambil verification_status hanya kalau baris pertama ada;
  // kalau tidak ada, hasilnya undefined dan tidak error.
  // "!==" = "tidak sama persis". Selain "approved" (menunggu atau ditolak), tolak dengan 403.
  if (result.rows[0]?.verification_status !== "approved") {
    throw new ApiError(403, "Akun seller Anda belum diverifikasi admin");
  }
  // Seller sudah disetujui, silakan lanjut.
  next();
}
