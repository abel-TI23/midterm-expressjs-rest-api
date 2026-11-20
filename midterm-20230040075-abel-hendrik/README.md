# Midterm Project: Build a REST API with ExpressJS

**Mata Kuliah:** Pemrograman Berbasis Platform (TI25I)  
**Universitas:** Nusa Putra  
**Nama:** Abel Hendrik M.P  
**NIM:** 20230040075  
**Tema:** Buku / Library  
**Tanggal:** 17 November 2026

## Deskripsi

REST API sederhana menggunakan Node.js dan Express 5 yang mengelola data buku, disimpan dalam JavaScript array (tanpa database). API mendukung operasi CRUD (Create, Read, Update, Delete) dengan rute yang bersih, route file terpisah, middleware, dan error handling yang tepat.

## Struktur Folder

```
midterm-20230040075-abel-hendrik/
├── index.js              # Entry point: middleware → routes → 404 → error handler
├── middleware.js         # Logger, requireAuth, notFound, errorHandler
├── package.json          # Konfigurasi dependencies dan scripts
├── README.md             # Dokumentasi ini
└── routes/
    └── books.js          # Resource routes + data array
```

## Cara Menjalankan

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Jalankan server (development mode dengan nodemon):**
   ```bash
   npm run dev
   ```

   Atau dengan mode produksi:
   ```bash
   npm start
   ```

3. Server akan berjalan di `http://localhost:3000` (atau port lain jika diset via environment variable `PORT`).

## Daftar Rute (Routes)

| No | Method | Path | Deskripsi | Kode Sukses |
|----|--------|------|-----------|-------------|
| 1 | GET | `/` | Welcome message dengan nama dan tema | 200 |
| 2 | GET | `/books` | List semua item buku | 200 |
| 3 | GET | `/books/:id` | Get satu item berdasarkan ID | 200 |
| 4 | POST | `/books` | Tambah item buku baru | 201 |
| 5 | PUT | `/books/:id` | Update item buku berdasarkan ID | 200 |
| 6 | DELETE | `/books/:id` | Hapus item buku (butuh auth token) | 200 |
| 7 | GET | `/books/category{/:name}` | Filter buku berdasarkan kategori/nama | 200 |
| 8 | GET | `/files/*path` | Menampilkan wildcard path sebagai array | 200 |
| 9 | GET | *(unknown URL)* | Returns 404 dari 404 handler | 404 |

## Contoh Penggunaan

### GET / (Welcome)
```bash
curl http://localhost:3000/
```

### GET /books (List semua)
```bash
curl http://localhost:3000/books
```

### GET /books/:id (Satu item)
```bash
curl http://localhost:3000/books/1
```

### POST /books (Tambah baru)
```bash
curl -X POST http://localhost:3000/books \
  -H "Content-Type: application/json" \
  -d '{"title": "Buku Baru", "author": "Penulis Baru", "year": 2024}'
```

### PUT /books/:id (Update)
```bash
curl -X PUT http://localhost:3000/books/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Judul Diperbarui"}'
```

### DELETE /books/:id (Hapus, butuh token)
```bash
curl -X DELETE http://localhost:3000/books/1 \
  -H "Authorization: Bearer my-secret-token"
```

### GET /books/category{/:name} (Filter)
```bash
curl "http://localhost:3000/books/category/Andrea"
```

### GET /files/*path (Wildcard)
```bash
curl http://localhost:3000/files/folder/subfolder/file.txt
```

## Error Handling

| Kode | Kondisi | Contoh Respons |
|------|---------|----------------|
| 400 | Field wajib hilang (POST/PUT) | `{ "success": false, "message": "Missing required fields...", "error": "VALIDATION_ERROR" }` |
| 401 | Token tidak ada atau salah (DELETE) | `{ "success": false, "message": "Unauthorized...", "error": "MISSING_TOKEN" }` |
| 404 | Item tidak ditemukan atau URL tidak diketahui | `{ "success": false, "message": "...", "error": "NOT_FOUND" }` |
| 500 | Internal server error | `{ "success": false, "message": "Internal Server Error", "error": "INTERNAL_SERVER_ERROR" }` |

## Catatan Penting

- Data disimpan dalam array JavaScript (memori), tidak ada database.
- `id` dihasilkan secara otomatis, tidak ditulis oleh user.
- Route `/books/category{/:name}` harus diletakkan **sebelum** `/books/:id` agar Express tidak menafsirkan "category" sebagai id.
- `node_modules` **tidak** di-upload ke repository.
- Untuk DELETE, sertakan header: `Authorization: Bearer <token>`

## Bonus yang Diterapkan

- Custom error message format yang konsisten di setiap response error (`success`, `message`, `error`)

## Screenshots

Screenshots pengujian setiap route menggunakan Postman atau Thunder Client tersimpan di folder `screenshots/`.
