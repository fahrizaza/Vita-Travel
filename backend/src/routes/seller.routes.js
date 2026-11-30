// =============================================================================
// routes/seller.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE khusus SELLER (penjual), di bawah alamat /api/seller.
//
//   Seller bisa: mengubah profil usaha, melihat laporan penjualan, serta
//   menambah, mengubah, dan menghapus listing miliknya.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/seller", sellerRoutes) memasang seluruh rute
//     di file ini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> verifyToken (sudah login?) ->
//   allowRoles("seller") (perannya seller?) ->
//   [approvedSellerOnly: sudah disetujui admin?] ->
//   [upload: simpan foto] -> [validate: periksa form] -> fungsi controller.
//
// ISTILAH PENTING
//   - approvedSellerOnly : satpam TAMBAHAN yang hanya meloloskan seller yang
//     sudah disetujui admin. Seller baru berstatus "pending"; ia sudah bisa
//     login dan melengkapi profil, tetapi BELUM boleh berjualan.
//     Ini yang membuat verifikasi admin punya arti.
// =============================================================================

// "import" = meminjam kode dari paket/file lain supaya bisa dipakai di sini.
// Router = "papan rute mini" dari Express, tempat mengelompokkan rute satu fitur.
import { Router } from "express";
// "import * as listing" = ambil SEMUA fungsi dari listing.controller.js jadi satu
// objek bernama listing. Dipakai di sini untuk rute /seller/listings, karena
// pengelolaan listing tetap ditulis di listing.controller.js (bersama rute
// publiknya), bukan di seller.controller.js.
import * as listing from "../controllers/listing.controller.js";
// Sama untuk seller.controller.js: objek bernama seller.
import * as seller from "../controllers/seller.controller.js";
// verifyToken = satpam login.
// allowRoles = satpam peran.
// approvedSellerOnly = satpam yang hanya meloloskan seller yang sudah disetujui.
import { allowRoles, approvedSellerOnly, verifyToken } from "../middleware/auth.js";
// uploadImage = pembuat middleware penerima upload satu gambar.
import { uploadImage } from "../middleware/upload.js";
// validate = satpam yang memeriksa isi req.body memakai aturan (schema).
import { validate } from "../middleware/validate.js";
// Aturan validasi untuk form listing dan form profil seller.
import { listingSchema, sellerProfileSchema } from "../validators.js";

// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();

// Buat SATU middleware upload untuk foto listing, lalu pakai ulang di dua rute
// (tambah dan ubah). Dibuat sekali supaya konfigurasinya tidak ditulis dua kali.
// Foto listing disimpan di uploads/listings/, terpisah dari bukti transfer.
const upload = uploadImage("listings");

// =============================================================================
// SATPAM UNTUK SEMUA RUTE DI FILE INI
// -----------------------------------------------------------------------------
// router.use(...) = pasang satpam untuk SEMUA rute setelah baris ini.
// Dua satpam dijalankan berurutan:
//   1. verifyToken      = wajib login, sekaligus mengisi req.user.
//   2. allowRoles("seller") = perannya harus seller.
//
// URUTANNYA PENTING: allowRoles membaca req.user.role, dan req.user baru terisi
// oleh verifyToken. Kalau dibalik, allowRoles tidak akan menemukan apa pun dan
// semua permintaan ditolak.
router.use(verifyToken, allowRoles("seller"));

// =============================================================================
// PROFIL USAHA
// -----------------------------------------------------------------------------

// PUT /api/seller/profile
// Ubah profil usaha (nama usaha, kota, deskripsi, rekening bank).
//
// PERHATIKAN: rute ini TIDAK memakai approvedSellerOnly.
// Alasannya: seller yang masih "pending" atau yang "ditolak" HARUS tetap bisa
// melengkapi dan memperbaiki profilnya. Kalau mereka dikunci di sini, mereka
// tidak akan pernah bisa memperbaiki data yang membuat mereka ditolak.
// Seller yang ditolak otomatis diajukan ulang saat menyimpan profil
// (lihat seller.controller.js bagian CASE WHEN).
router.put("/profile", validate(sellerProfileSchema), seller.updateSellerProfile);

// GET /api/seller/report
// Laporan penjualan untuk dashboard: pendapatan, pesanan per status, rating,
// grafik 6 bulan, dan lima listing terlaris.
// Tidak memakai validate karena tidak ada data yang dikirim — semua diambil
// dari database berdasarkan id seller yang login.
router.get("/report", seller.getSalesReport);

// =============================================================================
// PENGELOLAAN LISTING
// -----------------------------------------------------------------------------

// GET /api/seller/listings
// Daftar listing milik seller yang sedang login, TERMASUK yang nonaktif.
// Berbeda dengan katalog publik yang hanya menampilkan yang aktif: seller perlu
// melihat listingnya sendiri untuk mengaktifkan kembali.
router.get("/listings", listing.getMyListings);

// POST /api/seller/listings
// Tambah listing baru. Empat satpam berurutan:
//   1. approvedSellerOnly = harus seller yang sudah disetujui admin
//   2. upload             = terima foto, simpan ke uploads/listings/
//   3. validate           = periksa isi form (listingSchema)
//   4. controller         = simpan ke database
//
// Kenapa upload SEBELUM validate? Karena pada form-data, multer yang mengubah
// isi form menjadi req.body. Tanpa multer lebih dulu, req.body masih kosong dan
// validate akan menganggap semua kolom tidak diisi.
router.post(
  "/listings",
  approvedSellerOnly,
  upload,
  validate(listingSchema),
  listing.createListing,
);

// PUT /api/seller/listings/:id
// Ubah listing. ":id" = bagian alamat yang berubah-ubah (req.params.id).
// Satpamnya sama dengan tambah listing. Foto baru boleh tidak dikirim; kalau
// tidak dikirim, foto lama tetap dipakai.
router.put(
  "/listings/:id",
  approvedSellerOnly,
  upload,
  validate(listingSchema),
  listing.updateListing,
);

// DELETE /api/seller/listings/:id
// Hapus listing.
//
// PERHATIKAN: approvedSellerOnly TIDAK dipasang di sini.
// Alasannya: seller yang statusnya berubah (misalnya diturunkan admin) tetap
// harus bisa membereskan listing lamanya. Yang penting adalah pemeriksaan
// KEPEMILIKAN di dalam controller: listing itu harus benar-benar miliknya.
// Tanpa pemeriksaan itu, seller A bisa menghapus listing seller B.
router.delete("/listings/:id", listing.deleteListing);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa
// mengimpornya dan memasangnya di alamat /api/seller.
export default router;
