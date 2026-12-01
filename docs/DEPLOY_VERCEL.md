# Panduan Deploy ke Vercel — Vita Travel

Dokumen ini menjelaskan cara menaikkan **REST API** ke Vercel. API itulah yang
tersambung ke **Aiven** (basis data) dan **Cloudinary** (gambar).

Aplikasi **Flutter tidak ikut ke Vercel**. Flutter dijalankan di perangkat
pengguna — browser Chrome, emulator, atau HP — lalu memanggil API ini lewat
internet.

---

## Bagian 1 — Bentuk akhirnya

```text
Vercel
  https://vita-travel-api.vercel.app/api       -> REST API (Express)
  https://vita-travel-api.vercel.app/api/auth/login

Perangkat pengguna
  Flutter (Chrome / emulator / HP)  ->  memanggil API di atas
```

**Kenapa Flutter tidak ikut di-deploy?** Aplikasi ini memang aplikasi perangkat,
bukan situs. Satu-satunya bagian yang perlu hidup terus-menerus adalah API beserta
basis datanya. Menjalankan Flutter di perangkat membuat alurnya sama seperti saat
dipakai sehari-hari: perangkat memanggil server, server membaca Aiven dan menulis
ke Cloudinary.

**Alamat API ditentukan di satu tempat:** `mobile/lib/config.dart`. Nilai bawaannya
adalah `https://vita-travel-api.vercel.app/api`, sehingga aplikasi yang dijalankan
di perangkat ini langsung tersambung tanpa pengaturan tambahan.

**Keuntungan pemisahan ini:** API bisa diperbarui tanpa membangun ulang aplikasi,
dan aplikasi bisa dijalankan ulang tanpa menyentuh server.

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

### 4.1 Vercel hanya berisi REST API

| Isi | Letak di repo | Cara Vercel menanganinya |
| --- | --- | --- |
| REST API | `backend/src/app.js` | dideteksi otomatis sebagai Express |

Tidak ada berkas statis yang disajikan Vercel. Alamat di luar `/api` dijawab
`404 Endpoint tidak ditemukan` — itu memang disengaja, karena tidak ada halaman
depan yang perlu dibuka di alamat API.

### 4.2 Berkas pendukung

| Berkas | Gunanya |
| --- | --- |
| `backend/.vercelignore` | Mengecualikan `uploads/`, `*.md`; **tidak** mengecualikan `certs/` |
| `backend/tools/vercel-env.mjs` | Menyalin `.env` ke Vercel tanpa menampilkan nilainya |
| `backend/tools/vercel-ca.mjs` | Mengirim sertifikat CA Aiven sebagai variabel lingkungan |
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

### 6.2 Deploy berikutnya

Setiap perubahan backend cukup dideploy ulang:

```bash
cd backend
export PATH="$HOME/.npm-global/bin:$PATH"
vercel --prod --yes
```

**Aplikasi Flutter tidak ikut dideploy.** Kalau `mobile/lib` berubah, cukup jalankan
ulang di perangkat ini — alamat API-nya sudah menjadi nilai bawaan di
`mobile/lib/config.dart`:

```bash
cd mobile
flutter run -d chrome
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

### 7.4 Aplikasi Flutter tersambung ke API

Jalankan aplikasi di perangkat ini:

```bash
cd mobile
flutter run -d chrome
```

Alamat bawaan sudah menunjuk API Vercel, jadi tidak perlu `--dart-define`. Kalau
layar login muncul dan data listing terisi, berarti aplikasi berhasil memanggil API.

Alamat di luar `/api` memang dijawab `404 Endpoint tidak ditemukan`. Itu bukan
kerusakan: alamat API tidak menyajikan halaman apa pun, karena aplikasinya
berjalan di perangkat.

---

## Bagian 8 — Yang bisa gagal, dan gejalanya

| Gejala | Sebab yang paling mungkin |
| --- | --- |
| `500` di semua endpoint API | Variabel lingkungan belum diisi, atau `DATABASE_POOL_MAX` tidak diset |
| `self-signed certificate in certificate chain` | `certs/aiven-ca.pem` tidak ikut terunggah |
| `too many clients already` | `DATABASE_POOL_MAX` masih 10, bukan 1 |
| Aplikasi terbuka tapi data tidak muncul | API belum hidup, atau alamat di `config.dart` salah |
| Gambar tidak muncul (`404`) | Kredensial Cloudinary kosong, atau migrasi belum dijalankan |
| Unggah gambar gagal `500`/`502` | `CLOUDINARY_*` kosong (mode disk di Vercel hanya-baca) |
| `Cannot find module` saat build | `npm install` gagal; periksa `package.json` |

---

## Bagian 9 — Batasan yang perlu diketahui

**Ukuran bundel.** Vercel hanya membawa kode backend, jadi bundelnya kecil dan
deploy cepat. Hasil build Flutter tidak lagi ikut terunggah.

**Flutter butuh internet.** Aplikasi memanggil API di Vercel, jadi perangkat harus
tersambung internet. Untuk demonstrasi tanpa internet, arahkan `API_URL` ke backend
lokal lewat `--dart-define=API_URL=http://localhost:3001/api`.

**Fungsi serverless dan koneksi database.** Setiap instans fungsi membuat kolam
koneksi sendiri. Karena Aiven hanya mengizinkan 15 koneksi, `DATABASE_POOL_MAX=1`
bukan saran melainkan syarat.

---

## Bagian 10 — Catatan untuk presentasi

Kalau penguji bertanya "kenapa website, API, dan aplikasi di tempat berbeda":

- Website company profile (`vita-travel.netlify.app`) adalah **etalase** — berkas
  statis yang selesai setelah dibangun, bahasanya Inggris, untuk calon pelanggan.
- REST API (`vita-travel-api.vercel.app/api`) adalah **otak** — satu-satunya bagian
  yang berjalan terus, tersambung ke Aiven dan Cloudinary.
- Aplikasi Flutter dijalankan **di perangkat** — ia memanggil API itu, sama seperti
  aplikasi sungguhan di HP pengguna.

Kalau ditanya "kenapa Flutter tidak ikut di-deploy": karena produknya memang
aplikasi perangkat, bukan situs. Yang perlu hidup terus adalah API dan basis
datanya; aplikasinya dipasang dan dijalankan di perangkat.
