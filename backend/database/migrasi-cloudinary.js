#!/usr/bin/env node
// =============================================================================
// database/migrasi-cloudinary.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Memindahkan gambar yang SUDAH ADA di folder backend/uploads/ ke Cloudinary.
//
// KENAPA PERLU?
//   Ada 18 gambar contoh yang dirujuk oleh baris database (foto listing, foto
//   destinasi, bukti transfer). Kalau API dipindah ke Vercel tanpa memindahkan
//   gambar ini, semua foto akan gagal dimuat di aplikasi — padahal datanya ada.
//
// BAGUSNYA, DATABASE TIDAK PERLU DIUBAH SAMA SEKALI.
//   public_id Cloudinary sengaja dibuat SAMA PERSIS dengan path di database,
//   hanya tanpa ekstensi. Contoh:
//     path di database : listings/1731400000-123456789.jpg
//     public_id        : listings/1731400000-123456789    (+ format "jpg")
//   Karena itu setelah migrasi, alamat gambar yang disusun fileUrl() otomatis
//   mengarah ke Cloudinary tanpa satu baris database pun disentuh.
//
// CARA MENJALANKAN:
//   cd backend
//   node database/migrasi-cloudinary.js
//
//   Butuh CLOUDINARY_URL (atau tiga variabel CLOUDINARY_*) di .env.
//   Skrip ini aman dijalankan ULANG: berkas yang sudah ada di Cloudinary
//   dilewati, tidak diunggah dua kali.
// =============================================================================

import fs from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { CLOUDINARY, UPLOAD_DIR } from "../src/config.js";

// Kalau kredensial belum diisi, tidak ada yang bisa dikerjakan. Berhenti dengan
// pesan yang jelas, bukan galat samar di tengah jalan.
if (!CLOUDINARY) {
  console.error(
    "CLOUDINARY belum diisi di backend/.env.\n" +
      "Isi CLOUDINARY_URL=cloudinary://KEY:SECRET@CLOUD, lalu jalankan ulang skrip ini.",
  );
  process.exit(1);
}

// Beri tahu paket Cloudinary kredensialnya.
cloudinary.config({
  cloud_name: CLOUDINARY.cloud_name,
  api_key: CLOUDINARY.api_key,
  api_secret: CLOUDINARY.api_secret,
  secure: true,
});

// Ekstensi yang bisa ditangani Cloudinary sebagai gambar.
const EKSTENSI = new Set([".jpg", ".jpeg", ".png", ".webp"]);

/**
 * Cari semua berkas gambar di dalam folder, termasuk subfoldernya.
 * Hasilnya daftar alamat lengkap, misalnya:
 *   /.../backend/uploads/listings/1731-123.jpg
 */
function cariGambar(folder) {
  const hasil = [];
  // readdirSync dengan withFileTypes = sekaligus tahu mana folder, mana berkas.
  for (const isi of fs.readdirSync(folder, { withFileTypes: true })) {
    const alamat = path.join(folder, isi.name);
    // Kalau folder: telusuri lagi (rekursif).
    if (isi.isDirectory()) hasil.push(...cariGambar(alamat));
    // Kalau berkas dengan ekstensi gambar: catat.
    else if (EKSTENSI.has(path.extname(isi.name).toLowerCase())) hasil.push(alamat);
  }
  return hasil;
}

async function main() {
  // Kalau folder uploads tidak ada, tidak ada yang perlu dipindah.
  if (!fs.existsSync(UPLOAD_DIR)) {
    console.log("Folder uploads/ tidak ada. Tidak ada yang perlu dipindah.");
    return;
  }

  const daftar = cariGambar(UPLOAD_DIR);
  console.log(`Ditemukan ${daftar.length} gambar di ${UPLOAD_DIR}\n`);

  let berhasil = 0;
  let dilewati = 0;
  let gagal = 0;

  for (const alamat of daftar) {
    // path.relative mengubah alamat lengkap menjadi path relatif terhadap uploads/.
    // Contoh: ".../uploads/listings/1731-123.jpg" -> "listings/1731-123.jpg"
    // path.sep diganti "/" karena Cloudinary selalu memakai garis miring.
    const relatif = path.relative(UPLOAD_DIR, alamat).split(path.sep).join("/");
    // public_id = path relatif TANPA ekstensi (lihat penjelasan di atas).
    const publicId = relatif.replace(/\.[^./]+$/, "");

    try {
      // Cek dulu apakah berkas ini sudah ada di Cloudinary.
      // Kalau sudah, lewati — supaya skrip aman dijalankan berkali-kali.
      try {
        await cloudinary.api.resource(publicId, { resource_type: "image" });
        console.log(`  LEWATI  ${relatif} (sudah ada di Cloudinary)`);
        dilewati += 1;
        continue;
      } catch {
        // Galat di sini berarti "belum ada", dan itu memang yang diharapkan.
        // Jadi jangan dianggap gagal — lanjut ke langkah unggah.
      }

      // Unggah berkas. upload() menerima alamat berkas lokal sebagai argumen pertama.
      // public_id dan resource_type ditulis eksplisit supaya namanya sama dengan
      // yang tercatat di database.
      await cloudinary.uploader.upload(alamat, {
        public_id: publicId,
        resource_type: "image",
        overwrite: false,
      });
      console.log(`  OK      ${relatif}`);
      berhasil += 1;
    } catch (error) {
      // Satu berkas gagal tidak boleh menghentikan seluruh migrasi.
      // Kesalahannya dicatat, lalu lanjut ke berkas berikutnya.
      console.error(`  GAGAL   ${relatif} -> ${error.message}`);
      gagal += 1;
    }
  }

  console.log(
    `\nSelesai. Berhasil: ${berhasil} | Dilewati: ${dilewati} | Gagal: ${gagal}`,
  );
  // Kode keluar 1 kalau ada yang gagal, supaya mudah diperiksa dari skrip lain.
  if (gagal > 0) process.exitCode = 1;
}

main();
