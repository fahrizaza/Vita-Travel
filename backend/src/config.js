// =============================================================================
// config.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Pusat pengaturan backend. File ini membaca isi file ".env" (tempat rahasia
//   seperti alamat database dan JWT_SECRET) lalu membagikannya ke file lain
//   dalam bentuk variabel yang rapi: PORT, DATABASE_URL, JWT_SECRET, dan seterusnya.
//   Analogi: ini "papan pengumuman" berisi semua pengaturan, jadi file lain
//   tidak perlu membaca .env sendiri-sendiri.
//
// DIPAKAI OLEH SIAPA?
//   - server.js           : mengambil PORT.
//   - app.js              : mengambil UPLOAD_DIR (folder gambar).
//   - db.js               : mengambil DATABASE_URL dan DATABASE_SSL untuk koneksi database.
//   - controllers/auth    : mengambil JWT_SECRET dan JWT_EXPIRES_IN untuk membuat token login.
//   - middleware/auth.js  : mengambil JWT_SECRET untuk memeriksa token.
//   - middleware/upload.js: mengambil UPLOAD_DIR untuk menyimpan gambar.
//
// ALURNYA GARIS BESAR
//   1. Tentukan folder backend/ dan muat file .env ke dalam process.env.
//   2. Cek apakah sedang mode tes. Kalau ya, pakai database dan folder upload khusus tes
//      supaya data asli tidak ikut terhapus.
//   3. Siapkan pengaturan SSL (koneksi aman) untuk database online seperti Aiven.
//   4. Kalau pengaturan wajib (DATABASE_URL, JWT_SECRET) kosong, hentikan program
//      dengan pesan error yang jelas.
// =============================================================================
//
// "import" artinya meminjam kode dari paket/file lain supaya bisa dipakai di file ini.
// fs = modul bawaan Node.js untuk bekerja dengan file (baca, tulis, cek ada/tidak).
// Awalan "node:" menandakan modul ini bawaan Node.js, bukan paket yang dipasang lewat npm.
import fs from "node:fs";
// path = modul bawaan Node.js untuk menyusun alamat folder/file dengan benar di Windows maupun Mac.
import path from "node:path";
// dotenv = paket yang membaca file .env lalu memasukkan isinya ke process.env.
import dotenv from "dotenv";

// "const" = membuat variabel yang nilainya tidak boleh diganti.
// import.meta.dirname = folder tempat file config.js ini berada (yaitu backend/src).
// path.resolve(..., "..") = naik satu tingkat ke folder induk, jadi hasilnya backend/.
// Komentar bawaan di bawah ini menjelaskan alasan BACKEND_DIR.
// Folder backend/ (satu tingkat di atas src/), supaya .env dan uploads/ selalu ketemu
// dari folder mana pun server dijalankan.
const BACKEND_DIR = path.resolve(import.meta.dirname, "..");

// dotenv.config = baca file backend/.env lalu isi process.env dengan pasangan NAMA=nilai di dalamnya.
// process.env = "kotak" bawaan Node.js berisi variabel lingkungan (environment variable).
// path.join = menyambung potongan alamat menjadi satu alamat lengkap.
// quiet: true = jangan cetak pesan tambahan ke terminal.
dotenv.config({ path: path.join(BACKEND_DIR, ".env"), quiet: true });

// NODE_ENV bernilai "test" saat menjalankan "npm test" (diatur oleh file tes).
// "===" artinya "sama persis". Hasilnya true atau false (boolean).
const isTest = process.env.NODE_ENV === "test";

// "export" artinya variabel ini boleh dipinjam (di-import) oleh file lain.
// Tanda "||" artinya "atau": pakai nilai PORT dari .env, dan kalau kosong pakai 3001.
export const PORT = process.env.PORT || 3001;

