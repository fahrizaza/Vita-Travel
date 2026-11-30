// =============================================================================
// controllers/auth.controller.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Controller untuk urusan akun: daftar (register), masuk (login), melihat profil,
//   mengubah profil, dan mengganti password. Controller = "petugas loket" yang
//   benar-benar mengerjakan permintaan setelah lolos semua satpam (middleware).
//
// DIPAKAI OLEH SIAPA?
//   - routes/auth.routes.js : menghubungkan alamat /api/auth/... ke fungsi-fungsi di sini.
//   - controllers/seller.controller.js : memakai getUserData() untuk mengirim profil terbaru.
//
// ALURNYA GARIS BESAR (register dan login)
//   1. Flutter mengirim data JSON. Middleware validate() sudah memeriksa isinya.
//   2. Register: cek email belum dipakai -> hash password -> simpan ke database -> buat token JWT.
//   3. Login: cari akun dari email -> bandingkan password -> kalau cocok, buat token JWT.
//   4. Token dikirim ke Flutter. Untuk request berikutnya, Flutter menyertakan token itu
//      sebagai tanda "saya sudah login" (diperiksa oleh middleware/auth.js).
//
// ISTILAH PENTING
//   - Hash : mengacak password menjadi deretan karakter yang TIDAK bisa dikembalikan ke aslinya.
//     Database hanya menyimpan hash, jadi kalau database bocor, password asli tetap aman.
//   - JWT (JSON Web Token) : "tiket digital" yang ditandatangani server dan dibawa pengguna
//     setiap kali memanggil API.
// =============================================================================
//
// "import" artinya kita meminjam kode dari paket lain supaya bisa dipakai di file ini.
// bcrypt = paket untuk mengacak (hash) password, jadi password asli tidak pernah disimpan di database.
// bcryptjs adalah versi bcrypt yang ditulis murni JavaScript, jadi mudah dipasang di semua komputer.
import bcrypt from "bcryptjs";
// jwt = paket jsonwebtoken, alat untuk membuat (sign) dan memeriksa (verify) token JWT.
import jwt from "jsonwebtoken";
// "pool" (tanpa kurung kurawal) = isi utama db.js: kolam koneksi untuk menjalankan query SQL.
// { transaction } (dengan kurung kurawal) = fungsi bernama dari db.js yang menjalankan beberapa
// query sebagai satu paket: semua berhasil atau semuanya dibatalkan.
// Dua hal itu boleh diimpor dalam satu baris, dipisah koma.
import pool, { transaction } from "../db.js";
// JWT_SECRET = kata sandi rahasia server untuk menandatangani token.
// JWT_EXPIRES_IN = masa berlaku token (misalnya "7d" = 7 hari).
import { JWT_EXPIRES_IN, JWT_SECRET } from "../config.js";
// ApiError = error buatan kita yang membawa kode status HTTP.
// sendSuccess = fungsi pembantu untuk menjawab sukses dengan format JSON yang seragam.
import { ApiError, sendSuccess } from "../utils/response.js";

