// =============================================================================
// validators.js
// -----------------------------------------------------------------------------
// FILE INI UNTUK APA?
//   Berisi SEMUA aturan pemeriksaan isian form (input) di satu tempat. Setiap
//   endpoint yang menerima data dari aplikasi punya satu "schema" (aturan) di sini.
//   Tujuannya: data kotor ditolak SEBELUM sampai ke controller dan database.
//
//   Analogi: ini seperti formulir pendaftaran di sekolah. Ada kolom yang wajib
//   diisi, ada yang harus berupa angka, ada yang harus berisi 8 karakter atau
//   lebih. Kalau isiannya salah, formulir dikembalikan dengan catatan per kolom.
//
// DIPAKAI OLEH SIAPA?
//   - Semua file di routes/ memakai middleware validate(schema) dari sini.
//     Contoh: router.post("/register", validate(registerSchema), auth.register)
//   - Middleware validate() ada di src/middleware/validate.js
//
// ISTILAH PENTING
//   - zod   : pustaka (library) pemeriksa data. Kita menulis aturan, zod yang
//             memeriksa dan memberi pesan error.
//   - schema (skema) : satu kumpulan aturan, misalnya registerSchema.
//   - parse : memeriksa data. Kalau lolos, hasilnya data yang sudah dirapikan.
// =============================================================================

// "import" = meminjam kode dari paket lain.
// { z } = mengambil nilai bernama "z" dari paket zod. Huruf z inilah yang dipakai
// untuk menulis semua aturan di bawah (z.string, z.number, z.object, dst.).
import { z } from "zod";

// Mengatur bahasa pesan error bawaan zod menjadi Bahasa Indonesia.
// Contoh: tanpa baris ini, pesan "Required" akan muncul dalam bahasa Inggris.
// z.locales.id() = daftar pesan bahasa Indonesia. z.config(...) = terapkan.
z.config(z.locales.id());

// =============================================================================
// BAGIAN 1: ATURAN DASAR
// -----------------------------------------------------------------------------
// Bagian ini membuat "cetakan aturan" yang dipakai berulang di banyak schema.
// Tujuannya supaya aturan tidak ditulis ulang berkali-kali (prinsip DRY =
// Don't Repeat Yourself = jangan mengulang hal yang sama).
// =============================================================================

// -----------------------------------------------------------------------------
// emptyToUndefined
// -----------------------------------------------------------------------------
// MASALAH YANG DIPECAHKAN:
//   Saat aplikasi mengirim gambar lewat "form-data" (bukan JSON), kolom yang
//   dikosongkan pengguna terkirim sebagai teks kosong "", BUKAN sebagai kosong
//   sungguhan (undefined). Padahal aturan kita minta "undefined" untuk kolom opsional.
//
// CONTOH:
//   Kirim { description: "" }  ->  diubah jadi { description: undefined }
//   Dengan begitu, aturan ".optional()" di bawah bisa bekerja dengan benar.
//
// CARA BACA BARIS INI:
//   "const emptyToUndefined"  = membuat variabel bernama emptyToUndefined
//   "= (value) =>"            = nilainya adalah sebuah fungsi; "value" adalah bahan masukannya
//   "(value === "" || ...)"   = kalau value sama dengan teks kosong, ATAU
//   "value === null"          = kalau value bernilai null (kosong sungguhan)
//   "? undefined"             = maka hasilnya undefined
//   ": value"                 = kalau tidak, kembalikan nilai aslinya apa adanya
//   Tanda "? :" disebut ternary = if-else singkat dalam satu baris.
const emptyToUndefined = (value) => (value === "" || value === null ? undefined : value);

// -----------------------------------------------------------------------------
// requiredText(label, min, max) -> teks WAJIB diisi dengan panjang tertentu
// -----------------------------------------------------------------------------
// Dipakai untuk kolom yang tidak boleh kosong, misalnya nama, judul, kota.
// Parameter:
//   label = nama kolom untuk pesan error, misalnya "Nama"
//   min   = jumlah karakter paling sedikit
//   max   = jumlah karakter paling banyak
//
// Contoh pemakaian: requiredText("Nama", 3, 100)
//   -> wajib diisi, minimal 3 karakter, maksimal 100 karakter
const requiredText = (label, min, max) =>
  z
    // z.string(...) = data harus berupa teks. Pesan di dalam kurung muncul kalau
    // isinya bukan teks (misalnya angka atau kosong sama sekali).
    .string(`${label} wajib diisi`)
    // .trim() = buang spasi di awal dan akhir. "  Budi  " menjadi "Budi".
    // Ini penting supaya "   " (tiga spasi) dianggap kosong, bukan isian sah.
    .trim()
    // .min(min, pesan) = panjangnya paling sedikit "min" karakter.
    .min(min, `${label} minimal ${min} karakter`)
    // .max(max, pesan) = panjangnya paling banyak "max" karakter.
    // Alasannya teknis: kolom di database dibatasi panjangnya (misalnya VARCHAR(100)).
    // Kalau tidak dicek di sini, database yang akan menolak dengan pesan yang
    // lebih sulit dipahami pengguna.
    .max(max, `${label} maksimal ${max} karakter`);

