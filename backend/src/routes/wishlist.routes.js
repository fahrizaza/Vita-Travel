// =============================================================================
// routes/wishlist.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE untuk WISHLIST (daftar favorit), di bawah alamat /api/wishlist. Rute = "papan petunjuk"
//   yang menjodohkan alamat URL + jenis permintaan dengan fungsi controller. Hanya buyer yang punya
//   wishlist, jadi semua rute di sini dijaga login dan peran buyer.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/wishlist", wishlistRoutes) memasang seluruh rute di file ini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> verifyToken (login?) -> allowRoles("buyer") (perannya buyer?) ->
//   fungsi controller di wishlist.controller.js.
// =============================================================================
//
// "import" artinya kita meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// Router = "papan rute mini" dari Express, tempat kita mengelompokkan rute satu fitur.
import { Router } from "express";
// "import * as wishlist" = ambil SEMUA fungsi yang di-export wishlist.controller.js dan kumpulkan dalam
// satu objek bernama wishlist (wishlist.getWishlist, dan seterusnya).
import * as wishlist from "../controllers/wishlist.controller.js";
// verifyToken = satpam autentikasi (sudah login?). allowRoles = satpam otorisasi (perannya cocok?).
import { allowRoles, verifyToken } from "../middleware/auth.js";

// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();

// router.use(...) = pasang satpam untuk SEMUA rute setelah baris ini: wajib login, lalu perannya harus
// buyer. Urutannya penting karena allowRoles membaca req.user yang diisi oleh verifyToken.
router.use(verifyToken, allowRoles("buyer"));

// GET / : lihat daftar favorit milik buyer yang sedang login.
router.get("/", wishlist.getWishlist);
// POST /:listingId : tambah satu listing ke favorit. ":listingId" = bagian alamat yang berubah-ubah,
// terbaca di controller lewat req.params.listingId. POST = membuat data baru.
router.post("/:listingId", wishlist.addToWishlist);
// DELETE /:listingId : hapus satu listing dari favorit.
router.delete("/:listingId", wishlist.removeFromWishlist);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa mengimpornya.
export default router;
