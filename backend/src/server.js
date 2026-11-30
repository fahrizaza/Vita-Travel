// =============================================================================
// server.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Ini "tombol power" backend Vita Travel. Waktu kamu menjalankan "npm start"
//   atau "npm run dev", file inilah yang pertama kali dijalankan Node.js.
//   Tugasnya cuma satu: menyalakan server supaya mulai "mendengarkan" permintaan
//   (request) dari aplikasi Flutter atau browser.
//
// DIPAKAI OLEH SIAPA?
//   - package.json: skrip "start" dan "dev" menjalankan file ini ("node src/server.js").
//   - Tidak ada file lain yang meng-import file ini, karena ini titik awal program
//     (sering disebut "entry point").
//
// ALURNYA GARIS BESAR
//   1. Ambil "app" (aplikasi Express yang rute-rutenya sudah lengkap) dari app.js.
//   2. Ambil nomor PORT dari config.js.
//   3. Suruh app mendengarkan di PORT itu, lalu cetak pesan "berjalan" ke terminal.
//
// KENAPA app.js DIPISAH DARI server.js?
//   Supaya file tes (tests/api.test.js) bisa memakai "app" tanpa benar-benar
//   menyalakan server di sebuah port. Analogi: app.js = restoran lengkap dengan
//   dapur dan menu, server.js = membuka pintu restoran. Waktu tes, kita cukup
//   "mencicipi masakan" tanpa perlu membuka pintu untuk pelanggan.
// =============================================================================
//
// "import" artinya meminjam kode dari file/paket lain supaya bisa dipakai di file ini.
// "from" menunjukkan lokasi file/paket yang dipinjam. "./app.js" artinya file app.js
// yang ada di folder yang sama dengan file ini (tanda "./" = folder ini).
// "app" tanpa kurung kurawal berarti kita mengambil isi "export default" dari file itu.
import app from "./app.js";
// Tanda kurung kurawal { } dipakai untuk mengambil satu nilai bernama (named export).
// Di sini kita hanya mengambil PORT dari config.js, yaitu nomor "pintu" tempat server
// menerima tamu (contoh: 3001).
import { PORT } from "./config.js";

// app.listen = "nyalakan server dan mulai dengarkan request di PORT ini".
// Argumen kedua adalah fungsi callback: fungsi yang dijalankan SATU KALI
// begitu server sudah siap menerima request.
// "() => { ... }" adalah arrow function, cara singkat menulis fungsi tanpa nama.
app.listen(PORT, () => {
  // console.log = mencetak tulisan ke terminal supaya kita tahu server sudah hidup.
  // Tulisan di dalam tanda backtick (`...`) disebut template literal.
  // Bagian ${PORT} akan diganti dengan nilai variabel PORT, jadi hasilnya misalnya
  // "http://localhost:3001/api".
  console.log(`Vita Travel API berjalan di http://localhost:${PORT}/api`);
});