// -----------------------------------------------------------------------------
// optionalText(label, max) -> teks yang BOLEH kosong
// -----------------------------------------------------------------------------
// Dipakai untuk kolom pelengkap, misalnya deskripsi, nama bank, fasilitas.
// Kalau pengguna tidak mengisi, nilainya menjadi null (bukan undefined),
// supaya saat disimpan ke database kolomnya benar-benar kosong, bukan teks "".
const optionalText = (label, max) =>
  z
    .string() // harus teks
    .trim() // buang spasi di ujung
    .max(max, `${label} maksimal ${max} karakter`) // batasi panjangnya
    // .nullish() = boleh null ATAU boleh tidak dikirim sama sekali (undefined).
    .nullish()
    // .transform(...) = ubah hasil akhirnya. Kalau nilainya kosong (null/undefined),
    // jadikan null; kalau ada isinya, pakai teksnya.
    // "value || null" artinya: kalau value kosong, pakai null.
    .transform((value) => value || null);

// -----------------------------------------------------------------------------
// requiredId(label) -> nomor ID yang WAJIB dipilih
// -----------------------------------------------------------------------------
// Dipakai untuk kolom yang menunjuk ke tabel lain, misalnya category_id,
// destination_id, listing_id.
//
// KENAPA PAKAI z.coerce?
//   "coerce" artinya memaksa (mengubah tipe). Data dari form-data selalu berupa
//   TEKS, jadi "3" (teks) harus diubah dulu menjadi 3 (angka). Tanpa coerce,
//   aturan .int() dan .positive() akan menolak karena menganggapnya bukan angka.
const requiredId = (label) =>
  z.coerce
    // z.coerce.number(...) = ubah dulu ke angka, lalu periksa. Pesan muncul kalau
    // isinya bukan angka sama sekali.
    .number(`${label} wajib dipilih`)
    // .int() = harus bilangan bulat. 3 boleh, 3,5 tidak.
    .int()
    // .positive() = harus lebih besar dari 0. ID di database selalu mulai dari 1,
    // jadi 0 atau -1 berarti tidak ada ID yang dipilih.
    .positive(`${label} wajib dipilih`);

// -----------------------------------------------------------------------------
// dateText dan optionalDate -> tanggal berformat YYYY-MM-DD
// -----------------------------------------------------------------------------
// Kenapa formatnya ditentukan? Karena kolom DATE di PostgreSQL memakai bentuk
// "tahun-bulan-tanggal" (2026-11-26). Kalau aplikasi mengirim "26/11/2026",
// database bisa salah tafsir (di Amerika, 11/26 berarti 26 November;
// di Indonesia, 11/26 tidak bermakna).
//
// Cara baca regex (pola teks) di bawah:
//   ^            = awal teks
//   \d{4}        = tepat 4 angka (tahun)
//   -            = tanda hubung
//   \d{2}        = tepat 2 angka (bulan)
//   -            = tanda hubung
//   \d{2}        = tepat 2 angka (tanggal)
//   $            = akhir teks
const dateText = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD");

// optionalDate = tanggal yang boleh dikosongkan.
// z.preprocess(...) = jalankan fungsi dulu SEBELUM diperiksa. Di sini teks kosong
// "" diubah menjadi undefined (lewat emptyToUndefined), baru diperiksa sebagai
// tanggal opsional.
const optionalDate = z.preprocess(emptyToUndefined, dateText.optional());

