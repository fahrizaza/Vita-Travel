# Tugas Praktik — Backend Sederhana "Catatan Tugas"

Tugas ini sengaja kecil: 1 tabel, 5 endpoint, tanpa login. Tujuannya melatih pola
yang sama seperti proyek Vita Travel, supaya kalau ditanya saat live coding kamu
sudah pernah menulisnya sendiri.

Perkiraan waktu: 60–90 menit.

---

## 1. Yang harus dibuat

**Satu tabel** bernama `tasks`:

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | SERIAL | PRIMARY KEY |
| `title` | VARCHAR(120) | NOT NULL |
| `is_done` | BOOLEAN | NOT NULL DEFAULT FALSE |
| `created_at` | TIMESTAMP | NOT NULL DEFAULT NOW() |

**Lima endpoint**, semuanya di bawah `/api/tasks`:

| Metode | Alamat | Fungsi | Sukses | Gagal |
| --- | --- | --- | --- | --- |
| GET | `/api/tasks` | daftar semua catatan | 200 | — |
| GET | `/api/tasks/:id` | satu catatan | 200 | 404 kalau tidak ada |
| POST | `/api/tasks` | tambah catatan | 201 | 400 kalau judul kosong |
| PATCH | `/api/tasks/:id` | ubah `is_done` | 200 | 404 |
| DELETE | `/api/tasks/:id` | hapus catatan | 200 | 404 |

Bentuk jawaban sukses harus seragam, sama seperti proyek:

```json
{ "success": true, "message": "Berhasil", "data": { } }
```

---

## 2. Struktur folder yang diharapkan

```text
latihan-backend/
├── package.json
├── .env                 (JANGAN di-commit)
├── src/
│   ├── server.js        menyalakan server
│   ├── app.js           merakit express + rute
│   ├── db.js            pool koneksi PostgreSQL
│   ├── validators.js    aturan isian (judul minimal 3 huruf)
│   ├── utils/
│   │   └── response.js  ApiError + sendSuccess
│   ├── middleware/
│   │   ├── validate.js     memeriksa req.body
│   │   └── errorHandler.js penangkap error + 404
│   ├── routes/
│   │   └── task.routes.js
│   └── controllers/
│       └── task.controller.js
```

Kalau kamu menaruh semuanya di satu `index.js`, tugasnya tetap bisa jalan — tapi
penguji akan bertanya "ini bagian validasinya di mana?". Pemisahan ini yang
memudahkan kamu menjawab.

---

## 3. Langkah pengerjaan

**Langkah 1 — siapkan proyek**

```bash
mkdir latihan-backend && cd latihan-backend
npm init -y
npm install express pg cors dotenv
npm pkg set type=module
```

`type=module` membuat kamu boleh memakai `import` seperti di proyek Vita Travel.

**Langkah 2 — buat database dan tabel**

```bash
psql -d postgres -c "CREATE DATABASE latihan_tugas"

psql -d latihan_tugas -c "
CREATE TABLE tasks (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(120) NOT NULL,
  is_done    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);"
```

**Langkah 3 — isi `.env`**

```text
DATABASE_URL=postgres://localhost:5432/latihan_tugas
PORT=3002
```

Pakai port 3002 supaya tidak bentrok dengan Vita Travel (3001).

**Langkah 4 — tulis `src/db.js`**

Buat `pg.Pool` dari `DATABASE_URL`, lalu `export default pool`.
Untuk PostgreSQL lokal, SSL tidak dipakai.

**Langkah 5 — tulis `src/utils/response.js`**

Dua hal saja:

- `class ApiError extends Error` dengan `constructor(status, message)`
- `function sendSuccess(res, data, message = "Berhasil", status = 200)`

**Langkah 6 — tulis `src/middleware/validate.js`**

Satu fungsi `validate(aturan)`. Karena tugas ini sederhana, aturannya boleh
fungsi biasa (tidak perlu zod):

```js
// contoh: aturan berupa fungsi yang melempar ApiError kalau salah
```

**Langkah 7 — tulis validator judul**

Aturan: `title` wajib ada, berupa teks, setelah di-`trim()` minimal 3 huruf,
maksimal 120.