// Fungsi pembantu getUserData: mengambil data user dari database dalam bentuk yang aman
// dikirim ke aplikasi (TANPA password_hash), ditambah profil usaha kalau user itu seller.
// "export" = fungsi ini boleh dipakai file lain. "async" = fungsi ini menjalankan proses yang
// perlu ditunggu (bertanya ke database), jadi di dalamnya kita boleh memakai "await".
/** Data user yang aman dikirim ke app (tanpa password), plus profil usaha jika seller. */
export async function getUserData(userId) {
  // "const" = membuat variabel yang nilainya tidak boleh diganti.
  // "await" = tunggu database menjawab dulu, baru lanjut ke baris berikutnya.
  // pool.query(sql, [nilai]) = kirim query SQL ke database. Hasilnya berupa objek berisi "rows" (baris data).
  // Penjelasan query SQL di bawah ini:
  //   SELECT u.id, u.name, ...  = ambil kolom-kolom ini. Huruf "u" dan "sp" adalah nama singkat (alias)
  //                               untuk tabel users dan seller_profiles. password_hash sengaja TIDAK diambil.
  //   FROM users u              = data utamanya dari tabel users.
  //   LEFT JOIN seller_profiles sp ON sp.user_id = u.id
  //                             = gabungkan (JOIN) dengan tabel profil seller yang user_id-nya cocok (ON).
  //                               LEFT JOIN artinya user yang BUKAN seller (tidak punya profil) tetap
  //                               muncul, hanya saja kolom profilnya berisi NULL (kosong).
  //   WHERE u.id = $1           = hanya user yang id-nya sama dengan nilai pertama di daftar [userId].
  //                               $1 adalah "lubang kosong" (placeholder) yang diisi dengan aman oleh
  //                               pg, sehingga terhindar dari serangan SQL injection.
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.is_active, u.created_at,
            sp.business_name, sp.city, sp.description, sp.bank_name, sp.bank_account_number,
            sp.bank_account_name, sp.verification_status, sp.rejection_reason
     FROM users u
     LEFT JOIN seller_profiles sp ON sp.user_id = u.id
     WHERE u.id = $1`,
    [userId],
  );
  // result.rows = daftar baris hasil query. [0] = ambil baris pertama (satu-satunya, karena id unik).
  const row = result.rows[0];
  // "if (!row)" = kalau baris tidak ada (id tidak ditemukan). "return null" = hentikan fungsi
  // dan kirim nilai kosong ke pemanggil.
  if (!row) return null;

  // Susun objek jawaban secara manual. Dengan cara ini kita yang menentukan kolom apa saja yang
  // boleh keluar. Kolom lain di database tidak akan ikut terkirim secara tidak sengaja.
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    is_active: row.is_active,
    created_at: row.created_at,
    // Bagian seller memakai ternary "kondisi ? kalau_benar : kalau_salah".
    // Kalau role-nya seller, isi dengan objek profil usaha. Kalau bukan, isi dengan null.
    seller:
      row.role === "seller"
        ? {
            business_name: row.business_name,
            city: row.city,
            description: row.description,
            bank_name: row.bank_name,
            bank_account_number: row.bank_account_number,
            bank_account_name: row.bank_account_name,
            verification_status: row.verification_status,
            rejection_reason: row.rejection_reason,
          }
        : null,
  };
}

// createToken: membuat token JWT untuk seorang user.
// jwt.sign(isi, rahasia, opsi): "isi" (payload) berisi id dan role, rahasia = JWT_SECRET,
// opsi expiresIn = kapan token kedaluwarsa. Isi token bisa dibaca siapa saja (hanya dienkode,
// bukan dienkripsi), jadi JANGAN menaruh password di dalamnya.
function createToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Penjelasan register:
// Fungsi controller selalu punya dua parameter: req (request, isi permintaan dari klien)
// dan res (response, alat untuk menjawab klien).
// POST /api/auth/register
export async function register(req, res) {
  // req.body = isi JSON yang dikirim klien (sudah divalidasi oleh validate(registerSchema)).
  // Tanda { ... } di sebelah kiri "=" disebut destructuring: mengambil beberapa properti dari
  // objek sekaligus ke dalam variabel yang namanya sama.
  const { name, email, phone, password, role, business_name, city } = req.body;

  // Cek dulu apakah email sudah terdaftar.
  //   SELECT id FROM users WHERE email = $1 = cari satu baris di tabel users yang emailnya sama dengan $1.
  // rowCount = jumlah baris hasil query. Kalau lebih dari 0, berarti email sudah dipakai.
  // 409 = Conflict (bentrok dengan data yang sudah ada). "throw" = lempar error dan hentikan fungsi;
  // errorHandler yang akan menjawab klien.
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rowCount > 0) throw new ApiError(409, "Email sudah terdaftar");

  // bcrypt.hash(password, 10): acak password. Angka 10 adalah "cost" (tingkat kerja): makin besar
  // makin lambat dan makin sulit ditebak lewat coba-coba (brute force). Proses ini sengaja lambat,
  // jadi harus ditunggu dengan await.
  // Password disimpan dalam bentuk hash bcrypt, bukan teks asli.
  const passwordHash = await bcrypt.hash(password, 10);

  // transaction(...) = jalankan beberapa query sebagai satu paket. Untuk seller kita perlu mengisi
  // DUA tabel (users dan seller_profiles). Kalau salah satunya gagal, yang sudah masuk dibatalkan
  // (ROLLBACK) supaya tidak ada akun setengah jadi.
  // "async (client) => {...}" = fungsi tanpa nama yang diberikan koneksi "client" khusus transaksi ini.
  const userId = await transaction(async (client) => {
    // Penjelasan query SQL di bawah ini:
    //   INSERT INTO users (name, email, ...) = tambahkan baris baru ke tabel users, untuk kolom-kolom ini.
    //   VALUES ($1, $2, $3, $4, $5)          = nilai-nilainya, diambil berurutan dari daftar di bawah
    //                                          (name, email, phone, passwordHash, role).
    //   RETURNING id                         = minta database mengembalikan id baris yang baru dibuat.
    const inserted = await client.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [name, email, phone, passwordHash, role],
    );
    // Ambil id user baru dari baris hasil.
    const id = inserted.rows[0].id;
    // Hanya seller yang butuh profil usaha. Buyer cukup punya baris di tabel users.
    if (role === "seller") {
      // INSERT INTO seller_profiles (user_id, business_name, city) VALUES ($1, $2, $3) = buat profil usaha
      // yang terhubung ke user baru lewat user_id. Status verifikasinya otomatis "pending" (default di schema.sql).
      await client.query(
        "INSERT INTO seller_profiles (user_id, business_name, city) VALUES ($1, $2, $3)",
        [id, business_name, city],
      );
    }
    // Kembalikan id supaya menjadi nilai variabel userId di luar transaksi.
    return id;
  });

  // Ambil data user lengkap (tanpa password) untuk dikirim balik ke aplikasi.
  const user = await getUserData(userId);
  // Pesan jawaban disesuaikan dengan role memakai ternary.
  const message =
    role === "seller"
      ? "Registrasi berhasil. Akun seller Anda menunggu verifikasi admin."
      : "Registrasi berhasil";
  // Kirim jawaban sukses: token + data user. 201 = "Created" (data baru berhasil dibuat).
  // { token: createToken(user), user } adalah objek singkat; "user" sama artinya dengan "user: user".
  sendSuccess(res, { token: createToken(user), user }, message, 201);
}

// Penjelasan login: user mengirim email dan password. Kita cari akun lalu mencocokkan password.
// POST /api/auth/login
export async function login(req, res) {
  // Ambil email dan password dari body (sudah divalidasi).
  const { email, password } = req.body;

  // SELECT id, password_hash, is_active FROM users WHERE email = $1 = cari satu akun berdasarkan email,
  // sekaligus ambil hash password-nya dan status aktifnya (untuk dicek di bawah).
  const result = await pool.query(
    "SELECT id, password_hash, is_active FROM users WHERE email = $1",
    [email],
  );
  // "found" = baris akun yang ditemukan. Kalau email tidak terdaftar, nilainya undefined (kosong).
  const found = result.rows[0];
  // bcrypt.compare(password, hash) = cocokkan password yang diketik dengan hash di database.
  // Hasilnya true kalau cocok. Tanda "&&" artinya "dan": kalau akun tidak ditemukan, bagian kanan
  // tidak dijalankan sama sekali (hasilnya langsung dianggap gagal), jadi tidak error.
  const passwordMatches = found && (await bcrypt.compare(password, found.password_hash));
  // Pesan error sengaja SAMA untuk "email tidak ada" maupun "password salah". Dengan begitu penyerang
  // tidak bisa menebak email mana yang terdaftar. 401 = Unauthorized (gagal login).
  if (!passwordMatches) throw new ApiError(401, "Email atau password salah");
  // Password benar tetapi akun dinonaktifkan admin: tolak dengan 403 (Forbidden, dilarang).
  if (!found.is_active) throw new ApiError(403, "Akun Anda dinonaktifkan oleh admin");

  // Login berhasil: ambil data user lengkap lalu kirim bersama token baru.
  const user = await getUserData(found.id);
  sendSuccess(res, { token: createToken(user), user }, "Login berhasil");
}

// Penjelasan getMe: kirim data akun yang sedang login. req.user sudah diisi oleh middleware verifyToken,
// jadi kita tahu siapa yang meminta tanpa perlu menerima id dari klien.
// GET /api/auth/me
export async function getMe(req, res) {
  sendSuccess(res, await getUserData(req.user.id));
}

// Penjelasan updateMe: mengubah nama dan nomor HP milik akun yang sedang login.
// PUT /api/auth/me
export async function updateMe(req, res) {
  // Ambil name dan phone dari body (sudah divalidasi oleh profileSchema).
  const { name, phone } = req.body;
  // UPDATE users SET name = $1, phone = $2 WHERE id = $3 = ubah kolom name dan phone pada baris
  // yang id-nya $3. Bagian WHERE sangat penting: tanpa WHERE, SEMUA user akan ikut berubah.
  // req.user.id dipakai sebagai $3, jadi user hanya bisa mengubah akunnya sendiri.
  await pool.query("UPDATE users SET name = $1, phone = $2 WHERE id = $3", [
    name,
    phone,
    req.user.id,
  ]);
  sendSuccess(res, await getUserData(req.user.id), "Profil berhasil diperbarui");
}

// Penjelasan changePassword: mengganti password. Harus menyebutkan password lama dulu sebagai bukti
// bahwa yang meminta benar-benar pemilik akun.
// PUT /api/auth/password
export async function changePassword(req, res) {
  // Ambil password lama dan password baru dari body.
  const { old_password, new_password } = req.body;

  // Ambil hash password saat ini milik user yang sedang login.
  const result = await pool.query("SELECT password_hash FROM users WHERE id = $1", [req.user.id]);
  // Cocokkan password lama yang diketik dengan hash di database.
  const matches = await bcrypt.compare(old_password, result.rows[0].password_hash);
  // Kalau tidak cocok, tolak dengan 400 (Bad Request, permintaan salah).
  if (!matches) throw new ApiError(400, "Password lama salah");

  // Acak password baru sebelum disimpan. Password asli tidak pernah disimpan.
  const newHash = await bcrypt.hash(new_password, 10);
  // UPDATE users SET password_hash = $1 WHERE id = $2 = ganti hash lama dengan hash baru untuk user ini.
  await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [newHash, req.user.id]);
  // Jawaban sukses tanpa data (null), hanya pesan.
  sendSuccess(res, null, "Password berhasil diganti");
}
