// =============================================================================
// routes/auth.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE untuk urusan akun, di bawah alamat /api/auth. Rute = "papan petunjuk" yang
//   menjodohkan alamat URL + jenis permintaan (GET/POST/PUT) dengan fungsi controller yang
//   akan mengerjakannya. File ini hanya menunjuk jalan, tidak berisi logika.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/auth", authRoutes) memasang seluruh rute di file ini.
//     Jadi router.post("/login") di sini menjadi alamat lengkap POST /api/auth/login.
//
// ALURNYA GARIS BESAR
//   Request masuk -> dicocokkan dengan rute di bawah -> melewati "satpam" (middleware) berurutan dari
//   kiri ke kanan -> terakhir sampai ke fungsi controller di auth.controller.js.
//
// ISTILAH PENTING
//   - Middleware : fungsi satpam yang berdiri sebelum controller. Kalau lolos ia memanggil next(),
//     kalau tidak ia melempar error sehingga controller tidak pernah dijalankan.
//   - Metode HTTP : POST = mengirim data baru, GET = meminta data, PUT = mengubah data (seluruhnya).
// =============================================================================
//
// "import" artinya kita meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// Router = "papan rute mini" dari Express. Kita membuat satu Router per fitur supaya rute
// terkelompok rapi, lalu app.js memasangnya ke alamat induknya.
import { Router } from "express";
// "import * as auth" = ambil SEMUA fungsi yang di-export file itu dan kumpulkan dalam satu objek
// bernama auth. Jadi nanti kita menulis auth.register, auth.login, dan seterusnya.
import * as auth from "../controllers/auth.controller.js";
// verifyToken = satpam yang memeriksa token login (JWT) dan mengisi req.user.
import { verifyToken } from "../middleware/auth.js";
// validate = satpam yang memeriksa isi req.body memakai aturan (schema) dari validators.js.
import { validate } from "../middleware/validate.js";
// Aturan (schema) validasi untuk tiap rute di bawah. Isinya dijelaskan di validators.js.
import { loginSchema, passwordSchema, profileSchema, registerSchema } from "../validators.js";

// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();

// Rute POST /register: daftar akun baru. Urutan di dalam kurung = urutan pemeriksaan:
// 1) validate(registerSchema) memeriksa isi form, 2) auth.register mengerjakan pendaftarannya.
// Rute ini sengaja TANPA verifyToken, karena orang yang baru mendaftar belum punya token.
router.post("/register", validate(registerSchema), auth.register);
// Rute POST /login: masuk. Juga tanpa verifyToken karena tujuannya justru untuk mendapatkan token.
router.post("/login", validate(loginSchema), auth.login);
// Rute GET /me: lihat profil sendiri. verifyToken memastikan pengguna sudah login.
router.get("/me", verifyToken, auth.getMe);
// Rute PUT /me: ubah nama dan nomor HP. Urutannya: cek login -> cek isi form -> jalankan controller.
router.put("/me", verifyToken, validate(profileSchema), auth.updateMe);
// Rute PUT /password: ganti password. Urutannya sama: cek login -> cek isi form -> controller.
router.put("/password", verifyToken, validate(passwordSchema), auth.changePassword);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa mengimpornya.
export default router;