// -----------------------------------------------------------------------------
// email -> alamat email yang valid
// -----------------------------------------------------------------------------
const email = z
  .string("Email wajib diisi") // harus teks, dan tidak boleh kosong
  .trim() // buang spasi di ujung: " a@b.c " menjadi "a@b.c"
  // .toLowerCase() = ubah semua huruf jadi kecil. "Budi@Mail.com" menjadi
  // "budi@mail.com". Ini penting supaya Budi@Mail.com dan budi@mail.com
  // dianggap SAMA, sehingga tidak bisa mendaftar dua kali dengan email yang
  // sebenarnya sama. Ingat: kolom email di database punya aturan UNIQUE.
  .toLowerCase()
  // .pipe(...) = teruskan hasilnya ke aturan berikutnya.
  // z.email(...) = periksa bentuk email (harus ada @ dan titik domain).
  .pipe(z.email("Format email tidak valid"));

// -----------------------------------------------------------------------------
// password -> kata sandi dengan syarat keamanan minimum
// -----------------------------------------------------------------------------
// Tiga syarat dipakai, dan alasannya berbeda-beda:
//   1. minimal 8 karakter  -> supaya sulit ditebak dengan mencoba semua kombinasi
//   2. harus ada huruf     -> supaya bukan hanya angka
//   3. harus ada angka     -> supaya bukan hanya huruf (kata dari kamus)
const password = z
  .string("Password wajib diisi")
  .min(8, "Password minimal 8 karakter")
  // /[A-Za-z]/ = cari minimal satu huruf besar atau kecil di dalam teks.
  .regex(/[A-Za-z]/, "Password harus mengandung huruf")
  // /[0-9]/ = cari minimal satu angka.
  .regex(/[0-9]/, "Password harus mengandung angka");

// -----------------------------------------------------------------------------
// phone -> nomor HP Indonesia
// -----------------------------------------------------------------------------
// Pola regex di bawah dibaca begini:
//   ^          = awal nomor
//   (\+62|62|0) = boleh diawali +62, atau 62, atau 0
//   8          = setelah awalan itu harus ada angka 8
//   \d{7,12}   = lalu 7 sampai 12 angka lagi
//   $          = akhir nomor
//
// Kenapa tiga awalan? Karena orang menulis nomor dengan cara berbeda:
//   081234567890  (gaya lokal)
//   6281234567890 (gaya internasional tanpa +)
//   +6281234567890 (gaya internasional dengan +)
// Ketiganya harus diterima, supaya pengguna tidak bingung.
const phone = z
  .string("Nomor HP wajib diisi")
  .trim()
  .regex(/^(\+62|62|0)8\d{7,12}$/, "Nomor HP tidak valid, contoh: 081234567890");

// =============================================================================
// BAGIAN 2: AUTENTIKASI DAN PROFIL
// =============================================================================

// -----------------------------------------------------------------------------
// registerSchema = aturan form PENDAFTARAN AKUN
// -----------------------------------------------------------------------------
// z.object({...}) = data harus berupa objek, dengan kolom-kolom berikut.
export const registerSchema = z
  .object({
    name: requiredText("Nama", 3, 100), // nama lengkap, 3-100 karakter
    email, // memakai aturan email di atas
    phone, // memakai aturan nomor HP di atas
    password, // memakai aturan password di atas
    // z.enum([...]) = nilainya HARUS salah satu dari daftar ini.
    // Di sini hanya boleh "buyer" atau "seller". Admin sengaja tidak ada,
    // karena akun admin tidak dibuat lewat pendaftaran publik.
    role: z.enum(["buyer", "seller"], "Pilih daftar sebagai buyer atau seller"),
    // Dua kolom di bawah hanya dipakai kalau mendaftar sebagai seller.
    business_name: optionalText("Nama usaha", 120),
    city: optionalText("Kota", 80),
  })
  // .refine(...) = aturan tambahan yang membandingkan DUA kolom sekaligus.
  // Aturan biasa di atas hanya memeriksa satu kolom; refine bisa melihat semuanya.
  //
  // Cara baca: "data.role !== 'seller' ATAU data.business_name ada"
  // Kalau role BUKAN seller, aturan ini otomatis lolos (buyer tidak butuh nama usaha).
  // Kalau role seller, maka business_name wajib ada.
  .refine((data) => data.role !== "seller" || data.business_name, {
    // path = kolom mana yang ditandai salah, supaya aplikasi bisa menyorot kolom itu.
    path: ["business_name"],
    message: "Nama usaha wajib diisi untuk seller",
  })
  // Aturan yang sama untuk kolom kota.
  .refine((data) => data.role !== "seller" || data.city, {
    path: ["city"],
    message: "Kota wajib diisi untuk seller",
  });

