# Coffee Shop Menu REST API - Midterm Express 5

| Identitas | Keterangan |
| --- | --- |
| Nama | Abel Hendrik M. P |
| NIM | 20230040075 |
| Kelas | TI25I |
| Mata kuliah | Pemrograman Berbasis Platform |
| Dosen | NUGRAHA, M.Kom |
| Program studi | S1 Teknik Informatika, Universitas Nusa Putra |
| Tema | Menu coffee shop, resource `/menus` |

API Node.js dan Express 5 ini menyediakan CRUD menu menggunakan array in-memory. Implementasi utama berada dalam `index.js`, `middleware.js`, dan `routes/menus.js`. Berkas pengujian, panduan, slide, dan video dipisahkan berdasarkan fungsinya.

## 1. Mulai di sini

- [Presentasi 7 slide](coffee-shop-api-presentation.html), video ada di slide 6.
- [Video demo API](demo/coffee-shop-api-demo.mp4).
- [Panduan implementasi dan Q&A](docs/midterm-study-guide.md).
- [Panduan versi PDF](docs/midterm-study-guide-abel-hendrik-20230040075.pdf).
- [Laporan 15 skenario rekaman aktual](demo/api-test-results.json).
- [Petunjuk perekaman dan batasan demo](demo/README.md).

Presentasi online: https://abel-ti23.github.io/midterm-expressjs-rest-api/

**Perbedaan penting:** GitHub Pages hanya menyajikan slide dan rekaman MP4. Backend Express harus dijalankan menggunakan Node.js; Pages bukan server API. Rekaman tidak menggunakan respons JSON buatan dan tidak memiliki narasi audio. Pengujian otomatis dan rekaman browser bukan bukti screenshot Postman/Thunder Client.

## 2. Struktur direktori

Root repositori sama dengan root aplikasi. Tidak perlu masuk ke folder proyek kedua yang bersarang.

```text
midterm-20230040075-abel-hendrik/
|-- .gitattributes                      # Aturan line ending dan berkas biner
|-- .gitignore                          # Mencegah dependency, secret, dan cache ikut commit
|-- .nojekyll                           # GitHub Pages menyajikan berkas statis
|-- .nvmrc                              # Node.js 22
|-- README.md                           # Halaman utama dokumentasi
|-- package.json
|-- package-lock.json                   # Dependency lock untuk npm ci
|-- requirements-demo.txt               # Python opsional untuk recorder/QA
|-- index.js                            # Entry point API
|-- middleware.js                       # Logger, auth demo, 404, error handler
|-- index.html                          # Halaman masuk presentasi GitHub Pages
|-- 404.html                            # Halaman fallback dan pengalihan URL slide lama
|-- coffee-shop-api-presentation.html    # Slide presentasi utama
|-- routes/
|   `-- menus.js                        # Router CRUD dan 5 data awal
|-- docs/
|   |-- midterm-study-guide.md
|   |-- midterm-study-guide.html
|   `-- midterm-study-guide-abel-hendrik-20230040075.pdf
|-- demo/
|   |-- README.md
|   |-- api-walkthrough.html             # UI request fetch ke server nyata
|   |-- record-api-demo.py               # Recorder browser yang dapat dijalankan ulang
|   |-- coffee-shop-api-demo.mp4
|   |-- coffee-shop-api-demo-poster.jpg
|   `-- api-test-results.json
|-- scripts/
|   `-- check-repository.py              # Pemeriksaan struktur dan kesiapan Git
`-- tests/
    `-- api.test.js                     # Uji HTTP nyata dengan node:test
```

`.git/`, `node_modules/`, `.delivery/`, `demo/qa/`, dan cache recorder bersifat lokal. Folder tersebut bukan bagian berkas penyerahan yang dilacak Git.

## 3. Instalasi dan menjalankan API

Gunakan Node.js 22 sesuai `.nvmrc` dan npm. Paket mendeklarasikan Node.js minimal 20.

Untuk salinan baru, jalankan dari folder induk yang belum berisi proyek dengan nama ini:

```bash
git clone https://github.com/abel-TI23/midterm-expressjs-rest-api.git midterm-20230040075-abel-hendrik
cd midterm-20230040075-abel-hendrik
npm ci
npm start
```

Jika sudah berada di folder proyek, **jangan clone lagi di dalamnya**. Cukup jalankan `npm ci` dan `npm start`.

Server menggunakan `http://localhost:3000` secara default. Port dapat diubah melalui variabel lingkungan `PORT`.

```bash
# Mode development dengan native watch
npm run dev

# Pemeriksaan sintaks dan seluruh uji HTTP otomatis
npm run check

# Uji HTTP saja; server uji dan port sementara dikelola otomatis
npm test
```

`npm ci` menggunakan `package-lock.json`. Jangan menghapus lockfile untuk mengatasi error tanpa memeriksa penyebabnya. Pengujian tidak membutuhkan server yang dinyalakan manual, framework pengujian tambahan, atau database.

## 4. Model dan validasi data