// Bagian di bawah adalah komentar dokumentasi (JSDoc) yang sudah ada, untuk fungsi buangSslmode.
// Penjelasan sederhananya: sslmode adalah tambahan di ujung alamat database
// (contoh: ...?sslmode=require). Tambahan ini malah merusak pengaturan SSL kita,
// jadi fungsi di bawah ini membuangnya dari alamat.
/**
 * Menghapus parameter `sslmode` dari URI tanpa menyentuh bagian lain URI.
 *
 * Ini bukan kerapian belaka. pg-connection-string v2 membaca `sslmode` lalu MENIMPA
 * objek `ssl` yang kita berikan ke pg.Pool, dan pada versi itu `sslmode=require`
 * diperlakukan sama dengan `verify-full`. Akibatnya sertifikat Aiven — yang diterbitkan
 * CA milik Aiven sendiri, bukan CA publik — ditolak dengan galat
 * "self-signed certificate in certificate chain", padahal kita sudah memegang CA-nya.
 * Yang mengejutkan: yang dipakai justru sslmode dari URI, bukan objek ssl kita, sehingga
 * CA tersebut hilang tanpa peringatan apa pun.
 *
 * Setelah parameter ini dibuang, pengaturan SSL sepenuhnya berasal dari DATABASE_SSL.
 */
// "function" = membuat fungsi, yaitu sekumpulan langkah yang diberi nama supaya bisa dipanggil
// berulang kali. "url" di dalam kurung adalah bahan masukan (parameter) fungsi ini.
function buangSslmode(url) {
  // "if" = kalau kondisinya benar, jalankan perintah setelahnya.
  // "!url" = url kosong/tidak ada. "return" = hentikan fungsi dan kirim nilai balik.
  // Kalau url kosong, kembalikan apa adanya (tidak ada yang perlu dibersihkan).
  if (!url) return url;
  // url.split("?") memotong teks di tanda "?" menjadi dua bagian dalam sebuah array (daftar).
  // Contoh: "postgres://host/db?sslmode=require" -> ["postgres://host/db", "sslmode=require"].
  // Tanda [pokok, query] = ambil isi array itu satu-satu ke dua variabel (destructuring).
  // pokok = alamat utama, query = bagian setelah tanda tanya.
  const [pokok, query] = url.split("?");
  // Kalau tidak ada bagian setelah "?", tidak ada sslmode yang perlu dibuang.
  if (!query) return url;

  // URLSearchParams = alat bawaan untuk membaca pasangan nama=nilai di bagian query.
  const sisa = new URLSearchParams(query);
  // Hapus parameter bernama "sslmode" saja, parameter lain dibiarkan.
  sisa.delete("sslmode");
  // Ubah kembali menjadi teks, misalnya "a=1&b=2". Kalau kosong hasilnya "".
  const queryBaru = sisa.toString();
  // Tanda "?" dan ":" di bawah adalah ternary: "kalau queryBaru ada isinya, tempel kembali
  // setelah tanda ?, kalau tidak, cukup pakai alamat utama".
  // Backtick (`...`) dengan ${...} adalah template literal untuk menyisipkan variabel ke teks.
  return queryBaru ? `${pokok}?${queryBaru}` : pokok;
}

// Ambil alamat database dari .env, lalu bersihkan lewat buangSslmode.
// Kalau sedang tes, pakai TEST_DATABASE_URL (database khusus tes, isinya boleh dihapus-hapus).
// Kalau tidak, pakai DATABASE_URL (database yang sebenarnya).
export const DATABASE_URL = buangSslmode(
  isTest ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL,
);
// JWT_SECRET = kata sandi rahasia server untuk menandatangani token login (JWT).
// Siapa pun yang tahu rahasia ini bisa memalsukan token, jadi jangan pernah dibagikan.
export const JWT_SECRET = process.env.JWT_SECRET;
// JWT_EXPIRES_IN = berapa lama token berlaku. "7d" artinya 7 hari. Setelah itu harus login ulang.
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
// UPLOAD_DIR = folder tempat gambar hasil upload disimpan.
// Saat tes dipakai folder terpisah "uploads-test" supaya gambar asli tidak tercampur.
export const UPLOAD_DIR = path.join(BACKEND_DIR, isTest ? "uploads-test" : "uploads");