// -----------------------------------------------------------------------------
// loginSchema = aturan form LOGIN
// -----------------------------------------------------------------------------
// Saat login, password TIDAK diperiksa panjangnya. Alasannya: yang menentukan
// password sudah sah atau belum adalah pencocokan hash di controller, bukan
// aturan panjang. Kalau password lama pengguna hanya 6 karakter (dari sistem
// sebelumnya), ia tetap harus bisa login.
export const loginSchema = z.object({
  email, // harus berbentuk email
  password: z.string("Password wajib diisi").min(1, "Password wajib diisi"), // cukup tidak kosong
});

// -----------------------------------------------------------------------------
// profileSchema = aturan form UBAH PROFIL
// -----------------------------------------------------------------------------
// Yang boleh diubah pengguna hanya nama dan nomor HP. Email dan peran tidak
// bisa diubah sendiri, karena email dipakai untuk login dan peran menentukan
// hak akses — keduanya harus diatur admin.
export const profileSchema = z.object({
  name: requiredText("Nama", 3, 100),
  phone,
});

// -----------------------------------------------------------------------------
// passwordSchema = aturan form GANTI PASSWORD
// -----------------------------------------------------------------------------
// Kenapa butuh password lama? Supaya orang yang menemukan HP dalam keadaan
// sudah login tidak bisa langsung mengganti password dan mengunci pemiliknya.
export const passwordSchema = z.object({
  old_password: z.string("Password lama wajib diisi").min(1, "Password lama wajib diisi"),
  new_password: password, // password baru harus memenuhi syarat keamanan
});

// -----------------------------------------------------------------------------
// sellerProfileSchema = aturan form PROFIL USAHA SELLER
// -----------------------------------------------------------------------------
// Ini data yang diisi seller setelah mendaftar: nama usaha, kota, dan rekening
// bank tujuan transfer.
export const sellerProfileSchema = z.object({
  business_name: requiredText("Nama usaha", 3, 120),
  city: requiredText("Kota", 2, 80),
  description: optionalText("Deskripsi", 1000),
  bank_name: optionalText("Nama bank", 60),
  // Nomor rekening: boleh kosong, tapi KALAU diisi harus 6-20 digit angka.
  // Kenapa harus angka semua? Karena nomor rekening tidak pernah berisi huruf,
  // dan nomor yang salah ketik berarti uang buyer transfer ke tempat yang salah.
  bank_account_number: z
    .preprocess(
      emptyToUndefined, // teks kosong "" dianggap tidak diisi
      z
        .string()
        .trim()
        .regex(/^\d{6,20}$/, "Nomor rekening harus 6–20 digit angka")
        .optional(), // boleh tidak diisi sama sekali
    )
    // Kalau hasilnya kosong (undefined), ubah menjadi null supaya kolom database
    // benar-benar kosong.
    // "??" artinya "kalau kiri null/undefined, pakai kanan".
    .transform((value) => value ?? null),
  bank_account_name: optionalText("Nama pemilik rekening", 100),
});

// =============================================================================
// BAGIAN 3: DATA MASTER (DIKELOLA ADMIN)
// =============================================================================

// categorySchema = aturan form tambah/ubah KATEGORI.
// Kategori adalah tema listing, misalnya "Retreat & Wellness" atau "Adventure".
export const categorySchema = z.object({
  name: requiredText("Nama kategori", 3, 60),
});

// destinationSchema = aturan form tambah/ubah DESTINASI.
// Destinasi adalah lokasi tujuan, misalnya "Bali" di wilayah "Indonesia".
// Kolom image_path TIDAK ada di sini karena gambar dikirim terpisah lewat
// upload (lihat middleware/upload.js), bukan sebagai isian teks.
export const destinationSchema = z.object({
  name: requiredText("Nama destinasi", 2, 80),
  region: requiredText("Wilayah", 2, 80),
});

// =============================================================================
// BAGIAN 4: LISTING (PRODUK YANG DIJUAL SELLER)
// =============================================================================

