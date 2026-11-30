# Panduan Deploy ke Vercel — Vita Travel

Dokumen ini menjelaskan cara menaikkan **REST API** dan **aplikasi Flutter web** ke
Vercel dalam **satu project**. Keduanya berbagi satu alamat.

---

## Bagian 1 — Bentuk akhirnya

```text
https://vita-travel-api.vercel.app/          -> aplikasi Flutter web (berkas statis)
https://vita-travel-api.vercel.app/api       -> REST API (Express)
https://vita-travel-api.vercel.app/api/auth/login
```

**Kenapa bisa satu alamat padahal beda jenis?** Vercel menyajikan isi folder
`public/` lebih dulu sebagai berkas statis. Kalau alamat yang diminta tidak ada di
sana, permintaan diteruskan ke Express. Karena Flutter tidak punya berkas bernama
`api`, semua permintaan `/api/...` otomatis jatuh ke Express.

**Keuntungan satu project:** tidak ada masalah CORS, hanya satu tempat mengisi
variabel lingkungan, dan hanya satu alamat yang perlu diingat saat presentasi.

---

## Bagian 2 — Kenapa butuh Cloudinary

Vercel menjalankan API sebagai *serverless function*. Sistem berkasnya **sementara**:
setiap kali fungsi dimulai ulang, isi folder `uploads/` hilang, padahal database
masih menyimpan path gambarnya.

Akibatnya tanpa penyimpanan awan: buyer mengunggah bukti transfer, seller membuka
pesanan, dan fotonya tidak ada.

`backend/src/middleware/upload.js` punya dua mode:

| Mode | Kapan aktif | Gambar disimpan di |
| --- | --- | --- |
| disk | `CLOUDINARY_*` kosong | `backend/uploads/` |
| awan | `CLOUDINARY_*` diisi | Cloudinary (CDN) |

Kode controller **tidak berubah**. Mode dipilih otomatis dari isi `.env`.

> **Keadaan sekarang:** API sudah dideploy **tanpa** Cloudinary. Endpoint yang
> hanya membaca data (katalog, detail listing, login) berjalan normal. Yang belum
> berfungsi adalah **mengunggah gambar baru**. Lihat Bagian 6.

---

## Bagian 3 — Menyiapkan Cloudinary

1. Masuk ke <https://console.cloudinary.com>.
2. Di Dashboard, catat tiga nilai: **Cloud name**, **API Key**, **API Secret**.
3. Isi salah satu bentuk di `backend/.env`:

```bash
# Bentuk ringkas (satu baris)
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
```

atau tiga baris terpisah:

```bash
CLOUDINARY_CLOUD_NAME=isi-cloud-name
CLOUDINARY_API_KEY=isi-api-key
CLOUDINARY_API_SECRET=isi-api-secret
```

4. Pindahkan 18 gambar yang sudah ada ke Cloudinary:

```bash
cd backend
node database/migrasi-cloudinary.js
```

Skrip itu aman dijalankan ulang: berkas yang sudah ada dilewati.

5. Salin kredensialnya ke Vercel, lalu deploy ulang.

6. **Database tidak perlu diubah.** `public_id` Cloudinary sengaja dibuat sama
   persis dengan path di database, hanya tanpa ekstensi:

```text
path di database : listings/1731400000-123456789.jpg
public_id        : listings/1731400000-123456789
```

---

## Bagian 4 — Struktur yang dipakai

### 4.1 Satu project, dua isi

| Isi | Letak di repo | Cara Vercel menanganinya |
| --- | --- | --- |
| Flutter web | `backend/public/` | disajikan sebagai berkas statis |
| REST API | `backend/src/app.js` | dideteksi otomatis sebagai Express |

**Kenapa Flutter disalin ke `backend/public/`?** Vercel hanya mengunggah isi folder
yang di-link (di sini `backend/`). Berkas di `mobile/build/web/` berada di luar
folder itu, jadi tidak akan ikut. Menyalinnya ke `backend/public/` membuat keduanya
terbawa dalam satu deploy.

**Kenapa `backend/public/` tidak masuk git?** Isinya 45 MB dan selalu bisa dibuat
ulang. Yang disimpan hanya sumbernya (`mobile/lib`). Folder itu sudah ada di
`backend/.gitignore`.

### 4.2 Berkas pendukung

| Berkas | Gunanya |
| --- | --- |
| `backend/.vercelignore` | Mengecualikan `uploads/`, `*.md`; **tidak** mengecualikan `certs/` |
| `backend/tools/vercel-env.mjs` | Menyalin `.env` ke Vercel tanpa menampilkan nilainya |
| `backend/tools/siapkan-flutter-web.mjs` | Build Flutter + salin ke `backend/public/` |
| `backend/src/db.js` | `DATABASE_POOL_MAX` membatasi koneksi per instans |

### 4.3 Cara Vercel mendeteksi API

Menurut dokumentasi resmi Vercel, Express dikenali otomatis bila ada salah satu
berkas berikut yang mengekspor `app` sebagai default:

```text
app.js, index.js, server.js,
src/app.js, src/index.js, src/server.js
```

Proyek ini memakai `backend/src/app.js`. **Tidak perlu folder `api/`.**

---

## Bagian 5 — Mengisi variabel lingkungan

Variabel diisi sekali saja, lewat skrip yang membaca `backend/.env`:

```bash
cd backend
export PATH="$HOME/.npm-global/bin:$PATH"
node tools/vercel-env.mjs
```

