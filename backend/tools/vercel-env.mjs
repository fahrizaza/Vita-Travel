#!/usr/bin/env node
// =============================================================================
// tools/vercel-env.mjs
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Menyalin variabel lingkungan dari backend/.env ke Environment Variables
//   proyek Vercel, tanpa nilainya pernah ditampilkan di layar atau di chat.
//
// KENAPA PERLU SKRIP?
//   `vercel env add` biasanya menanyakan satu nilai pada satu waktu. Menyalin
//   4 variabel secara manual berarti 4 kali menempel rahasia. Skrip ini membaca
//   .env langsung dari disk dan meneruskannya ke Vercel, lalu hanya MELAPORKAN
//   NAMA dan PANJANG nilainya — bukan isinya.
//
// CARA MENJALANKAN:
//   cd backend
//   node tools/vercel-env.mjs
//
//   Tambahkan --preview kalau ingin variabel juga dipasang untuk Preview,
//   bukan hanya Production.
// =============================================================================

import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Lokasi folder backend/ (satu tingkat di atas tools/).
const BACKEND_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Baca .env ke dalam process.env. Hasilnya tidak dicetak.
dotenv.config({ path: path.join(BACKEND_DIR, ".env"), quiet: true });

// Variabel yang WAJIB ada di Vercel supaya API bisa berjalan.
// PORT sengaja tidak didaftarkan: Vercel menentukan port sendiri.
// TEST_DATABASE_URL juga tidak: database uji hanya untuk laptop.
//
// Tiga variabel CLOUDINARY_* dipakai untuk fitur unggah gambar. Tanpa ketiganya,
// Vercel jatuh ke mode disk dan setiap unggahan dijawab 503, karena sistem berkas
// fungsi Vercel hanya-baca. Nilainya dibaca dari .env, jadi rahasianya tidak
// pernah ditulis ulang di dalam kode ini.
const WARTAWAN = [
  "DATABASE_URL",
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

// Nilai yang ditetapkan langsung di skrip (bukan dari .env), karena nilainya
// bergantung pada tempat API dijalankan, bukan pada rahasia.
const TETAP = {
  // Aiven hanya mengizinkan 20 koneksi untuk SELURUH layanan, sedangkan setiap
  // instans fungsi Vercel membuat kolam sendiri. Satu koneksi per instans.
  DATABASE_POOL_MAX: "1",
  // Agar Express berjalan dalam mode produksi (pesan galat tidak bocor ke klien).
  NODE_ENV: "production",
};

// Environment sasaran. Bawaannya production; "--preview" menambahkan preview.
const sasaran = process.argv.includes("--preview") ? "production,preview" : "production";

// Jalankan satu perintah vercel. execFileSync dipakai (bukan exec) agar argumen
// dikirim apa adanya tanpa melewati shell.
//
// PENTING: nilai dikirim lewat STDIN, bukan lewat argumen "--value".
// Argumen perintah bisa terlihat sesaat di daftar proses (ps) milik pengguna lain
// di mesin yang sama; stdin tidak. Karena itu rahasia tidak pernah menyentuh argv.
function setEnv(nama, nilai) {
  execFileSync(
    "vercel",
    ["env", "add", nama, "--environment", sasaran, "--force", "--yes"],
    { cwd: BACKEND_DIR, input: nilai, stdio: ["pipe", "pipe", "pipe"] },
  );
}

let berhasil = 0;
let gagal = 0;

// --- 1. Variabel dari .env ---
for (const nama of WARTAWAN) {
  const nilai = process.env[nama];
  if (!nilai) {
    console.log(`  LEWATI  ${nama} (tidak ada di .env)`);
    continue;
  }
  try {
    setEnv(nama, nilai);
    // HANYA nama dan panjang yang dilaporkan. Nilai tidak pernah dicetak.
    console.log(`  OK      ${nama} (${nilai.length} karakter)`);
    berhasil += 1;
  } catch (error) {
    // Pesan galat dari vercel bisa memuat nilai, jadi hanya kode keluarnya dipakai.
    console.log(`  GAGAL   ${nama} (kode ${error.status ?? "?"})`);
    gagal += 1;
  }
}

// --- 2. Nilai tetap ---
for (const [nama, nilai] of Object.entries(TETAP)) {
  try {
    setEnv(nama, nilai);
    console.log(`  OK      ${nama} = ${nilai}`);
    berhasil += 1;
  } catch (error) {
    console.log(`  GAGAL   ${nama} (kode ${error.status ?? "?"})`);
    gagal += 1;
  }
}

console.log(`\nSelesai. Berhasil: ${berhasil} | Gagal: ${gagal}`);
if (gagal > 0) process.exitCode = 1;
