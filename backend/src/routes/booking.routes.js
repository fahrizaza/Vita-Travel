// =============================================================================
// routes/booking.routes.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Daftar RUTE untuk PESANAN (booking), di bawah alamat /api/bookings.
//
//   Rute = "papan petunjuk" yang menjodohkan (alamat URL + jenis permintaan)
//   dengan fungsi controller. Di sini juga dipasang pembagian peran: buyer yang
//   memesan dan mengunggah bukti bayar, seller yang memverifikasi dan
//   menyelesaikan pesanan.
//
// DIPAKAI OLEH SIAPA?
//   - src/app.js : app.use("/api/bookings", bookingRoutes) memasang seluruh rute
//     di file ini.
//
// ALURNYA GARIS BESAR
//   Request masuk -> verifyToken (semua rute butuh login) ->
//   [allowRoles: peran yang boleh] -> [uploadImage: terima foto] ->
//   [validate: periksa isi form] -> fungsi controller di booking.controller.js.
//
// ISTILAH PENTING
//   - Middleware : fungsi satpam yang berdiri sebelum controller.
//     URUTAN PENULISAN = URUTAN PEMERIKSAAN. Kalau ditukar, hasilnya bisa salah.
//   - Parameter rute ":id" : bagian alamat yang berubah-ubah. Terbaca di
//     controller lewat req.params.id.
//   - Metode HTTP :
//       GET   = meminta data
//       POST  = membuat data baru
//       PATCH = mengubah SEBAGIAN data (bukan seluruhnya)
//       PUT   = mengubah seluruh data
//       DELETE= menghapus data
// =============================================================================

// "import" = meminjam kode dari paket/file lain supaya bisa dipakai di sini.
// Router = "papan rute mini" dari Express, tempat mengelompokkan rute satu fitur.
import { Router } from "express";
// "import * as booking" = ambil SEMUA fungsi yang di-export booking.controller.js
// dan kumpulkan dalam satu objek bernama booking.
// Jadi pemakaiannya: booking.createBooking, booking.getBookings, dan seterusnya.
import * as booking from "../controllers/booking.controller.js";
// verifyToken = satpam AUTENTIKASI (sudah login atau belum?).
// allowRoles  = satpam OTORISASI (perannya cocok atau tidak?).
// Dua hal ini berbeda: yang pertama soal "siapa kamu", yang kedua soal "boleh apa".
import { allowRoles, verifyToken } from "../middleware/auth.js";
// uploadImage = pembuat middleware penerima upload satu gambar.
// Dipanggil dengan nama folder: uploadImage("payments").
import { uploadImage } from "../middleware/upload.js";
// validate = satpam yang memeriksa isi req.body memakai aturan (schema).
import { validate } from "../middleware/validate.js";
// Aturan validasi untuk rute-rute di bawah (lihat src/validators.js).
// Impor panjang boleh ditulis berbaris-baris di dalam kurung kurawal.
import {
  bookingSchema,
  cancelSchema,
  paymentSchema,
  reviewSchema,
  verifyPaymentSchema,
} from "../validators.js";

// Buat satu router baru. Semua rute di bawah ditempelkan ke router ini.
const router = Router();

// buyerOnly dan sellerOnly = satpam siap pakai yang disimpan dalam variabel,
// supaya tidak perlu mengetik allowRoles("buyer") berulang kali.
// allowRoles("buyer") hanya meloloskan pengguna berperan buyer; peran lain
// ditolak dengan 403 sebelum sampai ke controller.
const buyerOnly = allowRoles("buyer");
const sellerOnly = allowRoles("seller");

// router.use(verifyToken) = SEMUA rute di bawah ini WAJIB login.
// Sesudah baris ini, req.user sudah terisi { id, role, name } hasil pembacaan
// token oleh verifyToken. Itulah sebabnya allowRoles bisa bekerja di bawahnya:
// ia membaca req.user.role yang baru diisi oleh verifyToken.
router.use(verifyToken);

// =============================================================================
// DAFTAR RUTE
// -----------------------------------------------------------------------------
// Pola penulisan: router.<metode>("<alamat>", <satpam...>, <fungsi controller>)
// Satpam dijalankan dari kiri ke kanan. Semua harus lolos baru controller jalan.
// =============================================================================

// GET /api/bookings
// Daftar pesanan. TIDAK dibatasi satu peran, karena isinya menyesuaikan siapa
// yang meminta: buyer melihat pesanannya sendiri, seller melihat pesanan masuk
// untuk listing miliknya, admin melihat semua. Penyaringan itu dilakukan di
// dalam controller karena butuh membaca req.user.role.
router.get("/", booking.getBookings); // isi daftar menyesuaikan role

// GET /api/bookings/:id
// Detail satu pesanan. Controller memeriksa apakah pengguna berhak melihatnya
// (buyer pemesan, seller pemilik listing, atau admin). Tanpa pemeriksaan itu,
// buyer bisa mengintip pesanan orang lain hanya dengan menebak angka id.
router.get("/:id", booking.getBookingById);

// POST /api/bookings
// Buat pesanan baru. Urutannya: hanya buyer -> periksa isi form -> controller.
// bookingSchema memastikan listing_id ada, participants berupa angka 1-100,
// dan seterusnya, supaya controller tidak perlu memeriksa bentuk data lagi.
router.post("/", buyerOnly, validate(bookingSchema), booking.createBooking);

// PATCH /api/bookings/:id/payment
// Buyer mengunggah bukti transfer. Urutan satpam:
//   1. buyerOnly      = hanya buyer yang boleh
//   2. uploadImage    = terima satu foto, simpan ke uploads/payments/
//   3. validate       = periksa teks form (nama pengirim, bank)
//   4. controller     = simpan ke database
//
// PENTING: uploadImage HARUS SEBELUM validate.
// Alasannya: pada form-data (bukan JSON), isi teks baru terbaca SETELAH multer
// (di dalam uploadImage) memprosesnya. Kalau validate dijalankan lebih dulu,
// req.body masih kosong dan semua kolom dianggap tidak diisi.
router.patch(
  "/:id/payment",
  buyerOnly,
  uploadImage("payments"),
  validate(paymentSchema),
  booking.uploadPayment,
);

// PATCH /api/bookings/:id/verify
// Seller menyetujui atau menolak bukti transfer.
// verifyPaymentSchema memastikan approve berupa true/false, dan kalau menolak,
// alasannya wajib diisi.
router.patch("/:id/verify", sellerOnly, validate(verifyPaymentSchema), booking.verifyPayment);

// PATCH /api/bookings/:id/complete
// Seller menandai pesanan selesai. Tidak memakai validate karena tidak ada data
// form yang dikirim — semua yang dibutuhkan sudah ada di database.
router.patch("/:id/complete", sellerOnly, booking.completeBooking);

// PATCH /api/bookings/:id/cancel
// Batalkan pesanan. allowRoles("buyer", "seller") = DUA peran itu boleh.
// Aturan siapa boleh membatalkan pada status apa berbeda per peran, dan itu
// diperiksa di dalam controller (buyer bisa saja tidak boleh setelah dibayar).
router.patch(
  "/:id/cancel",
  allowRoles("buyer", "seller"),
  validate(cancelSchema),
  booking.cancelBooking,
);

// POST /api/bookings/:id/review
// Buyer memberi ulasan setelah pesanan selesai.
// reviewSchema memastikan rating bilangan bulat 1-5.
router.post("/:id/review", buyerOnly, validate(reviewSchema), booking.createReview);

// "export default" = jadikan router ini isi utama file, supaya app.js bisa
// mengimpornya dan memasangnya di alamat /api/bookings.
export default router;