// -----------------------------------------------------------------------------
// listingSchema = aturan form tambah/ubah LISTING
// -----------------------------------------------------------------------------
// Listing punya DUA jenis dengan aturan berbeda:
//   - "trip"  : paket perjalanan, WAJIB punya tanggal berangkat dan durasi
//   - "guide" : jasa pemandu, WAJIB punya daftar bahasa yang dikuasai
// Karena itu ada tiga aturan .refine() di bagian akhir.
export const listingSchema = z
  .object({
    // Jenis listing, hanya boleh salah satu dari dua nilai ini.
    type: z.enum(["trip", "guide"], "Jenis listing harus trip atau guide"),
    title: requiredText("Judul", 5, 120),
    description: requiredText("Deskripsi", 20, 3000), // minimal 20 karakter agar informatif

    // HARGA: harus angka, harus lebih dari 0, dan dibatasi maksimal 1 miliar.
    // Batas atas itu bukan angka keramat, hanya pengaman agar tidak ada yang
    // salah ketik dan menulis 8500000000000 (tiga belas digit).
    // "1_000_000_000" = angka satu miliar; garis bawah hanya pemisah supaya mudah dibaca.
    price: z.coerce
      .number("Harga wajib diisi")
      .positive("Harga harus lebih dari 0")
      .max(1_000_000_000, "Harga terlalu besar"),

    // KUOTA:
    //   - untuk trip  : jumlah kursi yang tersedia
    //   - untuk guide : jumlah orang maksimal dalam satu grup
    // Dibatasi 500 supaya angka yang masuk akal untuk usaha kecil.
    quota: z.coerce
      .number("Kuota wajib diisi")
      .int("Kuota harus bilangan bulat")
      .min(1, "Kuota minimal 1")
      .max(500, "Kuota maksimal 500"),

    // Kategori dan destinasi wajib dipilih (menunjuk ke tabel lain).
    category_id: requiredId("Kategori"),
    destination_id: requiredId("Destinasi"),

    // Tanggal berangkat: hanya wajib untuk trip (dicek di refine bawah).
    start_date: optionalDate,

    // Durasi perjalanan dalam hari: hanya wajib untuk trip.
    // Dibatasi 60 hari supaya tidak ada paket "3 tahun".
    duration_days: z.preprocess(
      emptyToUndefined,
      z.coerce.number().int().min(1, "Durasi minimal 1 hari").max(60).optional(),
    ),

    // Bahasa yang dikuasai pemandu, misalnya "Indonesia, Inggris".
    languages: optionalText("Bahasa", 120),
    // Fasilitas yang termasuk, ditulis satu per baris.
    includes: optionalText("Fasilitas", 2000),
    // Status listing: aktif atau nonaktif. "suspended" (ditangguhkan admin)
    // sengaja TIDAK boleh dipilih seller, karena itu keputusan admin.
    status: z.preprocess(emptyToUndefined, z.enum(["active", "inactive"]).optional()),
  })
  // ATURAN 1: kalau jenisnya bukan guide (berarti trip), tanggal berangkat wajib ada.
  .refine((data) => data.type === "guide" || data.start_date, {
    path: ["start_date"],
    message: "Tanggal berangkat wajib diisi untuk paket trip",
  })
  // ATURAN 2: kalau jenisnya bukan guide (berarti trip), durasi wajib ada.
  .refine((data) => data.type === "guide" || data.duration_days, {
    path: ["duration_days"],
    message: "Durasi wajib diisi untuk paket trip",
  })
  // ATURAN 3: kalau jenisnya bukan trip (berarti guide), bahasa wajib ada.
  .refine((data) => data.type === "trip" || data.languages, {
    path: ["languages"],
    message: "Bahasa yang dikuasai wajib diisi untuk jasa pemandu",
  });

// =============================================================================
// BAGIAN 5: PESANAN (BOOKING)
// =============================================================================

// -----------------------------------------------------------------------------
// bookingSchema = aturan form BUAT PESANAN
// -----------------------------------------------------------------------------
export const bookingSchema = z.object({
  listing_id: requiredId("Listing"), // produk mana yang dipesan

  // Jumlah peserta: minimal 1, maksimal 100.
  // Batas 100 hanya pengaman; batas sebenarnya adalah SISA KUOTA listing,
  // dan itu diperiksa di controller karena angkanya baru diketahui dari database.
  participants: z.coerce
    .number("Jumlah peserta wajib diisi")
    .int()
    .min(1, "Minimal 1 peserta")
    .max(100, "Maksimal 100 peserta"),

  // Tanggal layanan: WAJIB untuk jasa pemandu, tapi untuk trip tanggalnya
  // diambil otomatis dari listing. Karena aturannya bergantung pada jenis
  // listing (data di database), pemeriksaannya dilakukan di controller.
  service_date: optionalDate,

  // Jumlah hari pemakaian jasa pemandu. Hanya dipakai untuk jenis guide.
  days: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1, "Minimal 1 hari").max(30, "Maksimal 30 hari").optional(),
  ),

  note: optionalText("Catatan", 500), // catatan tambahan dari buyer
});

