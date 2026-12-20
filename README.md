# Assignment Reminder API

REST API untuk mencatat tugas kuliah beserta mata kuliahnya, dibuat untuk Mini Project 2 TPM BNCC Back End. Proyek ini melanjutkan website Assignment Reminder dari Mini Project 1: data yang dulu disimpan di array browser sekarang disimpan di database MySQL lewat API.

**Tech stack:** Node.js, Express.js 5, MySQL, Prisma ORM 7, Zod (validasi), CORS. Frontend memakai HTML, CSS, dan JavaScript (ES modules) dengan `fetch` + `async/await`.

---

## Daftar isi

1. [Gambaran besar](#gambaran-besar)
2. [Struktur database](#struktur-database)
3. [Struktur folder](#struktur-folder)
4. [Alur satu request](#alur-satu-request)
5. [Cara menjalankan](#cara-menjalankan)
6. [Daftar endpoint](#daftar-endpoint)
7. [Format response dan status code](#format-response-dan-status-code)
8. [Testing dengan Postman](#testing-dengan-postman)
9. [Frontend](#frontend)

---

## Gambaran besar

```
┌──────────────┐   request (fetch)   ┌──────────────┐    Prisma    ┌──────────────┐
│   Frontend   │ ──────────────────► │   Backend    │ ───────────► │    MySQL     │
│  (browser)   │ ◄────────────────── │  (Express)   │ ◄─────────── │  (database)  │
└──────────────┘    response JSON    └──────────────┘              └──────────────┘
```

Browser tidak bisa mengakses database secara langsung. Frontend mengirim request ke backend, backend memvalidasi request itu, mengambil atau menyimpan data lewat Prisma, lalu membalas dengan JSON.

---

## Struktur database

Ada dua model dengan relasi **one-to-many (1:N)**: satu mata kuliah (`Course`) punya banyak tugas (`Assignment`).

```
Course                         Assignment
├── id (PK)                    ├── id (PK)
├── name (unique)              ├── title
├── createdAt                  ├── deadline
└── assignments ──── 1 : N ──► ├── hours
                               ├── courseId (FK → Course.id)
                               ├── createdAt
                               └── updatedAt
```

- `name` pada Course bersifat `@unique`, jadi tidak boleh ada dua mata kuliah dengan nama sama.
- `onDelete: Cascade`: kalau sebuah course dihapus, semua assignment miliknya ikut terhapus.
- Seed mengisi **5 course** dan **21 assignment** sebagai data awal.

---

## Struktur folder

```
├── prisma/
│   ├── schema.prisma            ← rancangan tabel
│   ├── migrations/              ← riwayat perubahan tabel (dibuat prisma migrate)
│   └── seed.js                  ← pengisi data dummy
├── src/
│   ├── config/
│   │   └── app.config.js        ← membaca PORT dari .env
│   ├── controllers/
│   │   ├── courseController.js
│   │   └── assignmentController.js   ← logika setiap endpoint
│   ├── routes/
│   │   ├── index.js             ← pintu masuk semua route /api
│   │   ├── courseRoutes.js
│   │   └── assignmentRoutes.js  ← daftar URL, method, dan middleware
│   ├── middlewares/
│   │   ├── errorHandler.js      ← penangkap semua error + 404 route
│   │   └── validator.js         ← validasi ID dan body
│   ├── validations/
│   │   ├── courseValidation.js
│   │   └── assignmentValidation.js   ← aturan input (schema Zod)
│   └── utils/
│       ├── prismaClient.js      ← koneksi Prisma ke MySQL (satu untuk seluruh app)
│       ├── appError.js          ← error yang membawa status code
│       └── response.js          ← format response yang seragam
├── frontend/                    ← website Mini Project 1 yang sudah memakai fetch
├── app.js                       ← menyusun aplikasi Express (middleware + routes)
├── server.js                    ← menyalakan server
├── prisma.config.ts             ← pengaturan Prisma CLI (schema, migrations, seed, URL database)
├── postman_collection.json      ← kumpulan request untuk testing
├── .env.example                 ← contoh isi .env
└── package.json
```

Pembagian tugasnya mengikuti pola MVC:

- **routes** menjawab "URL ini dikerjakan oleh fungsi apa?"
- **middlewares** menjawab "Request ini boleh lanjut atau tidak?"
- **controllers** menjawab "Apa yang harus dikerjakan?"
- **utils** berisi alat bantu yang dipakai banyak file.

---

## Alur satu request

Contoh: menambah tugas lewat `POST /api/assignments`.

```
1. app.js                    cors() mengizinkan request dari frontend
                             express.json() mengubah body JSON menjadi req.body
2. routes/index.js           URL diawali /assignments → assignmentRoutes
3. routes/assignmentRoutes   POST / → validateBody(assignmentSchema) → createAssignment
4. middlewares/validator     body dicek dengan schema Zod
                             ├─ tidak valid → langsung balas 400, controller tidak dijalankan
                             └─ valid → next()
5. controllers/assignment    cek courseId benar-benar ada, lalu prisma.assignment.create()
6. utils/response            sendSuccess() membalas 201 + JSON
```

Kalau terjadi masalah di dalam controller (misalnya data tidak ditemukan), controller melempar `AppError`. Error itu masuk ke `catch`, diteruskan dengan `next(error)`, lalu dibalas oleh `errorHandler` dengan status code yang sesuai.

---

## Cara menjalankan

### Prasyarat

- Node.js **20.19 atau lebih baru**
- MySQL yang sedang berjalan (misalnya lewat MAMP, XAMPP, atau Homebrew)

### Langkah

**1. Clone dan install**

```bash
git clone <url-repo-ini>
cd <nama-folder-repo>
npm install
```

`npm install` juga otomatis menjalankan `prisma generate` untuk membuat Prisma Client di folder `generated/`.

**2. Buat file `.env`**

```bash
cp .env.example .env
```

Lalu sesuaikan isinya dengan MySQL di laptopmu. Contoh untuk MAMP (port 8889, user dan password `root`):

```
DATABASE_URL="mysql://root:root@localhost:8889/assignment_reminder"
DATABASE_HOST="localhost"
DATABASE_PORT=8889
DATABASE_USER="root"
DATABASE_PASSWORD="root"
DATABASE_NAME="assignment_reminder"
PORT=3000
```

**3. Buat tabel dan isi data awal**

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

- `migrate dev` membuat database dan tabel sesuai `prisma/migrations`.
- `generate` membuat ulang Prisma Client (di Prisma 7 tidak lagi otomatis setelah migrate).
- `db seed` mengisi 5 course dan 21 assignment.

**4. Jalankan server**

```bash
npm run dev
```

Server berjalan di `http://localhost:3000`. Buka alamat itu di browser, dan harusnya muncul:

```json
{
  "success": true,
  "message": "Assignment Reminder API is running",
  "data": null
}
```

**5. Jalankan frontend**

Buka `frontend/index.html` dengan **Live Server** di VS Code (klik kanan → _Open with Live Server_). Jangan dibuka dengan double-click, karena browser memblokir ES modules dari alamat `file://`.

---

## Daftar endpoint

Base URL: `http://localhost:3000/api`

### Courses

| Method | Endpoint       | Keterangan                                  | Body                              | Sukses |
| ------ | -------------- | ------------------------------------------- | --------------------------------- | ------ |
| GET    | `/courses`     | Semua course + jumlah assignment-nya        | -                                 | 200    |
| GET    | `/courses/:id` | Satu course + daftar assignment-nya         | -                                 | 200    |
| POST   | `/courses`     | Tambah course                               | `{ "name": "Data Structures" }`   | 201    |
| PUT    | `/courses/:id` | Ubah course                                 | `{ "name": "Data Structures 2" }` | 200    |
| DELETE | `/courses/:id` | Hapus course (assignment-nya ikut terhapus) | -                                 | 204    |

### Assignments

| Method | Endpoint                  | Keterangan                                            | Body                  | Sukses |
| ------ | ------------------------- | ----------------------------------------------------- | --------------------- | ------ |
| GET    | `/assignments`            | Semua assignment + course-nya, urut deadline terdekat | -                     | 200    |
| GET    | `/assignments?courseId=2` | Assignment milik satu course saja                     | -                     | 200    |
| GET    | `/assignments/:id`        | Satu assignment                                       | -                     | 200    |
| POST   | `/assignments`            | Tambah assignment                                     | lihat contoh di bawah | 201    |
| PUT    | `/assignments/:id`        | Ganti seluruh data (keempat field wajib)              | lihat contoh di bawah | 200    |
| PATCH  | `/assignments/:id`        | Ubah sebagian data                                    | `{ "hours": 5 }`      | 200    |
| DELETE | `/assignments/:id`        | Hapus assignment                                      | -                     | 204    |

Contoh body POST / PUT assignment:

```json
{
  "title": "Lab Exercise 3",
  "deadline": "2026-12-20T23:59:00",
  "hours": 3,
  "courseId": 2
}
```

Aturan validasi:

| Field           | Aturan                                                                   |
| --------------- | ------------------------------------------------------------------------ |
| `title`         | teks, 1–150 karakter (spasi di awal/akhir dibuang)                       |
| `deadline`      | tanggal yang valid, misalnya `"2026-12-20"` atau `"2026-12-20T23:59:00"` |
| `hours`         | bilangan bulat, minimal 1                                                |
| `courseId`      | bilangan bulat positif, dan course-nya harus ada                         |
| `name` (course) | teks, 1–100 karakter, tidak boleh sama dengan course lain                |

---

## Format response dan status code

Semua response memakai bentuk yang sama.

**Berhasil:**

```json
{
  "success": true,
  "message": "Assignment created successfully",
  "data": {
    "id": 22,
    "title": "Lab Exercise 3",
    "course": { "id": 2, "name": "Calculus" }
  }
}
```

**Gagal validasi:**

```json
{
  "success": false,
  "message": "Invalid input",
  "errors": [{ "field": "hours", "message": "Hours must be at least 1" }]
}
```

| Status                    | Kapan                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| 200 OK                    | GET, PUT, PATCH berhasil                                                                         |
| 201 Created               | POST berhasil                                                                                    |
| 204 No Content            | DELETE berhasil (tanpa body)                                                                     |
| 400 Bad Request           | input tidak valid, ID bukan angka, JSON rusak, atau `courseId` menunjuk ke course yang tidak ada |
| 404 Not Found             | data tidak ditemukan, atau route tidak ada                                                       |
| 409 Conflict              | nama course sudah dipakai (Prisma `P2002`)                                                       |
| 500 Internal Server Error | error tak terduga (detailnya dicetak di terminal server)                                         |

Semua error ditangani di satu tempat, yaitu `src/middlewares/errorHandler.js`. Setiap controller memakai `try...catch` dan meneruskan error ke sana dengan `next(error)`.

---

## Testing dengan Postman

File `postman_collection.json` berisi **33 request** (skenario positif dan negatif) dengan tes otomatis yang memeriksa status code dan isi response.

1. Buka Postman → **Import** → pilih `postman_collection.json`.
2. Pastikan variabel `baseUrl` di collection sesuai server (default `http://localhost:3000/api`).
3. Pastikan sudah menjalankan `npx prisma db seed` (tes nama kembar memakai course `Calculus` dari seed).
4. Klik kanan collection → **Run collection** → **Run**.

Collection ini membuat datanya sendiri lalu menghapusnya lagi di akhir, jadi aman dijalankan berulang kali.

---

## Frontend

Folder `frontend/` berisi website Assignment Reminder dari Mini Project 1 yang sekarang terhubung ke API ini.

| File                | Tugas                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `src/data/api.js`   | pembungkus `fetch`: mengirim request, membaca JSON, mengubah response gagal menjadi `Error` |
| `src/data/state.js` | fungsi-fungsi data (ambil, tambah, ubah, hapus) yang memanggil API                          |
| `src/ui/render.js`  | menampilkan daftar tugas dan mengisi dropdown mata kuliah                                   |
| `src/app.js`        | mengatur form, tombol, pencarian, loading state, dan error state                            |

- **Loading state:** selama request berjalan, muncul teks "Memuat data..." atau "Menyimpan...", dan tombol di-disable.
- **Error state:** kalau server mati, muncul pesan "Tidak bisa terhubung ke server". Kalau input ditolak API, pesan validasinya ditampilkan di bawah form.
- **CORS:** frontend berjalan di port 5500 (Live Server), sedangkan API di port 3000. Backend mengizinkannya lewat `app.use(cors())`.