// =============================================================================
// CLOUDINARY — PENYIMPANAN GAMBAR DI AWAN (OPSIONAL)
// -----------------------------------------------------------------------------
// KENAPA PERLU?
//   Di server biasa, gambar disimpan di hard disk (folder uploads/). Di Vercel,
//   hard disk bersifat SEMENTARA: setiap kali fungsi dimulai ulang, gambarnya
//   hilang padahal path-nya masih tercatat di database. Akibatnya buyer mengunggah
//   bukti transfer, lalu seller tidak bisa membukanya lagi.
//   Kalau kredensial di bawah diisi, gambar disimpan di Cloudinary dan masalah
//   itu hilang. Kalau TIDAK diisi, aplikasi tetap jalan seperti biasa (disk).
//
// CARA MENGISI (pilih salah satu):
//   1. Satu baris:  CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
//   2. Tiga baris:  CLOUDINARY_CLOUD_NAME=... , CLOUDINARY_API_KEY=... , CLOUDINARY_API_SECRET=...
//
// KENAPA SAAT TES SELALU DISK?
//   Ada tes yang mengambil gambar lewat alamat /uploads/... dari server ini sendiri
//   (tests/api.test.js). Kalau mode awan ikut aktif saat tes, alamat itu tidak ada
//   dan tes gagal — padahal yang diuji bukan Cloudinary, melainkan alur upload.
//   Jadi mode awan sengaja dimatikan saat NODE_ENV=test.
function bacaCloudinary() {
  // Saat tes: paksa mode disk (alasannya di atas).
  if (isTest) return null;

  // Cara 1: satu baris CLOUDINARY_URL berbentuk cloudinary://KEY:SECRET@CLOUD.
  const url = process.env.CLOUDINARY_URL;
  if (url) {
    // new URL() memecah alamat itu menjadi bagian-bagiannya.
    //   protocol "cloudinary:" tidak dipakai; yang dibutuhkan hanya tiga bagian ini.
    //   username = API key, password = API secret, hostname = cloud name.
    // decodeURIComponent dipakai karena karakter khusus di secret ditulis sebagai %XX.
    try {
      const u = new URL(url);
      const hasil = {
        cloud_name: u.hostname,
        api_key: decodeURIComponent(u.username),
        api_secret: decodeURIComponent(u.password),
      };
      if (hasil.cloud_name && hasil.api_key && hasil.api_secret) return hasil;
    } catch {
      // Formatnya salah: jatuh ke cara 2 di bawah, jangan hentikan program.
    }
  }

  // Cara 2: tiga variabel terpisah.
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (cloud_name && api_key && api_secret) return { cloud_name, api_key, api_secret };

  // Tidak ada kredensial: mode disk. Ini keadaan normal untuk pengembangan lokal.
  return null;
}

// Hasilnya objek { cloud_name, api_key, api_secret } atau null.
// "null" berarti mode disk. File lain memeriksa nilai ini untuk memilih cara kerja.
export const CLOUDINARY = bacaCloudinary();

// Cloud name dipakai lagi saat menyusun URL gambar (lihat utils/response.js),
// jadi disimpan sebagai variabel tersendiri supaya tidak perlu menulis CLOUDINARY.cloud_name.
export const CLOUDINARY_CLOUD = CLOUDINARY ? CLOUDINARY.cloud_name : null;

// Dokumentasi bawaan di bawah menjelaskan soal sertifikat CA.
// Singkatnya: sertifikat adalah "KTP digital" server database. Dengan memegang sertifikat
// CA (pihak penerbit), kita bisa memastikan server yang kita hubungi benar-benar milik Aiven.
/**
 * Sertifikat CA untuk database terkelola (Aiven).
 *
 * Aiven menandatangani sertifikat servernya dengan CA miliknya sendiri, jadi CA itu harus
 * diberikan ke pg agar verifikasi berhasil. Sumbernya salah satu dari:
 *   - berkas backend/certs/aiven-ca.pem (unduh dari halaman layanan Aiven), atau
 *   - variabel lingkungan DATABASE_CA, untuk hosting yang tidak menyertakan berkas.
 *
 * Bila keduanya tidak ada — misalnya saat mengembangkan di laptop — SSL dimatikan,
 * karena PostgreSQL lokal menerima koneksi tanpa SSL.
 */
// Lokasi lengkap file sertifikat: backend/certs/aiven-ca.pem.
const CERT_PATH = path.join(BACKEND_DIR, "certs", "aiven-ca.pem");
// "caPem" berisi teks sertifikat. Urutan pilihannya:
//   1. Kalau variabel DATABASE_CA diisi di .env, pakai itu.
//   2. Kalau tidak, dan file sertifikat ada (fs.existsSync), baca isinya (fs.readFileSync).
//   3. Kalau dua-duanya tidak ada, hasilnya null (artinya "kosong").
// "utf8" = cara membaca file sebagai teks biasa.
const caPem =
  process.env.DATABASE_CA || (fs.existsSync(CERT_PATH) ? fs.readFileSync(CERT_PATH, "utf8") : null);

