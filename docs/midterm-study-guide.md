# Panduan Midterm Coffee Shop Menu REST API

Nama: Abel Hendrik M. P<br>
NIM: 20230040075<br>
Kelas: TI25I<br>
Program studi: S1 Teknik Informatika, Universitas Nusa Putra<br>
Mata kuliah: Pemrograman Berbasis Platform<br>
Dosen: NUGRAHA, M.Kom

## 1. Tujuan dan berkas utama

Proyek menggunakan Node.js dan Express 5 untuk mengelola menu coffee shop tanpa database. Implementasi utama terdiri dari tiga berkas. Pengujian dan artefak presentasi diletakkan di folder terpisah agar fungsi berkas mudah dinilai.

| Berkas | Tanggung jawab |
| --- | --- |
| `index.js` | Membuat aplikasi, memasang parser/logger/routes/handler, dan menjalankan server |
| `middleware.js` | Logger, requireAuth untuk DELETE, notFound, serta errorHandler |
| `routes/menus.js` | Lima seed menu, validasi ID/payload, CRUD, kategori opsional, dan search |
| `tests/api.test.js` | Pengujian HTTP nyata memakai node:test |
| `coffee-shop-api-presentation.html` | Presentasi tujuh slide |
| `demo/` | Walkthrough fetch, recorder, MP4, dan laporan rekaman |

Path kode di panduan ini dihitung dari root repositori, bukan dari folder `docs/`.

## 2. Menjalankan dan memeriksa

```bash
npm ci
npm run check
npm start
```

Gunakan Node.js 22 sesuai `.nvmrc`. `npm ci` mengikuti lockfile. `npm run check` memeriksa sintaks implementasi dan menjalankan suite HTTP pada server uji tersendiri dengan port bebas. `npm start` menyalakan server biasa pada port 3000, kecuali `PORT` diubah.

## 3. Model data dan validasi

Lima seed adalah Espresso Single, Americano Classic, Caffe Latte Creamy, Matcha Green Tea, dan Croissant Butter. Setiap objek memiliki `id`, `name`, `category`, `price`, dan `stock`.

- `id` dibuat server dari ID terbesar ditambah satu, atau satu jika array kosong.
- Parameter ID harus string bilangan bulat positif yang dapat direpresentasikan sebagai safe integer. `3abc`, nol, pecahan, dan nilai di luar batas ditolak sebagai 400.
- Body POST/PUT harus objek JSON, bukan array atau nilai kosong.
- `name` dan `category` harus string tidak kosong setelah trim.
- `price` harus number finite lebih besar dari nol; string angka ditolak.
- `stock` harus safe integer tidak negatif; stok nol sah.
- PUT membutuhkan seluruh empat field yang dapat diubah. Ini penggantian penuh, bukan update parsial.
- Penyimpanan hanya di RAM. Restart proses mengembalikan lima seed dan menghapus perubahan selama proses sebelumnya.

## 4. Pipeline di index.js

Urutan pemasangan adalah:

```text
express.json()
    -> logger
    -> GET /, GET /files/*path, router /menus
    -> notFound
    -> errorHandler(err, req, res, next)
```

Parser harus membaca JSON sebelum handler menggunakan `req.body`. Logger mencatat method dan URL. Jika URL tidak cocok dengan route apa pun, notFound mengembalikan 404. Error handler empat parameter ditempatkan terakhir agar menerima error dari parser maupun route.

Karena parser dipasang sebelum logger, request yang gagal saat parsing JSON dapat langsung masuk error handler sebelum logger dijalankan. Jangan mengklaim logger selalu mencatat request yang gagal sebelum melewatinya.

## 5. Router dan fitur Express 5

### Pengelompokan route

`router.route('/')` mengelompokkan GET dan POST pada resource. `router.route('/:id')` mengelompokkan GET detail, PUT, dan DELETE. Router dipasang oleh `app.use('/menus', menuRoutes)`.

### Urutan route spesifik

`/search` dan `/category{/:name}` didaftarkan sebelum `/:id`. Jika `/:id` berada lebih dulu, kata `search` dapat dianggap nilai ID dan ditolak validasi.

### Parameter opsional

Sintaks `'/category{/:name}'` membuat `/menus/category` dan `/menus/category/Coffee` dapat ditangani oleh route yang sama. Tanpa parameter, seluruh data dikembalikan. Filter kategori membandingkan teks secara case-insensitive.

### Wildcard bernama