**Langkah 8 — tulis controller**

Lima fungsi: `getTasks`, `getTaskById`, `createTask`, `updateTask`, `deleteTask`.
Semua query memakai placeholder `$1`, `$2`.

**Langkah 9 — tulis routes dan `app.js`**

Pasang `express.json()`, `cors()`, `app.use("/api/tasks", taskRoutes)`, lalu
`notFound` dan `errorHandler` paling akhir.

**Langkah 10 — nyalakan dan uji**

```bash
node src/server.js
```

---

## 4. Cara menguji (jalankan satu per satu)

```bash
# 1. tambah catatan -> harus 201
curl -i -X POST http://localhost:3002/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Belajar backend"}'

# 2. daftar -> harus 200, berisi catatan di atas
curl -i http://localhost:3002/api/tasks

# 3. judul kosong -> harus 400, BUKAN 500
curl -i -X POST http://localhost:3002/api/tasks \
  -H "Content-Type: application/json" -d '{"title":"  "}'

# 4. id tidak ada -> harus 404
curl -i http://localhost:3002/api/tasks/99999

# 5. tandai selesai -> harus 200, is_done jadi true
curl -i -X PATCH http://localhost:3002/api/tasks/1 \
  -H "Content-Type: application/json" -d '{"is_done":true}'

# 6. hapus -> harus 200
curl -i -X DELETE http://localhost:3002/api/tasks/1

# 7. hapus lagi -> harus 404, bukan crash
curl -i -X DELETE http://localhost:3002/api/tasks/1
```

---

## 5. Kriteria lulus

Centang semuanya sebelum kamu anggap selesai.

- [ ] Ketujuh perintah `curl` di atas menjawab kode yang benar.
- [ ] Judul kosong atau 1 huruf ditolak dengan **400** dan pesan yang jelas.
- [ ] Id yang tidak ada menjawab **404**, bukan 500 dan bukan crash.
- [ ] Body kosong (`-d '{}'`) tidak membuat server berhenti.
- [ ] Server tetap hidup setelah semua uji di atas.
- [ ] Nama berkas dan folder sesuai bagian 2.
- [ ] Semua query memakai `$1`/`$2`, tidak ada nilai ditempel ke teks SQL.
- [ ] `.env` tidak ikut ke git (cek `.gitignore`).

---

## 6. Yang akan ditanya penguji

Siapkan jawaban singkat untuk lima hal ini. Kalau kamu bisa menjawab tanpa
membuka berkas, berarti kamu benar-benar sudah paham.

1. **Alur satu request.** Dari `curl` masuk sampai jawaban keluar, lewat berkas
   apa saja? Sebutkan urutannya.
2. **Di mana validasi terjadi**, dan kenapa validasi ditaruh sebelum controller,
   bukan di dalam controller?
3. **Kenapa `$1` dan bukan menempel langsung** nilai ke teks SQL? Apa nama
   celah keamanan yang dicegah?
4. **Beda 400, 404, dan 409.** Beri satu contoh untuk masing-masing di tugas ini.
5. **Kenapa `errorHandler` dipasang paling akhir** di `app.js`?

---

## 7. Kalau selesai lebih cepat

Kerjakan salah satu, jangan semuanya:

- Tambah kolom `deadline DATE` (boleh kosong), lalu tampilkan di daftar.
- Tambah filter `GET /api/tasks?is_done=true` — hanya yang sudah selesai.
- Tambah endpoint `PATCH /api/tasks/:id/toggle` yang membalik `is_done`
  tanpa perlu mengirim body.
- Tambah aturan: judul tidak boleh sama persis dengan catatan lain (409).

---

## 8. Catatan

Tugas ini boleh dikerjakan sambil melihat proyek Vita Travel untuk mengingat
polanya. Yang tidak boleh: menyalin berkasnya. Bedanya terasa saat kamu ditanya
"baris ini untuk apa" — kalau hasil salin, jawabannya tidak akan keluar.

Kalau macet lebih dari 10 menit pada satu langkah, tulis langkah mana yang macet
dan pesan galatnya, lalu tanyakan. Jangan menebak-nebak selama 30 menit.
