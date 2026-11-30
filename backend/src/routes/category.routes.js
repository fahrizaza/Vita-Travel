// =============================================================================
// routes/category.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE untuk KATEGORI listing, di bawah alamat /api/categories. Rute = "papan petunjuk" yang
//   menjodohkan alamat URL + jenis permintaan dengan fungsi controller. Melihat daftar kategori boleh
//   siapa saja, sedangkan menambah, mengubah, dan menghapus hanya boleh admin.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/categories", categoryRoutes) memasang seluruh rute di file ini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> [verifyToken + allowRoles("admin"), kecuali rute GET] -> [validate] ->
//   fungsi controller di category.controller.js.
//
// ISTILAH PENTING
//   - Middleware : fungsi satpam yang berdiri sebelum controller. Urutan penulisannya = urutan pemeriksaan.
//   - Metode HTTP : GET = meminta data, POST = membuat data baru, PUT = mengubah data, DELETE = menghapus data.
// =============================================================================
//
// "import" artinya kita meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// Router = "papan rute mini" dari Express, tempat kita mengelompokkan rute satu fitur.
import { Router } from "express";
// "import * as category" = ambil SEMUA fungsi yang di-export category.controller.js dan kumpulkan dalam
// satu objek bernama category (category.getCategories, category.createCategory, dan seterusnya).
import * as category from "../controllers/category.controller.js";
// verifyToken = satpam autentikasi (sudah login?). allowRoles = satpam otorisasi (perannya cocok?).
import { allowRoles, verifyToken } from "../middleware/auth.js";
// validate = satpam yang memeriksa isi req.body memakai aturan (schema).
import { validate } from "../middleware/validate.js";
// Aturan validasi untuk nama kategori (lihat validators.js).
import { categorySchema } from "../validators.js";

// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();
// adminOnly = array (daftar) berisi dua satpam: login dulu, lalu cek peran admin. Express boleh menerima
// array sebagai satu paket middleware, jadi cukup menulis "adminOnly" di rute yang butuh keduanya.
const adminOnly = [verifyToken, allowRoles("admin")];

// GET / : daftar kategori. Tidak ada satpam sama sekali, jadi publik (bisa dibuka tanpa login).
router.get("/", category.getCategories);
// POST / : tambah kategori baru. Hanya admin, lalu isi body diperiksa categorySchema.
router.post("/", adminOnly, validate(categorySchema), category.createCategory);
// PUT /:id : ubah nama kategori. ":id" = bagian alamat yang berubah-ubah, terbaca di controller
// lewat req.params.id.
router.put("/:id", adminOnly, validate(categorySchema), category.updateCategory);
// DELETE /:id : hapus kategori. Tidak ada validate karena tidak ada isi form yang perlu diperiksa.
router.delete("/:id", adminOnly, category.deleteCategory);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa mengimpornya.
export default router;