`GET /files/images/coffee/latte.jpg` cocok dengan `'/files/*path'`. Respons berisi `rawSegments` berupa array `['images', 'coffee', 'latte.jpg']` dan `joinedPath`. Endpoint ini tidak membaca berkas fisik.

### Error async

Handler detail dan pembaruan menggunakan async. Saat item tidak ditemukan, helper melempar Error dengan status 404. Express 5 meneruskan rejected promise/throw dari handler async ke error handler. Ini tidak berarti semua exception di luar rantai request otomatis aman.

## 6. Demonstrasi request

| Tahap | Request | Yang diperiksa |
| --- | --- | --- |
| Identitas | GET / | NIM dan profil pengembang |
| Daftar | GET /menus | Lima data awal |
| Detail | GET /menus/3 | Caffe Latte Creamy |
| Kategori opsional | GET /menus/category | Semua menu |
| Filter | GET /menus/category/Coffee | Tiga menu Coffee |
| Search | GET /menus/search?name=latte | Menu dengan nama yang cocok |
| Tambah | POST /menus | 201, ID otomatis |
| Perbarui | PUT /menus/:id | 200, ID tetap |
| Validasi | POST dengan nama kosong | 400 dan success false |
| Otorisasi | DELETE tanpa header auth | 401, data belum dihapus |
| Hapus | DELETE dengan auth demo valid | 200, item dihapus |
| Tidak ada | GET ID yang telah dihapus | 404 |
| Wildcard | GET /files/images/coffee/latte.jpg | Array segmen JSON |
| Global 404 | GET /unknown | 404 |
| Penutup | GET /menus | Lima seed tetap utuh |

Body POST/PUT menggunakan Content-Type application/json, misalnya:

```json
{
  "name": "Vanilla Latte",
  "category": "Coffee",
  "price": 28000,
  "stock": 10
}
```

Untuk DELETE, gunakan header `x-auth-token` sesuai konfigurasi demonstrasi di `middleware.js`. Nilai sengaja tidak dicetak dalam panduan. Pengujian membaca nilai dari sumber saat runtime. Token statis ini bukan JWT/session dan tidak layak untuk produksi.

## 7. Presentasi dan bukti pengujian

Presentasi: `coffee-shop-api-presentation.html`. Rekaman: `demo/coffee-shop-api-demo.mp4`. Laporan rekaman: `demo/api-test-results.json`.

Video memuat interaksi Chrome dan request nyata ke server Express lokal. Recorder memeriksa status dan respons, menyamarkan token, lalu menghasilkan H.264 1280x720 tanpa narasi. Rekaman bukan screenshot Postman/Thunder Client dan bukan pengganti bukti lain jika dosen meminta format tertentu.

Pages hanya menayangkan HTML dan video. Menayangkan presentasi online tidak berarti API Node telah dideploy.

## 8. Pertanyaan singkat untuk Q&A

**Mengapa errorHandler memakai empat parameter?**<br>
Express mengenali signature `(err, req, res, next)` sebagai middleware penanganan error.

**Mengapa notFound harus setelah routes?**<br>
Jika dipasang sebelumnya dan langsung mengirim respons, request tidak mencapai route aplikasi.

**Mengapa PUT parsial ditolak?**<br>
Kontrak implementasi adalah penggantian penuh terhadap name, category, price, dan stock.

**Mengapa data kembali seperti semula setelah restart?**<br>
Array diinisialisasi ulang di memori proses. Tidak ada database atau persistensi ke disk.

**Apa perbedaan response 400, 401, dan 404?**<br>
400 untuk input tidak valid; 401 untuk auth DELETE tidak valid; 404 untuk route atau item yang tidak ditemukan.

**Apakah logger menjamin semua request tercatat?**<br>
Tidak untuk error yang terjadi sebelum logger, misalnya JSON gagal diparse oleh parser yang dipasang lebih dahulu.

**Apakah GitHub Pages menjalankan Express?**<br>
Tidak. Slide dan rekaman bersifat statis; API dijalankan melalui Node.js secara terpisah.

## 9. Pemeriksaan penyerahan

1. Buka root repo dan pastikan README tampil, bukan folder duplikat bersarang.
2. Jalankan npm ci dan npm run check.
3. Buka presentasi dan putar video slide 6.
4. Periksa laporan rekaman nyata, bukan hanya klaim berhasil.
5. Jangan commit node_modules, .env, cache, .delivery, atau raw WebM.
6. Gunakan commit deskriptif, push biasa tanpa force, dan cocokkan HEAD dengan origin/main setelah fetch.
7. Periksa hasil build Pages dan URL live terpisah dari keberhasilan push.