Lima data awal adalah Espresso Single, Americano Classic, Caffe Latte Creamy, Matcha Green Tea, dan Croissant Butter.

| Field | Aturan |
| --- | --- |
| `id` | Dibuat server, bilangan bulat positif |
| `name` | String tidak kosong; spasi tepi dihapus |
| `category` | String tidak kosong; spasi tepi dihapus |
| `price` | Number terbatas dan lebih besar dari nol |
| `stock` | Safe integer tidak negatif; nol diperbolehkan |

POST dan PUT membutuhkan seluruh empat field selain ID. PUT mengganti keseluruhan field yang dapat diubah, bukan PATCH parsial. String angka tidak diterima sebagai number. Data berubah hanya di RAM dan kembali ke lima seed saat proses Node diulang.

## 5. Endpoint

| Method | Endpoint | Fungsi dan status utama |
| --- | --- | --- |
| GET | `/` | Identitas pengembang dan informasi API; 200 |
| GET | `/menus` | Semua menu; 200 |
| GET | `/menus/:id` | Detail; 200, ID tidak valid 400, tidak ditemukan 404 |
| POST | `/menus` | Tambah menu; 201, payload tidak valid 400 |
| PUT | `/menus/:id` | Penggantian data; 200, 400, atau 404 |
| DELETE | `/menus/:id` | Hapus dengan auth demo; 200, 400, 401, atau 404 |
| GET | `/menus/category` | Parameter opsional tidak diisi: semua menu; 200 |
| GET | `/menus/category/Coffee` | Filter kategori case-insensitive; 200 |
| GET | `/menus/search?name=latte` | Search nama; 200, query tidak valid 400 |
| GET | `/files/images/coffee/latte.jpg` | Array segmen wildcard bernama; 200 |
| ANY | Endpoint yang tidak terdaftar | Respons JSON 404 |

Untuk POST/PUT gunakan `Content-Type: application/json`.

```json
{
  "name": "Vanilla Latte",
  "category": "Coffee",
  "price": 28000,
  "stock": 10
}
```

DELETE membutuhkan header `x-auth-token` sesuai konfigurasi demonstrasi di `middleware.js`. Nilainya tidak ditulis di dokumentasi/laporan. Ini autentikasi statis untuk tugas, bukan JWT, session, atau keamanan produksi. Recorder dan pengujian membaca nilai tersebut saat runtime tanpa mencetaknya.

Wildcard `/files/*path` mengembalikan metadata segmen JSON, bukan berkas dari disk. `/search` dan `/category{/:name}` didaftarkan sebelum `/:id`. Urutan middleware adalah parser JSON, logger, routes, notFound, lalu errorHandler empat parameter.

## 6. Menjalankan slide dan merekam ulang demo

Buka `coffee-shop-api-presentation.html` di browser, atau sajikan repositori melalui server statis lokal:

```bash
python3 -m http.server 8877 --bind 127.0.0.1
```

Buka `http://127.0.0.1:8877/`. Server statis ini hanya untuk slide/video, bukan API. Video menggunakan path relatif dalam folder `demo/`; jangan memindahkan HTML hasil ekspor tanpa folder tersebut.

Instruksi lengkap recorder ada di [demo/README.md](demo/README.md). Perekaman memerlukan Python Playwright, Chrome, ffmpeg, dan ffprobe; prasyarat ini tidak diperlukan untuk menjalankan API dengan npm.

## 7. Commit dan push yang aman

Repo menggunakan branch `main` dan origin `https://github.com/abel-TI23/midterm-expressjs-rest-api.git`. Gunakan identitas GitHub kampus `abel-TI23`; jangan menyimpan credential/token di URL remote, README, atau berkas `.env` yang dilacak Git.

Jalankan pemeriksaan berikut dari root proyek sebelum commit:

```bash
git status --short --branch
git remote -v
git fetch origin
npm ci
npm run check
python3 scripts/check-repository.py
git diff --check
```

Stage hanya berkas yang sengaja diubah, lalu periksa `git diff --cached --stat`, `git diff --cached`, dan `git diff --cached --check` sebelum `git commit`. Jangan ikutkan `node_modules/`, `.env`, `.git/`, `.delivery/`, raw WebM, atau cache browser/Python.

```bash
git commit -m "docs: clarify midterm documentation"
git push origin main
git fetch origin
python3 scripts/check-repository.py --require-clean --require-synced
```

Gunakan pesan commit sesuai perubahan nyata. Jika tidak ada staged change, tidak perlu membuat commit kosong. Jika push ditolak karena remote lebih baru, fetch dan tinjau perubahan terlebih dahulu; jangan menggunakan force push, menghapus `.git`, membuat ulang histori, atau menjalankan `reset --hard` sebagai perbaikan otomatis.

Keberhasilan push diverifikasi dengan HEAD lokal sama dengan `origin/main` setelah fetch. Keberhasilan Pages diperiksa terpisah melalui build dan halaman live, bukan disimpulkan dari hasil push saja.
