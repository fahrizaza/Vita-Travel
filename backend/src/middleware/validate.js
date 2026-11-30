// =============================================================================
// middleware/validate.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Satpam pemeriksa isi form. Sebelum data dari aplikasi Flutter sampai ke controller,
//   middleware ini memeriksa apakah isinya sesuai aturan (misalnya email valid,
//   password minimal 8 karakter). Kalau tidak sesuai, request langsung ditolak
//   dengan daftar kesalahan per field.
//
// DIPAKAI OLEH SIAPA?
//   - Semua file di routes/ memakai validate(schema) di rute yang menerima data,
//     misalnya: router.post("/register", validate(registerSchema), auth.register).
//   - Aturannya (schema) didefinisikan di src/validators.js memakai paket "zod".
//
// ALURNYA GARIS BESAR
//   1. Rute memasang validate(schemaYangCocok).
//   2. Saat request masuk, isi req.body dicek dengan schema.
//   3. Kalau tidak valid -> lempar ApiError 400 berisi daftar error. Controller tidak dijalankan.
//   4. Kalau valid -> req.body diganti dengan versi yang sudah dibersihkan
//      (misalnya spasi di ujung dibuang, teks angka diubah jadi angka), lalu next().
//
// ISTILAH PENTING
//   - Middleware : fungsi "satpam" yang berdiri di antara request dan controller.
//     Kalau lolos ia memanggil next() ("silakan lanjut").
//   - Schema (skema) : daftar aturan yang menjelaskan bentuk data yang benar.
//     Analogi: formulir pendaftaran yang menyebut kolom apa saja yang wajib diisi dan formatnya.
// =============================================================================
//
// "import" artinya meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// ApiError = error buatan kita yang membawa kode status HTTP (lihat utils/response.js).
import { ApiError } from "../utils/response.js";

// Di bawah ini adalah penjelasan fungsi validate.
// validate adalah "pabrik satpam": ia menerima schema (aturan), lalu mengembalikan
// fungsi middleware yang siap dipasang di rute.
// "export" = boleh dipakai file lain. "function" = membuat fungsi bernama.
/**
 * Validasi req.body memakai schema zod (lihat src/validators.js).
 * Jika tidak valid, response 400 berisi daftar error per field.
 */
export function validate(schema) {
  // Fungsi dalam ini adalah middleware yang sebenarnya, dengan tiga parameter:
  // req (isi permintaan), res (alat untuk menjawab), next (tombol "silakan lanjut").
  // "=>" adalah arrow function, cara singkat menulis fungsi.
  return (req, res, next) => {
    // safeParse = periksa data dengan aman: tidak melempar error, tetapi mengembalikan
    // objek berisi success (true/false) beserta hasilnya.
    // "??" artinya "kalau kiri kosong (null/undefined), pakai kanan": kalau req.body kosong,
    // periksa objek kosong {} supaya hasilnya berupa pesan "field wajib diisi", bukan crash.
    const result = schema.safeParse(req.body ?? {});
    // "!" artinya "bukan". Jadi: kalau pemeriksaan TIDAK sukses...
    if (!result.success) {
      // result.error.issues = daftar semua masalah yang ditemukan.
      // .map(...) = ubah tiap masalah menjadi bentuk yang lebih sederhana: { field, message }.
      // issue.path = lokasi field yang salah (array), .join(".") menggabungnya jadi teks, misalnya "email".
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      // Lempar ApiError 400 (Bad Request, permintaan salah). Pesan utama diambil dari error pertama,
      // sedangkan daftar lengkapnya dikirim sebagai "errors". errors[0] = elemen pertama array.
      // "throw" membuat fungsi berhenti seketika; errorHandler yang akan menjawab klien.
      throw new ApiError(400, errors[0].message, errors);
    }
    // Ganti req.body dengan data yang sudah dibersihkan zod (result.data),
    // sehingga controller menerima data yang rapi dan tipenya benar.
    req.body = result.data;
    // Semua beres, silakan lanjut ke middleware atau controller berikutnya.
    next();
  };
}
