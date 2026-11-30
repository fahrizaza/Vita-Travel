// =============================================================================
// routes/admin.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE khusus ADMIN, di bawah alamat /api/admin. Rute = "papan petunjuk" yang menjodohkan
//   alamat URL + jenis permintaan dengan fungsi controller. Semua rute di sini hanya boleh dibuka
//   oleh admin.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/admin", adminRoutes) memasang seluruh rute di file ini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> verifyToken (sudah login?) -> allowRoles("admin") (perannya admin?) ->
//   [validate, kalau rute menerima data] -> fungsi controller di admin.controller.js.
//
// ISTILAH PENTING
//   - Middleware : fungsi satpam yang berdiri sebelum controller.
//   - Parameter rute ":id" : bagian alamat yang berubah-ubah. Contoh /users/5/status berarti id = 5,
//     dan di controller nilainya terbaca lewat req.params.id.
//   - Metode HTTP : GET = meminta data, PATCH = mengubah sebagian data.
// =============================================================================
//
// "import" artinya kita meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// Router = "papan rute mini" dari Express, tempat kita mengelompokkan rute satu fitur.
import { Router } from "express";
// "import * as admin" = ambil SEMUA fungsi yang di-export admin.controller.js dan kumpulkan dalam
// satu objek bernama admin. Jadi nanti kita menulis admin.getDashboard dan seterusnya.
import * as admin from "../controllers/admin.controller.js";
// verifyToken = satpam autentikasi (sudah login?). allowRoles = satpam otorisasi (perannya cocok?).
import { allowRoles, verifyToken } from "../middleware/auth.js";
// validate = satpam yang memeriksa isi req.body memakai aturan (schema).
import { validate } from "../middleware/validate.js";
// Aturan validasi untuk tiga rute PATCH di bawah (lihat validators.js).
import { moderationSchema, sellerVerificationSchema, userStatusSchema } from "../validators.js";

// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();

// Semua endpoint di file ini khusus role admin.
// router.use(...) = pasang satpam yang berlaku untuk SEMUA rute setelah baris ini di router ini.
// Jadi kita tidak perlu menulis verifyToken dan allowRoles di tiap rute. Urutannya penting:
// verifyToken dulu (mengisi req.user), baru allowRoles("admin") yang membaca req.user.role.
router.use(verifyToken, allowRoles("admin"));

// Dashboard ringkasan platform (GET = hanya membaca data).
router.get("/dashboard", admin.getDashboard);
// Daftar semua pengguna.
router.get("/users", admin.getUsers);
// Aktifkan/nonaktifkan akun. PATCH = ubah sebagian data. validate(userStatusSchema) memeriksa isi body.
router.patch("/users/:id/status", validate(userStatusSchema), admin.updateUserStatus);
// Daftar semua seller beserta status verifikasinya.
router.get("/sellers", admin.getSellers);
// Setujui atau tolak seller.
router.patch("/sellers/:id/verify", validate(sellerVerificationSchema), admin.verifySeller);
// Daftar semua listing (untuk dimoderasi).
router.get("/listings", admin.getAllListings);
// Tangguhkan (suspend) atau pulihkan (restore) listing.
router.patch("/listings/:id/moderate", validate(moderationSchema), admin.moderateListing);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa mengimpornya.
export default router;