Skrip itu memasang:

| Nama | Asal | Catatan |
| --- | --- | --- |
| `DATABASE_URL` | `.env` | URI Aiven **tanpa** `?sslmode=require` |
| `JWT_SECRET` | `.env` | |
| `JWT_EXPIRES_IN` | `.env` | |
| `DATABASE_POOL_MAX` | ditetapkan skrip | `1` — **wajib**, Aiven hanya 15 koneksi |
| `NODE_ENV` | ditetapkan skrip | `production` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | `.env` | untuk fitur unggah gambar; ketiganya wajib, kalau kosong unggahan dijawab 503 |

`PORT` **tidak perlu** diisi: Vercel menentukan port sendiri.

Nilai dikirim lewat stdin, bukan argumen perintah, supaya tidak terlihat di daftar
proses. Skrip hanya melaporkan **nama** dan **panjang** nilai, tidak pernah isinya.

---

## Bagian 6 — Deploy

### 6.1 Deploy pertama (sudah dilakukan)

```bash
cd backend
export PATH="$HOME/.npm-global/bin:$PATH"
vercel link --yes --project vita-travel-api
vercel --prod --yes
```

### 6.2 Deploy berikutnya, kalau ada perubahan Flutter

Alamat API harus ditanam **saat build**, bukan saat aplikasi berjalan:

```bash
cd backend
node tools/siapkan-flutter-web.mjs https://vita-travel-api.vercel.app/api
vercel --prod --yes
```

Skrip itu menjalankan `flutter build web --release --dart-define=API_URL=...`
lalu menyalin hasilnya ke `backend/public/`.

Kalau yang berubah hanya backend (JavaScript), cukup:

```bash
cd backend
vercel --prod --yes
```

---

## Bagian 7 — Menguji setelah deploy

### 7.1 API hidup

```bash
curl -i https://vita-travel-api.vercel.app/api
```

Harus menjawab `200` dengan `{"success":true,...}`.

### 7.2 Database tersambung

```bash
curl -i https://vita-travel-api.vercel.app/api/listings
```

Harus `200` dan berisi daftar listing. Kalau `500`, periksa `DATABASE_POOL_MAX=1`
dan pastikan `certs/aiven-ca.pem` ikut terunggah.

### 7.3 Login

```bash
curl -i -X POST https://vita-travel-api.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vitatravel.id","password":"Password123"}'
```

Harus `200` dan mengembalikan `token`.

### 7.4 Flutter web terbuka

Buka `https://vita-travel-api.vercel.app` di peramban. Aplikasi harus tampil, bukan
halaman kosong. Kalau kosong, lihat tabel gejala di Bagian 8.

---

## Bagian 8 — Yang bisa gagal, dan gejalanya

| Gejala | Sebab yang paling mungkin |
| --- | --- |
| `500` di semua endpoint API | Variabel lingkungan belum diisi, atau `DATABASE_POOL_MAX` tidak diset |
| `self-signed certificate in certificate chain` | `certs/aiven-ca.pem` tidak ikut terunggah |
| `too many clients already` | `DATABASE_POOL_MAX` masih 10, bukan 1 |
| Halaman `/` kosong | `backend/public/` kosong — Flutter belum disalin |
| Aplikasi tampil tapi data tidak muncul | `API_URL` saat build salah, atau API belum hidup |
| Gambar tidak muncul (`404`) | Kredensial Cloudinary kosong, atau migrasi belum dijalankan |
| Unggah gambar gagal `500`/`502` | `CLOUDINARY_*` kosong (mode disk di Vercel hanya-baca) |
| `Cannot find module` saat build | `npm install` gagal; periksa `package.json` |

---

## Bagian 9 — Batasan yang perlu diketahui

**Ukuran bundel.** Hasil build Flutter 45 MB (37 MB di antaranya `canvaskit`).
Batas bundel fungsi Vercel 250 MB, jadi masih aman, tetapi setiap deploy mengunggah
ulang seluruhnya. Kalau nanti melebihi batas, `canvaskit` bisa dimuat dari CDN
dengan menghapus folder itu — dengan konsekuensi aplikasi butuh internet lebih baik.

**`canvaskit` dan `--no-web-resources-cdn`.** Saat mengembangkan di laptop, Flutter
kadang perlu dijalankan dengan flag itu agar mesin CanvasKit tidak diunduh ulang.
Untuk deploy ini tidak perlu: `canvaskit` sudah ikut di dalam `public/`.

**Fungsi serverless dan koneksi database.** Setiap instans fungsi membuat kolam
koneksi sendiri. Karena Aiven hanya mengizinkan 15 koneksi, `DATABASE_POOL_MAX=1`
bukan saran melainkan syarat.

---

## Bagian 10 — Catatan untuk presentasi

Kalau penguji bertanya "kenapa website dan aplikasi di tempat berbeda":

- Website company profile (`vita-travel.netlify.app`) adalah **etalase** — berkas
  statis yang selesai setelah dibangun, bahasanya Inggris, untuk calon pelanggan.
- Aplikasi Flutter (`vita-travel-api.vercel.app`) adalah **produk** yang dipakai
  sehari-hari — butuh API dan database, bahasanya Indonesia.

Kalau ditanya "kenapa satu project berisi dua hal": karena aplikasi dan API-nya
saling membutuhkan. Menaruhnya di satu alamat menghilangkan masalah CORS dan
membuat konfigurasi hanya perlu diurus sekali.
