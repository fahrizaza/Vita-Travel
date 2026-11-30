#!/usr/bin/env node
// =============================================================================
// tools/vercel-ca.mjs
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Mengirim isi sertifikat CA Aiven (backend/certs/aiven-ca.pem) ke Environment
//   Variable Vercel bernama DATABASE_CA.
//
// KENAPA PERLU?
//   Saat API dideploy, Vercel menggabungkan semua berkas menjadi satu bundel fungsi.
//   Berkas di luar folder sumber tidak selalu ikut, dan `certs/aiven-ca.pem` tidak
//   ditemukan di runtime — terlihat di log:
//
//     PERINGATAN: database di pg-...aivencloud.com memakai SSL tetapi CA-nya
//     belum tersedia ... simpan sebagai /var/task/certs/aiven-ca.pem
//
//   Tanpa CA, koneksi masih terenkripsi tetapi identitas server TIDAK diverifikasi.
//   src/config.js sudah menyediakan jalan keluar: kalau berkasnya tidak ada, ia
//   membaca process.env.DATABASE_CA. Jadi cukup kirim isi berkas itu sebagai
//   variabel lingkungan.
//
// KENAPA TIDAK DITEMPEK MANUAL DI DASHBOARD?
//   Sertifikatnya 30-an baris dengan tanda hubung dan baris baru. Menempel manual
//   mudah memotong atau mengubah baris baru, dan kesalahannya muncul sebagai galat
//   SSL yang samar. Skrip ini membaca berkas apa adanya.
//
// CARA MENJALANKAN:
//   cd backend
//   node tools/vercel-ca.mjs
//
//   Isi sertifikat TIDAK dicetak. Yang dilaporkan hanya jumlah baris dan panjangnya.
// =============================================================================

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BACKEND_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CERT_PATH = path.join(BACKEND_DIR, "certs", "aiven-ca.pem");

// Pastikan berkasnya ada sebelum melakukan apa pun.
if (!fs.existsSync(CERT_PATH)) {
  console.error(`Sertifikat tidak ditemukan: ${CERT_PATH}`);
  process.exit(1);
}

// utf8 = baca sebagai teks. Tanpa ini, hasilnya Buffer dan yang terkirim adalah byte mentah.
const isi = fs.readFileSync(CERT_PATH, "utf8");

// Pemeriksaan dasar: sertifikat PEM harus punya pembuka dan penutup.
// Kalau tidak, lebih baik berhenti sekarang daripada menghasilkan galat SSL di server.
if (!isi.includes("BEGIN CERTIFICATE") || !isi.includes("END CERTIFICATE")) {
  console.error("Isi berkas tidak tampak seperti sertifikat PEM (tidak ada BEGIN/END CERTIFICATE).");
  process.exit(1);
}

const sasaran = process.argv.includes("--preview") ? "production,preview" : "production";

try {
  // Nilai dikirim lewat STDIN, bukan argumen perintah, supaya tidak terlihat di
  // daftar proses.
  execFileSync(
    "vercel",
    ["env", "add", "DATABASE_CA", "--environment", sasaran, "--force", "--yes"],
    { cwd: BACKEND_DIR, input: isi, stdio: ["pipe", "pipe", "pipe"] },
  );
  const baris = isi.split("\n").length;
  console.log(`OK   DATABASE_CA terpasang (${isi.length} karakter, ${baris} baris)`);
  console.log("     Deploy ulang agar berlaku: vercel --prod --yes");
} catch (error) {
  // Pesan galat dari vercel bisa memuat isi variabel; hanya kode keluarnya dilaporkan.
  console.error(`GAGAL memasang DATABASE_CA (kode ${error.status ?? "?"})`);
  process.exit(1);
}
