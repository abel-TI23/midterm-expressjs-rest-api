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

API Node.js dan Express 5 ini menyediakan CRUD menu menggunakan SQLite lokal. Implementasi utama berada dalam `database.js`, `index.js`, `middleware.js`, dan `routes/menus.js`. Berkas pengujian, panduan, slide, dan video dipisahkan berdasarkan fungsinya.

## Sesi 9 | Connecting into databases

`npm start` membuat `data/coffee-shop.sqlite` otomatis. `database.js` mengisi lima menu saat membuat tabel `menus`. Menghapus seluruh menu tetap menghasilkan tabel kosong setelah restart. File database lokal diabaikan Git. Gunakan `DATABASE_PATH=data/demo.sqlite npm start` untuk demo terpisah. Tes memakai file sementara sendiri.

Untuk memeriksa persistensi, jalankan POST pada bagian 6, catat `data.id`, hentikan server dengan Ctrl+C, lalu jalankan kembali dengan path yang sama. Buka `/menus/<id>` menggunakan ID tadi. Node 22 dapat menampilkan `ExperimentalWarning` untuk SQLite.

Video midterm merekam versi awal sebelum integrasi SQLite. Gunakan API lokal untuk demo sesi 9.

## 1. Link pengumpulan dan panduan

Tiga tautan publik untuk pengumpulan:

1. Video demo browser dengan narasi Bahasa Indonesia: https://abel-ti23.github.io/midterm-expressjs-rest-api/demo/coffee-shop-api-demo.mp4
2. Slide presentasi GitHub Pages: https://abel-ti23.github.io/midterm-expressjs-rest-api/
3. Repositori sumber: https://github.com/abel-TI23/midterm-expressjs-rest-api

Berkas pendukung di repositori:

- [Presentasi 7 slide](coffee-shop-api-presentation.html), video ada di slide 6.
- [Video demo API](demo/coffee-shop-api-demo.mp4).
- [Panduan implementasi dan Q&A](docs/midterm-study-guide.md).
- [Panduan versi PDF](docs/midterm-study-guide-abel-hendrik-20230040075.pdf).
- [Laporan skenario rekaman aktual](demo/api-test-results.json).
- [Naskah narasi Bahasa Indonesia](demo/narration-id.md) dan [subtitle opsional](demo/captions-id.vtt).
- [Panduan demo langsung manual](docs/midterm-study-guide.md#6-demo-langsung-manual).
- [Keterangan rekaman dan batasannya](demo/README.md).

Presentasi online: https://abel-ti23.github.io/midterm-expressjs-rest-api/

**Perbedaan penting:** GitHub Pages hanya menyajikan slide dan rekaman MP4. Backend Express harus dijalankan menggunakan Node.js; Pages bukan server API. Rekaman menggunakan Console DevTools Chrome asli, request ke server Express lokal, dan narasi sintetis Bahasa Indonesia. Respons tidak dibuat-buat; nilai token demo disamarkan. Narasi bukan rekaman suara mahasiswa. Pengujian otomatis dan rekaman browser tidak menggantikan demo manual.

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
|-- index.js                            # Entry point API
|-- middleware.js                       # Logger, auth demo, 404, error handler
|-- index.html                          # Halaman masuk presentasi GitHub Pages
|-- 404.html                            # Halaman fallback dan pengalihan URL slide lama
|-- coffee-shop-api-presentation.html    # Slide presentasi utama
|-- routes/
|   `-- menus.js                        # Router CRUD dan validasi
|-- docs/
|   |-- midterm-study-guide.md
|   |-- midterm-study-guide.html
|   `-- midterm-study-guide-abel-hendrik-20230040075.pdf
|-- demo/
|   |-- README.md
|   |-- coffee-shop-api-demo.mp4
|   |-- coffee-shop-api-demo-poster.jpg
|   |-- narration-id.md
|   |-- captions-id.vtt
|   `-- api-test-results.json
`-- tests/
    `-- api.test.js                     # Uji HTTP nyata dengan node:test
```

`.git/`, `node_modules/`, `.delivery/`, `demo/qa/`, dan cache bersifat lokal. Recorder, HTML khusus perekaman, dependency Python, dan pemeriksa Git juga dikecualikan melalui `.gitignore` dan tidak lagi dilacak pada versi submission ini. Berkas tersebut tidak diperlukan untuk menjalankan atau mendemokan API. Pengujian HTTP di `tests/` tetap disertakan.

## 3. Instalasi dan menjalankan API

Gunakan Node.js 22 (minimal 22.13.0) sesuai `.nvmrc` dan npm. Gunakan versi 22.13.0 atau lebih baru untuk `node:sqlite`.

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

`npm ci` menggunakan `package-lock.json`. Jangan menghapus lockfile untuk mengatasi error tanpa memeriksa penyebabnya. Pengujian tidak membutuhkan server yang dinyalakan manual, framework pengujian tambahan, atau server database terpisah.

## 4. Model dan validasi data

Lima data awal adalah Espresso Single, Americano Classic, Caffe Latte Creamy, Matcha Green Tea, dan Croissant Butter.

| Field | Aturan |
| --- | --- |
| `id` | Dibuat server, bilangan bulat positif |
| `name` | String tidak kosong; spasi tepi dihapus |
| `category` | String tidak kosong; spasi tepi dihapus |
| `price` | Number terbatas dan lebih besar dari nol |
| `stock` | Safe integer tidak negatif; nol diperbolehkan |

POST dan PUT membutuhkan seluruh empat field selain ID. PUT mengganti keseluruhan field yang dapat diubah, bukan PATCH parsial. String angka tidak diterima sebagai number. Perubahan disimpan di SQLite dan bertahan setelah restart.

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

DELETE membutuhkan header `x-auth-token` sesuai konfigurasi demonstrasi di `middleware.js`. Nilainya tidak ditulis di dokumentasi/laporan. Ini autentikasi statis untuk tugas, bukan JWT, session, atau keamanan produksi. Pengujian membaca nilai tersebut saat runtime tanpa mencetaknya.

Wildcard `/files/*path` mengembalikan metadata segmen JSON, bukan berkas dari disk. `/search` dan `/category{/:name}` didaftarkan sebelum `/:id`. Urutan middleware adalah parser JSON, logger, routes, notFound, lalu errorHandler empat parameter.

## 6. Presentasi, demo langsung, dan akses pihak lain

Buka `coffee-shop-api-presentation.html` langsung di browser atau gunakan URL Pages di atas. Tidak perlu Python, aplikasi klien API, atau extension untuk mengikuti demo. Video menggunakan path relatif dalam folder `demo/`; jangan memindahkan HTML hasil ekspor tanpa folder tersebut. Node.js/npm dan dependency Express tetap menjadi prasyarat menjalankan server.

Presentasi dan MP4 tidak menyediakan formulir CRUD. `index.html` adalah pintu masuk slide di Pages, sedangkan `index.js` adalah server Express. `npm start` tidak menyajikan HTML presentasi; `GET /` pada API membalas JSON.

Untuk demo langsung, biarkan `npm start` aktif pada terminal pertama. Pada terminal kedua, jalankan:

```bash
curl -i http://localhost:3000/menus
curl -i -X POST http://localhost:3000/menus \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo Dosen","category":"Coffee","price":28000,"stock":10}'
```

Request POST benar-benar menambah baris ke tabel `menus`. Buka kembali `/menus` untuk melihat perubahan. Gunakan ID dari respons untuk PUT dan DELETE. Ikuti [panduan demo manual dan penjelasan alurnya](docs/midterm-study-guide.md#6-demo-langsung-manual) untuk header, payload, status yang diharapkan, dan langkah terminal/browser tanpa klien API tambahan.

Pihak lain dapat clone repositori dan menjalankan API pada komputer mereka sendiri. Alamat `localhost` menunjuk ke komputer yang mengaksesnya, bukan otomatis ke laptop pembuat. Untuk satu API yang dapat dipakai bersama melalui internet, backend harus di-host pada server Node.js yang dapat dijangkau publik. Backend publik dan UI CRUD belum dibuat atau dideploy dalam proyek ini. Jangan memakai token statis demo sebagai keamanan produksi.

Frontend browser yang berbeda origin memerlukan konfigurasi origin/CORS yang sesuai pada backend; kode saat ini belum memasang konfigurasi tersebut. Curl atau fetch pada Console browser dari origin API dapat dipakai tanpa menambahkan frontend. Jangan menganggap membuka HTML di Pages akan menyalakan server Express.

## 7. Commit dan push yang aman

Repo menggunakan branch `main` dan origin `https://github.com/abel-TI23/midterm-expressjs-rest-api.git`. Gunakan identitas GitHub kampus `abel-TI23`; jangan menyimpan credential/token di URL remote, README, atau berkas `.env` yang dilacak Git.

Jalankan pemeriksaan berikut dari root proyek sebelum commit:

```bash
git status --short --branch
git remote -v
git fetch origin
npm ci
npm run check
git diff --check
```

Stage hanya berkas yang sengaja diubah, lalu periksa `git diff --cached --stat`, `git diff --cached`, dan `git diff --cached --check` sebelum `git commit`. Jangan ikutkan `node_modules/`, `.env`, `.git/`, `.delivery/`, raw WebM, atau cache browser/Python.

```bash
git commit -m "docs: clarify midterm documentation"
git push origin main
git fetch origin
git status --short --branch
git rev-parse HEAD
git rev-parse origin/main
```

Gunakan pesan commit sesuai perubahan nyata. Jika tidak ada staged change, tidak perlu membuat commit kosong. Jika push ditolak karena remote lebih baru, fetch dan tinjau perubahan terlebih dahulu; jangan menggunakan force push, menghapus `.git`, membuat ulang histori, atau menjalankan `reset --hard` sebagai perbaikan otomatis.

Keberhasilan push diverifikasi dengan HEAD lokal sama dengan `origin/main` setelah fetch. Keberhasilan Pages diperiksa terpisah melalui build dan halaman live, bukan disimpulkan dari hasil push saja.