// Dokumentasi bawaan di bawah menjelaskan kapan SSL dipasang dan kapan tidak.
/**
 * Menentukan pengaturan SSL untuk driver pg berdasarkan alamat database.
 *
 * SSL hanya dipasang bila database berada di mesin lain. PostgreSQL lokal tidak
 * menyediakan SSL, sehingga memaksakan SSL di laptop akan membuat seluruh
 * pengembangan lokal gagal tersambung — dan gejalanya menyesatkan, seolah
 * sandi atau namanya salah.
 */
// SSL = lapisan keamanan yang mengacak data antara server kita dan database,
// supaya tidak bisa disadap di jalan. Fungsi ini mengembalikan pengaturan SSL yang cocok.
function tentukanSsl(url) {
  // Kalau alamat database kosong, tidak ada yang perlu diamankan. false = SSL mati.
  if (!url) return false;

  // "let" = membuat variabel yang nilainya boleh diganti nanti (beda dengan const).
  // Di sini kita menyiapkan variabel hostname dulu, isinya diisi di dalam blok try.
  let hostname;
  // try/catch = "coba jalankan ini; kalau terjadi error, jangan crash, pindah ke catch".
  try {
    // new URL(url) memecah alamat menjadi bagian-bagiannya (host, port, dll).
    // Tanda ({ hostname } = ...) mengambil hanya bagian hostname (nama komputer database).
    ({ hostname } = new URL(url));
  } catch {
    // Kalau alamatnya tidak bisa dibaca (formatnya salah), anggap tidak pakai SSL.
    return false;
  }

  // "lokal" bernilai true kalau database ada di komputer ini sendiri.
  // localhost, 127.0.0.1, dan ::1 adalah tiga nama berbeda untuk "komputer ini".
  // "||" = atau, jadi cukup salah satu yang cocok.
  const lokal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  // Database di laptop sendiri tidak menyediakan SSL, jadi SSL dimatikan.
  if (lokal) return false;

  // Database jarak jauh DAN kita punya sertifikat CA: pakai SSL dengan pemeriksaan ketat.
  // ca = sertifikat penerbit untuk mencocokkan identitas server.
  // rejectUnauthorized: true = tolak koneksi kalau identitas server tidak cocok.
  if (caPem) return { ca: caPem, rejectUnauthorized: true };

  // Sampai di sini berarti database jarak jauh tanpa CA. Koneksi tetap terenkripsi,
  // tetapi identitas server tidak diperiksa — cukup untuk pengembangan, dan
  // peringatan di bawah sengaja dibuat mencolok agar tidak lewat begitu saja.
  // console.warn = mencetak peringatan ke terminal. Pesannya disusun dari beberapa potongan
  // teks yang disambung tanda "+", dan \n artinya pindah ke baris baru.
  console.warn(
    `PERINGATAN: database di ${hostname} memakai SSL tetapi CA-nya belum tersedia.\n` +
      "  Koneksi terenkripsi, namun identitas server TIDAK diverifikasi.\n" +
      "  Unduh CA Certificate dari halaman layanan Aiven, simpan sebagai\n" +
      `  ${CERT_PATH}\n` +
      "  Penjelasan lengkap: backend/certs/README.md",
  );
  // rejectUnauthorized: false = tetap pakai enkripsi, tetapi jangan tolak server yang
  // identitasnya tidak bisa dipastikan. Ini mode longgar untuk belajar/pengembangan saja.
  return { rejectUnauthorized: false };
}

// Jalankan fungsi di atas sekali saja, lalu bagikan hasilnya ke db.js lewat export.
export const DATABASE_SSL = tentukanSsl(DATABASE_URL);

// Pemeriksaan terakhir: DATABASE_URL dan JWT_SECRET wajib ada.
// "!" artinya "bukan/tidak ada", "||" artinya "atau". Jadi: kalau salah satunya kosong...
// "throw new Error(...)" = sengaja melempar error supaya program berhenti langsung
// dengan pesan yang jelas, daripada jalan terus lalu rusak di tengah.
if (!DATABASE_URL || !JWT_SECRET) {
  throw new Error("DATABASE_URL dan JWT_SECRET wajib diisi di file .env (lihat .env.example)");
}
