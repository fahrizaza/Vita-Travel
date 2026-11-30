// =============================================================================
// routes/destination.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE untuk DESTINASI wisata, di bawah alamat /api/destinations. Rute = "papan petunjuk" yang
//   menjodohkan alamat URL + jenis permintaan dengan fungsi controller. Melihat daftar boleh siapa saja,
//   sedangkan menambah, mengubah, dan menghapus hanya boleh admin. Tambah dan ubah menerima foto.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/destinations", destinationRoutes) memasang seluruh rute di file ini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> [verifyToken + allowRoles("admin"), kecuali rute GET] -> [upload: simpan foto] ->
//   [validate: periksa teks form] -> fungsi controller di destination.controller.js.
//
// ISTILAH PENTING
//   - Middleware : fungsi satpam yang berdiri sebelum controller. Urutan penulisannya = urutan pemeriksaan.
//   - form-data : bentuk kiriman form yang bisa membawa file (foto) sekaligus teks.
// =============================================================================
//
// "import" artinya kita meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// Router = "papan rute mini" dari Express, tempat kita mengelompokkan rute satu fitur.
import { Router } from "express";
// "import * as destination" = ambil SEMUA fungsi yang di-export destination.controller.js dan kumpulkan
// dalam satu objek bernama destination (destination.getDestinations, dan seterusnya).
import * as destination from "../controllers/destination.controller.js";
// verifyToken = satpam autentikasi (sudah login?). allowRoles = satpam otorisasi (perannya cocok?).
import { allowRoles, verifyToken } from "../middleware/auth.js";
// uploadImage = pembuat middleware penerima upload satu gambar (lihat middleware/upload.js).
import { uploadImage } from "../middleware/upload.js";
// validate = satpam yang memeriksa isi req.body memakai aturan (schema).
import { validate } from "../middleware/validate.js";
// Aturan validasi untuk teks destinasi (nama dan wilayah), lihat validators.js.
import { destinationSchema } from "../validators.js";

// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();
// adminOnly = array berisi dua satpam: login dulu, lalu cek peran admin. Express boleh menerima array
// sebagai satu paket middleware.
const adminOnly = [verifyToken, allowRoles("admin")];
// Buat satu middleware upload yang menyimpan foto di folder uploads/destinations/.
// Dibuat SEKALI di sini lalu dipakai ulang di dua rute di bawah.
const upload = uploadImage("destinations");

// GET / : daftar destinasi. Tanpa satpam, jadi publik.
router.get("/", destination.getDestinations);
// POST / : tambah destinasi. Urutan satpamnya: hanya admin -> terima foto -> periksa teks form -> controller.
// Upload harus SEBELUM validate, karena multer yang mengubah form-data menjadi req.body.
router.post("/", adminOnly, upload, validate(destinationSchema), destination.createDestination);
// PUT /:id : ubah destinasi. ":id" = bagian alamat yang berubah-ubah (req.params.id di controller).
// Urutan satpamnya sama dengan tambah destinasi. Foto boleh tidak dikirim (controller yang menanganinya).
router.put("/:id", adminOnly, upload, validate(destinationSchema), destination.updateDestination);
// DELETE /:id : hapus destinasi. Cukup hak admin, tidak ada isi form yang perlu diperiksa.
router.delete("/:id", adminOnly, destination.deleteDestination);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa mengimpornya.
export default router;
