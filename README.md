# Assignment Reminder API (Week 3)

REST API untuk mencatat tugas kuliah, dibuat untuk Mini Project 3 TPM BNCC Back End. Proyek ini melanjutkan API week 2 dengan tiga fitur baru:

- **Autentikasi dan otorisasi** dengan JWT: register, login, route yang dilindungi, dan kepemilikan data (setiap user hanya bisa mengubah atau menghapus tugas miliknya sendiri).
- **Upload gambar** dengan Multer: setiap tugas bisa punya satu gambar, disimpan di disk server.
- **Welcome email otomatis** dengan Nodemailer dan Mailtrap Sandbox, dikirim setelah register.

**Tech stack:** Node.js, Express.js 5, MySQL, Prisma ORM 7, Zod, bcrypt, jsonwebtoken, express-rate-limit, Multer, Nodemailer.

---

## Daftar isi

1. [Struktur database](#struktur-database)
2. [Struktur folder](#struktur-folder)
3. [Cara menjalankan](#cara-menjalankan)
4. [Alur autentikasi](#alur-autentikasi)
5. [Daftar endpoint](#daftar-endpoint)
6. [Upload gambar](#upload-gambar)
7. [Welcome email](#welcome-email)
8. [Format response dan status code](#format-response-dan-status-code)
9. [Testing dengan Postman](#testing-dengan-postman)

---

## Struktur database

Ada tiga model dengan dua relasi **one-to-many (1:N)**:

```
User                         Assignment                     Course
├── id (PK)                  ├── id (PK)                    ├── id (PK)
├── name                     ├── title                      ├── name (unique)
├── email (unique)           ├── deadline                   ├── createdAt
├── password (hash)          ├── hours                      └── assignments
├── createdAt                ├── image (boleh kosong)
└── assignments ── 1 : N ──► ├── userId   (FK → User.id)  ◄── 1 : N ──┘
                             ├── courseId (FK → Course.id)
                             ├── createdAt
                             └── updatedAt
```

- Satu **User** memiliki banyak **Assignment**. Pemilik inilah yang boleh mengubah dan menghapus assignment tersebut.
- Satu **Course** berisi banyak **Assignment**. Course bersifat milik bersama.
- `password` disimpan sebagai **hash bcrypt**, tidak pernah sebagai teks asli.
- `image` berisi **nama file** gambar. File-nya sendiri disimpan di folder `uploads/`.
- `onDelete: Cascade`: menghapus user atau course ikut menghapus assignment-nya.

Seed mengisi **2 user**, **5 course**, dan **21 assignment** (pemiliknya bergantian antara kedua user).

| Email              | Password    |
| ------------------ | ----------- |
| edward@example.com | password123 |
| jojo@example.com   | password123 |

---

## Struktur folder

```
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.js
├── src/
│   ├── config/
│   │   ├── app.config.js
│   │   ├── multer.js            ← lokasi simpan, nama file, jenis dan ukuran file
│   │   └── mailer.js            ← koneksi SMTP Mailtrap + fungsi welcome email
│   ├── controllers/
│   │   ├── authController.js    ← register, login, me
│   │   ├── courseController.js
│   │   └── assignmentController.js   ← termasuk cek ownership dan upload gambar
│   ├── routes/
│   │   ├── index.js
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   └── assignmentRoutes.js
│   ├── middlewares/
│   │   ├── authMiddleware.js    ← validasi JWT (401 kalau token hilang, tidak sah, atau kedaluwarsa)
│   │   ├── upload.js            ← menjalankan Multer dan menerjemahkan error-nya
│   │   ├── rateLimiter.js       ← membatasi percobaan login/register
│   │   ├── validator.js         ← validasi id dan body dengan Zod
│   │   └── errorHandler.js
│   ├── validations/             ← schema Zod
│   └── utils/
│       ├── prismaClient.js
│       ├── appError.js
│       ├── response.js
│       └── fileHelper.js        ← menghapus file di uploads/
├── uploads/                     ← gambar yang diunggah (isinya tidak ikut ke Git)
│   └── .gitkeep
├── postman/                     ← file contoh untuk tes upload di Postman
├── app.js
├── server.js
├── prisma.config.ts
├── postman_collection.json
├── .env.example
└── package.json
```

---

## Cara menjalankan

### Prasyarat

- Node.js 20.19 atau lebih baru
- MySQL yang sedang berjalan (misalnya MAMP, XAMPP, atau Homebrew)
- Akun [Mailtrap](https://mailtrap.io) (gratis) untuk Email Sandbox

### Langkah

**1. Install**

```bash
git clone <url-repo-ini>
cd <nama-folder-repo>
npm install
```

**2. Buat file `.env`**

```bash
cp .env.example .env
```

Lalu isi sesuai laptopmu:

- **Database:** sesuaikan host, port, user, password, dan nama database MySQL. Contoh untuk MAMP: port `8889`, user dan password `root`.
- **`JWT_SECRET`:** isi dengan teks acak yang panjang. Contoh cara membuatnya:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- **Mailtrap:** buka Mailtrap, masuk ke **Sandboxes**, buka inbox-mu, lalu salin **Host, Port, Username, Password** dari tab **Integration → SMTP** ke `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`.

**3. Buat tabel dan isi data awal**

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

**4. Jalankan server**

```bash
npm run dev
```

Server berjalan di `http://localhost:3000`.

---

## Alur autentikasi

```
1. POST /api/auth/register   → akun dibuat, password di-hash, welcome email dikirim
2. POST /api/auth/login      → server membalas JWT token (berlaku 1 jam)
3. Request ke route yang dilindungi membawa header:
       Authorization: Bearer <token>
4. authMiddleware memeriksa token:
       tidak ada / bukan "Bearer"  → 401 Token is missing
       tanda tangan tidak cocok    → 401 Token is invalid
       sudah lewat masa berlaku    → 401 Token has expired
       sah                         → req.user diisi, lanjut ke controller
5. Untuk mengubah/menghapus assignment, controller mengecek pemiliknya:
       bukan pemilik               → 403 Forbidden
```

- **Rate limiting:** `/api/auth/register` dan `/api/auth/login` hanya menerima **10 percobaan gagal per IP dalam 15 menit**. Percobaan berikutnya dibalas `429 Too Many Requests`. Request yang berhasil tidak dihitung.
- **Pemilik diambil dari token**, bukan dari body. Field `userId` yang dikirim di body diabaikan.
- Pesan error login **sama** untuk email yang tidak terdaftar dan password yang salah, supaya tidak membocorkan email mana yang terdaftar.

---

## Daftar endpoint

Base URL: `http://localhost:3000/api`. Kolom **Auth**: 🔓 publik, 🔒 wajib token, 👤 wajib token dan harus pemilik data.

### Auth

| Method | Endpoint         | Auth | Keterangan                              | Sukses |
| ------ | ---------------- | ---- | --------------------------------------- | ------ |
| POST   | `/auth/register` | 🔓   | Daftar akun, lalu welcome email dikirim | 201    |
| POST   | `/auth/login`    | 🔓   | Login, mendapat token                   | 200    |
| GET    | `/auth/me`       | 🔒   | Data user pemilik token                 | 200    |

Body register:

```json
{ "name": "Budi", "email": "budi@example.com", "password": "password123" }
```

Body login:

```json
{ "email": "budi@example.com", "password": "password123" }
```

### Courses

| Method | Endpoint       | Auth | Keterangan                                  | Sukses |
| ------ | -------------- | ---- | ------------------------------------------- | ------ |
| GET    | `/courses`     | 🔓   | Semua course + jumlah assignment            | 200    |
| GET    | `/courses/:id` | 🔓   | Satu course + daftar assignment             | 200    |
| POST   | `/courses`     | 🔒   | Tambah course                               | 201    |
| PUT    | `/courses/:id` | 🔒   | Ubah course                                 | 200    |
| DELETE | `/courses/:id` | 🔒   | Hapus course (assignment-nya ikut terhapus) | 204    |

### Assignments

| Method | Endpoint                  | Auth | Keterangan                                    | Sukses |
| ------ | ------------------------- | ---- | --------------------------------------------- | ------ |
| GET    | `/assignments`            | 🔓   | Semua assignment + course dan pemiliknya      | 200    |
| GET    | `/assignments?courseId=2` | 🔓   | Assignment milik satu course                  | 200    |
| GET    | `/assignments/:id`        | 🔓   | Satu assignment                               | 200    |
| POST   | `/assignments`            | 🔒   | Tambah assignment (pemilik = user yang login) | 201    |
| PUT    | `/assignments/:id`        | 👤   | Ganti seluruh data (keempat field wajib)      | 200    |
| PATCH  | `/assignments/:id`        | 👤   | Ubah sebagian data                            | 200    |
| PATCH  | `/assignments/:id/image`  | 👤   | Upload atau ganti gambar                      | 200    |
| DELETE | `/assignments/:id`        | 👤   | Hapus assignment beserta gambarnya            | 204    |

Body POST / PUT assignment:

```json
{
  "title": "Lab Exercise 3",
  "deadline": "2026-12-30T23:59:00",
  "hours": 3,
  "courseId": 2
}
```

---

## Upload gambar

`PATCH /api/assignments/:id/image` menerima **`multipart/form-data`** dengan satu field bernama **`image`**.

- Format yang diterima: **JPG, PNG, WEBP**. Ukuran maksimal **2 MB**.
- File disimpan di folder `uploads/` dengan nama unik (misalnya `1797761239758-721602900.png`), dan namanya disimpan di kolom `image`.
- Gambar bisa dibuka lewat `http://localhost:3000/uploads/<nama file>`.

Siklus file:

| Kejadian                                                                              | Yang dilakukan server                                                  |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Gambar diganti dengan yang baru                                                       | gambar **lama** dihapus dari disk setelah database berhasil diperbarui |
| Gagal setelah file tersimpan (bukan pemilik, id tidak ada, atau query database gagal) | gambar **baru** yang barusan diunggah dihapus lagi                     |
| Assignment dihapus                                                                    | gambarnya ikut dihapus dari disk                                       |
| File bukan gambar, terlalu besar, atau nama field salah                               | ditolak dengan `400`                                                   |

Contoh dengan curl:

```bash
curl -X PATCH http://localhost:3000/api/assignments/1/image \
  -H "Authorization: Bearer <token>" \
  -F "image=@foto.png"
```

---

## Welcome email

Setelah register berhasil, server mengirim email "Welcome to Assignment Reminder!" ke alamat user. Karena memakai **Mailtrap Sandbox**, email tidak benar-benar terkirim ke alamat tersebut, tapi tertangkap dan bisa dilihat di inbox Mailtrap.

- Konfigurasi SMTP diambil dari `.env` (`MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM`).
- Email dikirim **di belakang layar**, jadi response register tidak menunggu email terkirim.
- Kalau pengiriman gagal (misalnya kredensial salah atau Mailtrap tidak bisa dihubungi), error hanya dicatat di terminal. **Register tetap berhasil dan server tidak crash.**

---

## Format response dan status code

```json
{
  "success": true,
  "message": "Login successful",
  "data": { "token": "eyJhbGci..." }
}
```

```json
{ "success": false, "message": "You are not allowed to modify this assignment" }
```

| Status                    | Kapan                                                               |
| ------------------------- | ------------------------------------------------------------------- |
| 200 OK                    | GET, PUT, PATCH, login berhasil                                     |
| 201 Created               | register, POST berhasil                                             |
| 204 No Content            | DELETE berhasil                                                     |
| 400 Bad Request           | input tidak valid, JSON rusak, file bukan gambar atau terlalu besar |
| 401 Unauthorized          | token hilang, tidak sah, kedaluwarsa, atau login gagal              |
| 403 Forbidden             | mengubah atau menghapus data milik user lain                        |
| 404 Not Found             | data atau route tidak ditemukan                                     |
| 409 Conflict              | email atau nama course sudah dipakai                                |
| 429 Too Many Requests     | terlalu banyak percobaan login/register gagal                       |
| 500 Internal Server Error | error tak terduga                                                   |

---

## Testing dengan Postman

File `postman_collection.json` berisi **36 request** (skenario positif dan negatif) dengan **77 tes otomatis**, dalam 5 folder yang dijalankan berurutan:

1. **Auth:** register dua user (A dan B), email kembar, input tidak valid, password salah, login (token disimpan otomatis), dan `/auth/me` dengan dan tanpa token.
2. **Courses:** route yang dilindungi, dengan dan tanpa token.
3. **Assignments dan ownership:** user B mencoba mengubah dan menghapus milik user A (403).
4. **Image upload:** upload, ganti gambar, file bukan gambar, tanpa file, bukan pemilik, dan pengecekan bahwa gambar lama terhapus dari disk.
5. **Cleanup:** menghapus data uji beserta gambarnya.

Cara menjalankan:

1. Import `postman_collection.json` ke Postman.
2. Buka **Settings → General → Working directory**, lalu pilih folder proyek ini, supaya Postman menemukan file contoh di folder `postman/`.
3. Pastikan variabel `baseUrl` dan `fileUrl` di koleksi sesuai port server.
4. Jalankan dengan **Run collection**.

Email user uji dibuat dari waktu saat itu, jadi koleksi bisa dijalankan berulang kali. Setiap run menghasilkan 4 percobaan gagal yang disengaja, sehingga setelah 2 run berturut-turut rate limiter akan aktif (429). Restart server untuk mengembalikan hitungannya ke 0.

---

## Catatan

Folder `frontend/` adalah website dari Mini Project 1 dan 2. Fitur menampilkan daftar tugas tetap berjalan, tapi menambah, mengubah, dan menghapus tugas dari website belum mengirim token, sehingga ditolak dengan 401. Integrasi frontend dengan login tidak termasuk ruang lingkup Mini Project 3.
