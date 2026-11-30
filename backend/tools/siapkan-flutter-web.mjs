#!/usr/bin/env node
// =============================================================================
// tools/siapkan-flutter-web.mjs
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Membangun aplikasi Flutter web lalu menyalin hasilnya ke backend/public/,
//   supaya bisa ikut ter-deploy bersama REST API dalam SATU project Vercel.
//
// KENAPA PERLU DISALIN, BUKAN DIBIARKAN DI mobile/build/web?
//   Vercel hanya mengunggah isi folder proyek yang di-link (di sini: backend/).
//   Berkas di luar folder itu tidak ikut. Dengan menyalinnya ke backend/public/,
//   Vercel menyajikan Flutter sebagai berkas statis, sementara Express tetap
//   menangani /api — keduanya di satu alamat.
//
// KENAPA TIDAK DIBIARKAN DI GIT?
//   Hasil build 45 MB dan selalu bisa dibuat ulang. Yang disimpan di git hanya
//   sumbernya (mobile/lib, mobile/pubspec.yaml). Folder backend/public/ sudah
//   masuk .gitignore.
//
// CARA MENJALANKAN:
//   cd backend
//   node tools/siapkan-flutter-web.mjs https://ALAMAT-API.vercel.app/api
//
//   Argumen alamat API WAJIB diisi: alamat itu ditanam ke dalam build saat
//   kompilasi, bukan dibaca saat aplikasi berjalan. Kalau salah, aplikasi akan
//   tampil kosong tanpa pesan galat yang jelas.
// =============================================================================

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BACKEND_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MOBILE_DIR = path.resolve(BACKEND_DIR, "..", "mobile");
const PUBLIC_DIR = path.join(BACKEND_DIR, "public");
const BUILD_DIR = path.join(MOBILE_DIR, "build", "web");

// Lokasi Flutter SDK di mesin ini. Tidak ada di PATH, jadi dipanggil absolut.
const FLUTTER = "/Users/fahrimacbook/develop/flutter/bin/flutter";

const apiUrl = process.argv[2];

// Tanpa alamat API, build akan memakai nilai bawaan (localhost) dan aplikasi
// yang di-deploy tidak akan bisa menghubungi server. Lebih baik berhenti di sini.
if (!apiUrl) {
  console.error(
    "Alamat API belum diberikan.\n\n" +
      "Pakai:\n" +
      "  node tools/siapkan-flutter-web.mjs https://ALAMAT-API.vercel.app/api\n",
  );
  process.exit(1);
}

// Alamat harus lengkap sampai /api, dan memakai https (Vercel selalu https).
if (!/^https:\/\/.+\/api$/.test(apiUrl)) {
  console.error(
    `Alamat API tidak sesuai pola: ${apiUrl}\n` +
      "Harus berbentuk https://sesuatu.vercel.app/api",
  );
  process.exit(1);
}

console.log(`Membangun Flutter web dengan API_URL=${apiUrl}`);

// Jalankan flutter build. stdio "inherit" = keluaran Flutter tampil apa adanya,
// supaya kalau gagal, pesan galatnya tidak tertelan.
try {
  execFileSync(
    FLUTTER,
    ["build", "web", "--release", `--dart-define=API_URL=${apiUrl}`],
    { cwd: MOBILE_DIR, stdio: "inherit" },
  );
} catch {
  console.error("\nBuild Flutter gagal. Perbaiki pesan di atas, lalu jalankan ulang.");
  process.exit(1);
}

// Pastikan hasil build benar-benar ada sebelum menyalin.
if (!fs.existsSync(path.join(BUILD_DIR, "main.dart.js"))) {
  console.error(`Hasil build tidak ditemukan di ${BUILD_DIR}`);
  process.exit(1);
}

// Salin bersih: folder lama dihapus dulu supaya berkas dari build sebelumnya
// tidak tertinggal. Tanpa ini, berkas usang bisa ikut ter-deploy dan membuat
// bingung saat mencari sumber masalah.
fs.rmSync(PUBLIC_DIR, { recursive: true, force: true });
fs.cpSync(BUILD_DIR, PUBLIC_DIR, { recursive: true });

// Hitung hasilnya untuk dilaporkan.
function hitungBerkas(folder) {
  let jumlah = 0;
  for (const isi of fs.readdirSync(folder, { withFileTypes: true })) {
    const alamat = path.join(folder, isi.name);
    jumlah += isi.isDirectory() ? hitungBerkas(alamat) : 1;
  }
  return jumlah;
}

console.log(`\nSelesai. ${hitungBerkas(PUBLIC_DIR)} berkas disalin ke backend/public/`);
console.log("Sekarang jalankan: vercel --prod");
