// =============================================================================
// db.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   "Jembatan" antara backend dan database PostgreSQL. File ini membuat satu
//   "pool" (kolam koneksi) yang dipakai bersama oleh seluruh controller dan
//   middleware, serta menyediakan fungsi transaction() untuk menjalankan
//   beberapa query sekaligus secara aman.
//
// DIPAKAI OLEH SIAPA?
//   - Semua controller (auth, booking, listing, dst.) dan middleware/auth.js
//     memakai "pool" untuk menjalankan query SQL.
//   - auth.controller.js (register) dan booking.controller.js (createBooking) memakai transaction().
//   - database/setup.js, database/seed.js, dan tests/api.test.js juga memakainya.
//
// ALURNYA GARIS BESAR
//   1. Ambil alamat database (DATABASE_URL) dan pengaturan SSL dari config.js.
//   2. Atur cara pg menerjemahkan angka dan tanggal dari database.
//   3. Buat pool koneksi, lalu export supaya bisa dipakai file lain.
//
// ISTILAH PENTING
//   - Pool (kolam koneksi) : kumpulan sambungan ke database yang sudah dibuka dan
//     siap dipakai ulang. Analogi: parkiran ojek online. Kalau butuh, tinggal ambil
//     satu yang menganggur, tidak perlu memanggil ojek baru tiap kali.
//   - Transaksi : beberapa langkah yang dianggap satu paket. Semua berhasil atau
//     semuanya dibatalkan. Analogi: transfer uang. Saldo A berkurang DAN saldo B
//     bertambah harus terjadi bersamaan, tidak boleh hanya salah satu.
// =============================================================================
//
// "import" artinya meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// pg = paket "node-postgres", yaitu driver (penerjemah) agar Node.js bisa bicara
// dengan database PostgreSQL.
import pg from "pg";
// Kurung kurawal { } = mengambil nilai bernama (named export) dari config.js.
// DATABASE_URL = alamat database, DATABASE_SSL = pengaturan koneksi aman ke database.
import { DATABASE_URL, DATABASE_SSL } from "./config.js";

// Secara default pg mengembalikan NUMERIC/COUNT sebagai string dan DATE sebagai objek Date.
// Ubah agar angka menjadi number dan tanggal tetap teks "YYYY-MM-DD".
// setTypeParser = "aturan penerjemah": kalau database mengirim tipe data tertentu,
// pakai fungsi ini untuk mengubahnya menjadi nilai JavaScript.
// NUMERIC = angka desimal di PostgreSQL (misalnya harga, rata-rata rating).
// Fungsi "Number" bawaan JavaScript dipakai sebagai penerjemah: teks "150000" menjadi angka 150000.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, Number);
// INT8 = bilangan bulat besar (bigint). Hasil COUNT(*) dan SUM() di PostgreSQL bertipe ini.
// Tanpa baris ini, hasil COUNT akan berupa teks, misalnya "5" bukan 5.
pg.types.setTypeParser(pg.types.builtins.INT8, Number);
// DATE = tanggal tanpa jam. "(value) => value" adalah arrow function yang mengembalikan
// teks apa adanya, jadi tanggal tetap berbentuk "2026-11-26" dan tidak berubah jadi objek Date
// (yang bisa bergeser sehari karena zona waktu).
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

// "const" = membuat variabel yang nilainya tidak boleh diganti.
// "new pg.Pool(...)" membuat kolam koneksi baru.
// connectionString = alamat lengkap database, ssl = pengaturan koneksi aman.
//
// KENAPA ADA BATAS "max"?
//   Aiven membatasi 20 koneksi untuk seluruh layanan. Di server biasa, satu proses
//   Node.js membuka satu pool, jadi aman. Di Vercel (serverless), SETIAP instans
//   fungsi membuat pool sendiri-sendiri — sepuluh permintaan bersamaan berarti
//   sepuluh pool, dan koneksi bisa habis dengan galat "too many clients already".
//   Karena itu jumlah koneksi per instans dibatasi lewat DATABASE_POOL_MAX.
//   Nilai bawaannya 10 (cukup untuk server biasa); di Vercel isi dengan 1.
//   "Number(...)" mengubah teks dari .env menjadi angka, karena process.env selalu teks.
const POOL_MAX = Number(process.env.DATABASE_POOL_MAX || 10);
const pool = new pg.Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_SSL,
  max: POOL_MAX,
  // idleTimeoutMillis = tutup koneksi yang menganggur lebih dari 10 detik.
  // Di serverless, koneksi menganggur tetap dihitung oleh Aiven, jadi lebih baik
  // dilepas cepat daripada menahan slot yang tidak dipakai.
  idleTimeoutMillis: 10_000,
});

// Dokumentasi bawaan di bawah menjelaskan fungsi transaction.
/**
 * Menjalankan beberapa query sebagai satu transaksi:
 * jika salah satu gagal, semua perubahan dibatalkan (ROLLBACK).
 */
// "export" = fungsi ini boleh dipakai file lain.
// "async" = fungsi ini mengandung proses yang butuh waktu (bicara ke database),
// dan hasilnya berupa Promise ("janji" bahwa hasilnya akan datang nanti).
// "callback" = fungsi yang dititipkan pemanggil; isinya langkah-langkah query yang mau dijalankan.
export async function transaction(callback) {
  // "await" = tunggu sampai proses selesai dulu, baru lanjut ke baris berikutnya.
  // pool.connect() meminjam satu koneksi dari kolam. Koneksi ini harus dikembalikan nanti.
  const client = await pool.connect();
  // try/catch/finally = "coba jalankan; kalau error, tangani; apa pun hasilnya, bereskan di akhir".
  try {
    // BEGIN = perintah SQL untuk memulai transaksi (mulai "paket").
    await client.query("BEGIN");
    // Jalankan langkah-langkah titipan pemanggil, memakai koneksi yang sama
    // supaya semuanya ikut dalam transaksi ini.
    const result = await callback(client);
    // COMMIT = perintah SQL untuk "simpan permanen semua perubahan di paket ini".
    await client.query("COMMIT");
    // return = kirim hasil kembali ke pemanggil fungsi.
    return result;
  } catch (error) {
    // Kalau ada langkah yang gagal, masuk ke sini.
    // ROLLBACK = perintah SQL untuk "batalkan semua perubahan di paket ini", seperti tombol undo.
    await client.query("ROLLBACK");
    // throw = lempar lagi error-nya ke pemanggil, supaya errorHandler bisa menjawab klien.
    throw error;
  } finally {
    // finally selalu dijalankan, baik sukses maupun gagal.
    // release = kembalikan koneksi ke kolam supaya bisa dipakai request lain.
    // Kalau lupa baris ini, koneksi habis dan server jadi macet.
    client.release();
  }
}

// "export default" = isi utama file ini. File lain mengimpornya dengan: import pool from "../db.js".
export default pool;
