// =============================================================================
// routes/listing.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE PUBLIK untuk melihat listing (paket trip dan jasa pemandu), di bawah alamat
//   /api/listings. Rute = "papan petunjuk" yang menjodohkan alamat URL + jenis permintaan dengan
//   fungsi controller. Hanya ada dua rute dan keduanya tanpa login, supaya calon pembeli bisa
//   menjelajah listing dulu sebelum mendaftar.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/listings", listingRoutes) memasang seluruh rute di file ini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> langsung ke fungsi controller di listing.controller.js (tanpa satpam).
//   Rute untuk mengelola listing (tambah/ubah/hapus) ada di routes/seller.routes.js.
// =============================================================================
//
// "import" artinya kita meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// Router = "papan rute mini" dari Express, tempat kita mengelompokkan rute satu fitur.
import { Router } from "express";
// "import * as listing" = ambil SEMUA fungsi yang di-export listing.controller.js dan kumpulkan dalam
// satu objek bernama listing (listing.getListings, listing.getListingById, dan seterusnya).
import * as listing from "../controllers/listing.controller.js";

// Endpoint publik: bisa diakses tanpa login.
// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();

// GET / : daftar listing dengan filter lewat query URL (?search=...&type=...). Dijalankan oleh
// controller getListings.
router.get("/", listing.getListings);
// GET /:id : detail satu listing. ":id" = bagian alamat yang berubah-ubah, terbaca di controller
// lewat req.params.id.
router.get("/:id", listing.getListingById);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa mengimpornya.
export default router;
