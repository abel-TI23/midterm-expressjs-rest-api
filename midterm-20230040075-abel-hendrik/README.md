# Midterm Project : Build a REST API with ExpressJS 5

**Mata Kuliah:** Pemrograman Berbasis Platform (TI25I)<br>
**Dosen Pengajar:** NUGRAHA, M.Kom<br>
**Nama Mahasiswa:** Abel Hendrik M. P<br>
**NIM:** 20230040075<br>
**Program Studi:** S1 Teknik Informatika, Universitas Nusa Putra
**Tema Terpilih:** Coffee Shop Menu (`/menus`)

---

## 1. Deskripsi Proyek
Proyek ini membangun backend RESTful API menggunakan **Node.js dan Express.js versi 5.x** untuk mengelola data menu coffee shop secara in-memory (menggunakan JavaScript Array of Objects tanpa database).

Proyek ini telah memenuhi seluruh 7 kriteria teknis penilaian, 9 route wajib, fitur routing modern Express 5, arsitektur modular, middleware otentikasi & logger, error handling terpusat, serta fitur pencarian query string (Bonus Poin).

---

## 2. Struktur Direktori Proyek
```text
midterm-20230040075-abel-hendrik/
├── index.js          # Entry point server, konfigurasi pipeline & route mounting
├── middleware.js     # Kumpulan middleware: logger, requireAuth, notFound, errorHandler
├── routes/
│   └── menus.js      # Modular router untuk resource menu coffee shop & in-memory data
├── package.json      # Konfigurasi dependensi (Express 5) & npm scripts
└── README.md         # Dokumentasi lengkap proyek
```

---

## 3. Cara Menjalankan Server

1. **Instalasi Dependensi:**
   ```bash
   npm install
   ```

2. **Jalankan Server (Mode Development):**
   ```bash
   npm run dev
   ```
   *Server akan otomatis berjalan di `http://localhost:3000` dengan auto-reload native.*

---

## 4. Daftar Lengkap Endpoint API

| No | Method | Endpoint | Deskripsi | Status Code | Header Khusus |
|:---|:---|:---|:---|:---:|:---|
| 1 | `GET` | `/` | Pesan selamat datang & profil pengembang | `200 OK` | - |
| 2 | `GET` | `/menus` | Menampilkan seluruh daftar menu | `200 OK` | - |
| 3 | `GET` | `/menus/:id` | Mengambil detail 1 menu berdasarkan ID | `200 OK` / `404` | - |
| 4 | `POST` | `/menus` | Menambahkan menu baru ke sistem | `201 Created` / `400` | `Content-Type: application/json` |
| 5 | `PUT` | `/menus/:id` | Memperbarui data menu yang sudah ada | `200 OK` / `400` / `404` | `Content-Type: application/json` |
| 6 | `DELETE`| `/menus/:id` | Menghapus menu dari sistem (Protected) | `200 OK` / `401` / `404` | `x-auth-token: admin123` |
| 7 | `GET` | `/menus/category{/:name}` | Filter kategori (Express 5 optional syntax) | `200 OK` | - |
| 8 | `GET` | `/menus/search?name=...` | Pencarian nama menu via query string (Bonus) | `200 OK` / `400` | - |
| 9 | `GET` | `/files/*path` | Named wildcard path matching (Express 5) | `200 OK` | - |
| 10| `ANY` | `/endpoint-acak` | Global 404 handler untuk route tak dikenal | `404 Not Found` | - |

---

## 5. Jawaban Kunci untuk Sesi Q&A Dosen (3 Menit)

**Pertanyaan: Mengapa urutan middleware, routes, 404 handler, dan error handler di `index.js` harus berurutan seperti itu?**
* **Jawaban:**
  1. `express.json()` dan `logger` harus di paling atas agar request body terbaca dan setiap request langsung tercatat sebelum masuk ke rute logika.
  2. Rute aplikasi ditaruh di tengah untuk mengevaluasi URL yang cocok.
  3. `notFound` ditaruh persis setelah rute aplikasi; jika ada request yang tidak cocok dengan rute manapun, fungsi ini yang menangkapnya sebagai 404.
  4. `errorHandler` (dengan 4 parameter: `err, req, res, next`) wajib ditaruh paling bawah sebagai *terminal error handler* untuk menangkap seluruh error yang dilempar (`throw err`) dari async route tanpa membuat server crash.