// -----------------------------------------------------------------------------
// paymentSchema = aturan form UPLOAD BUKTI TRANSFER
// -----------------------------------------------------------------------------
// Yang diperiksa hanya nama pengirim dan nama bank, karena keduanya diketik
// pengguna. Berkas gambarnya sendiri diperiksa middleware/upload.js (jenis file
// dan ukuran maksimal).
export const paymentSchema = z.object({
  sender_name: requiredText("Nama pengirim", 3, 100),
  sender_bank: requiredText("Bank pengirim", 2, 60),
});

// -----------------------------------------------------------------------------
// verifyPaymentSchema = aturan saat SELLER memeriksa bukti transfer
// -----------------------------------------------------------------------------
// Seller hanya punya dua pilihan: setujui (approve: true) atau tolak (false).
export const verifyPaymentSchema = z
  .object({
    approve: z.boolean("Pilih setujui atau tolak"),
    note: optionalText("Catatan", 500),
  })
  // Kalau menolak, alasan WAJIB diisi. Kenapa? Supaya buyer tahu apa yang
  // salah dengan transfernya (misalnya nominal kurang), bukan hanya ditolak
  // tanpa penjelasan.
  // "data.approve || data.note" = setujui ATAU ada alasan.
  .refine((data) => data.approve || data.note, {
    path: ["note"],
    message: "Alasan penolakan wajib diisi",
  });

// -----------------------------------------------------------------------------
// cancelSchema = aturan saat pesanan DIBATALKAN
// -----------------------------------------------------------------------------
// Alasan pembatalan boleh kosong, karena membatalkan pesanan yang belum
// dibayar adalah hak pengguna dan tidak perlu dijelaskan.
export const cancelSchema = z.object({
  reason: optionalText("Alasan", 500),
});

// -----------------------------------------------------------------------------
// reviewSchema = aturan saat buyer MEMBERI ULASAN
// -----------------------------------------------------------------------------
// Rating harus bilangan bulat 1 sampai 5 — sama dengan jumlah bintang.
// Kenapa harus bilangan bulat? Karena tampilan bintang tidak bisa setengah,
// dan rata-rata rating dihitung terpisah di database (lihat listingQuery.js).
export const reviewSchema = z.object({
  rating: z.coerce
    .number("Rating wajib diisi")
    .int()
    .min(1, "Rating antara 1 sampai 5")
    .max(5, "Rating antara 1 sampai 5"),
  comment: optionalText("Ulasan", 1000),
});

// =============================================================================
// BAGIAN 6: ADMIN
// =============================================================================

// -----------------------------------------------------------------------------
// userStatusSchema = aturan saat admin MENGAKTIFKAN/MENONAKTIFKAN akun
// -----------------------------------------------------------------------------
// Nilainya harus true atau false (boolean). Akun yang dinonaktifkan tidak bisa
// login — pemeriksaannya ada di auth.controller.js saat login.
export const userStatusSchema = z.object({
  is_active: z.boolean("Status aktif wajib diisi (true/false)"),
});

// -----------------------------------------------------------------------------
// sellerVerificationSchema = aturan saat admin MEMVERIFIKASI seller
// -----------------------------------------------------------------------------
export const sellerVerificationSchema = z
  .object({
    // Hanya dua kemungkinan: disetujui atau ditolak.
    status: z.enum(["approved", "rejected"], "Status harus approved atau rejected"),
    reason: optionalText("Alasan", 500),
  })
  // Kalau ditolak, alasannya wajib diisi supaya seller tahu apa yang harus
  // diperbaiki sebelum mengajukan ulang.
  .refine((data) => data.status === "approved" || data.reason, {
    path: ["reason"],
    message: "Alasan penolakan wajib diisi",
  });

// -----------------------------------------------------------------------------
// moderationSchema = aturan saat admin MEMODERASI listing
// -----------------------------------------------------------------------------
// "suspend" = tangguhkan (listing disembunyikan dari katalog)
// "restore" = pulihkan (listing tampil lagi)
export const moderationSchema = z
  .object({
    action: z.enum(["suspend", "restore"], "Aksi harus suspend atau restore"),
    note: optionalText("Catatan", 500),
  })
  // Menangguhkan listing merugikan seller, jadi alasannya wajib dicatat.
  // Memulihkan tidak merugikan siapa pun, jadi catatan boleh kosong.
  .refine((data) => data.action === "restore" || data.note, {
    path: ["note"],
    message: "Alasan penangguhan wajib diisi",
  });
