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
| `demo/` | MP4, poster, dan laporan rekaman pendukung |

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

## 6. Demo langsung manual

### Apa yang sedang didemokan?

Proyek ini adalah backend REST API, bukan aplikasi kasir dengan antarmuka visual. API menerima request HTTP dan membalas JSON. Postman atau curl berperan sebagai klien yang dioperasikan manual. Request dan hasilnya dapat diubah saat demo; tidak perlu menyalakan recorder.

```text
Postman / curl / browser untuk GET
    -> request HTTP ke localhost:3000
    -> parser JSON -> logger -> router dan validasi
    -> baca/ubah array menus di memori
    -> respons JSON + status HTTP
```

`index.js` adalah program server. `index.html` adalah halaman masuk presentasi. Menjalankan `npm start` tidak menyajikan slide: `GET /` pada port API membalas JSON, sedangkan `GET /index.html` tidak mempunyai route dan membalas 404.

### Persiapan sebelum presentasi

1. Buka folder proyek di VS Code, bukan folder induknya.
2. Pastikan `node --version` dan `npm --version` tersedia. Jalankan `npm ci` sebelum kelas agar dependency sudah terpasang; instalasi pertama memerlukan akses registry npm.
3. Pada terminal pertama jalankan `npm start` dan biarkan tetap menyala.
4. Buka terminal kedua untuk curl, atau gunakan aplikasi Postman desktop/klien lokal yang dapat menjangkau localhost.
5. Buka `index.js`, `routes/menus.js`, dan `middleware.js` sebagai tab kode yang siap ditunjukkan.

```bash
npm ci
npm start
```

Gunakan `http://localhost:3000` sebagai base URL. Jangan menambahkan `/midterm-expressjs-rest-api` di URL lokal. Jika port 3000 terpakai, hentikan proses milik sendiri yang diketahui atau pilih port lain melalui `PORT`; samakan semua URL request. Jangan mematikan proses yang tidak dikenal.

### Langkah Postman yang dapat dijalankan satu per satu

1. **GET daftar.** Pilih GET, masukkan `http://localhost:3000/menus`, klik Send. Status 200 dan lima menu muncul pada proses server yang baru dimulai.
2. **POST tambah.** Pilih POST ke URL yang sama. Pada Body pilih raw lalu JSON. Gunakan body lengkap berikut. Klik Send dan tunjukkan status 201 serta `data.id` yang dibuat server.

```json
{
  "name": "Demo Dosen",
  "category": "Coffee",
  "price": 28000,
  "stock": 10
}
```

3. **GET bukti perubahan.** Kirim GET `/menus` lagi. Jumlah menjadi enam jika sebelumnya lima. Catat ID dari respons POST; jangan menganggap ID selalu enam jika sudah ada request lain.
4. **PUT ubah.** Pilih PUT ke `/menus/ID_BARU`, ganti `ID_BARU` dengan ID angka yang dicatat. Gunakan empat field JSON yang sama, ubah `stock` menjadi 5. Status 200. PUT parsial ditolak karena kontrak route meminta seluruh field.
5. **GET detail.** Kirim GET `/menus/ID_BARU` untuk menunjukkan stok benar-benar berubah di server.
6. **DELETE tanpa auth.** Kirim DELETE `/menus/ID_BARU` tanpa header token. Status 401; menu belum terhapus.
7. **DELETE dengan auth.** Di tab Headers tambahkan key `x-auth-token`. Ambil nilai demo persis dari pembanding dalam `requireAuth` pada `middleware.js`, lalu klik Send lagi. Status 200. Nilai ini hanya contoh auth tugas, bukan kredensial produksi dan bukan JWT.
8. **GET setelah hapus.** Kirim GET detail yang sama. Status 404; kirim GET `/menus` untuk melihat daftar kembali ke lima menu awal.
9. **Validasi.** Kirim POST dengan body `{}`. Status 400 dan pesan menjelaskan field yang belum valid. Tunjukkan juga `/menus/category/Coffee`, `/menus/search?name=latte`, dan endpoint wildcard jika diminta.

Setiap klik Send benar-benar mengirim request ke proses Express yang sedang aktif. Terminal pertama menampilkan logger method dan URL untuk request yang mencapai logger. Video tidak dipakai untuk menghasilkan respons.

### Alternatif curl tanpa aplikasi tambahan

Jalankan pada terminal kedua (Bash/Linux). Terminal pertama tetap menjalankan server.

```bash
curl -i http://localhost:3000/menus

curl -i -X POST http://localhost:3000/menus \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo Dosen","category":"Coffee","price":28000,"stock":10}'

# Isi dengan data.id dari respons POST, bukan angka tebakan.
MENU_ID=6

curl -i -X PUT "http://localhost:3000/menus/$MENU_ID" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo Dosen","category":"Coffee","price":28000,"stock":5}'

curl -i "http://localhost:3000/menus/$MENU_ID"

# Sengaja tanpa token: seharusnya 401.
curl -i -X DELETE "http://localhost:3000/menus/$MENU_ID"

# Masukkan nilai demo dari middleware.js; input tidak tampil.
read -r -s -p 'Nilai x-auth-token demo: ' DEMO_TOKEN
printf '\n'
curl -i -X DELETE "http://localhost:3000/menus/$MENU_ID" \
  -H "x-auth-token: $DEMO_TOKEN"
unset DEMO_TOKEN

# Sesudah berhasil dihapus: 404 lalu daftar lima seed.
curl -i "http://localhost:3000/menus/$MENU_ID"
curl -i http://localhost:3000/menus
```

Opsi `-i` menampilkan status HTTP dan header respons. Di browser biasa, mengetik URL pada address bar cocok untuk GET; untuk memilih POST/PUT/DELETE dan body gunakan klien HTTP di atas. Menggunakan API tidak mensyaratkan adanya formulir HTML.

### Urutan pemeriksaan tambahan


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

Pages hanya menayangkan HTML dan video. Menayangkan presentasi online tidak berarti API Node telah dideploy. Alat perekaman dan dependency Python bukan bagian submission dan tidak diperlukan untuk demo manual. Laporan rekaman lama dipertahankan sebagai bukti historis; hash sumber recorder merujuk pada alat lokal saat rekaman dibuat.

### Bagaimana pihak lain memakai API?

- **Jalankan sendiri:** clone repo, `npm ci`, `npm start`, lalu request ke localhost pada komputer mereka. Data pada proses mereka terpisah dari data pada laptop pembuat.
- **Akses server yang sama:** proses Express harus berjalan pada host yang dapat dijangkau klien. Untuk akses internet diperlukan hosting backend Node.js dan URL publik; backend tersebut belum dideploy di proyek ini.
- **UI browser CRUD:** belum ada antarmuka tersebut dalam submission. Jika nanti dibuat, tombol/formulir harus memanggil endpoint backend menggunakan request HTTP. Frontend lintas origin juga memerlukan konfigurasi origin/CORS yang sesuai. Kode sekarang tidak menambahkan konfigurasi CORS.

`localhost` menunjuk ke komputer yang menggunakannya. Jika dosen membuka `localhost:3000` pada laptop dosen, alamat itu tidak otomatis menuju laptop mahasiswa. Pages bukan proxy ke server laptop.

Jangan mengekspos API demo ke publik tanpa peninjauan keamanan. Saat ini POST/PUT tidak memakai auth, DELETE hanya memakai token statis contoh, dan data belum persisten.

### Kalimat pembuka untuk dosen

"Proyek saya adalah REST API pengelolaan menu coffee shop menggunakan Express 5. Saya memakai Postman sebagai klien untuk mengirim request secara manual. Request diproses middleware dan router, data disimpan sementara di array, kemudian server mengirim JSON beserta status HTTP. Slide dan video hanya pendukung dokumentasi."

Jika ingin mengulang dari awal, hentikan proses milik sendiri dengan Ctrl+C pada terminal server, lalu `npm start` lagi. Semua perubahan in-memory hilang dan lima seed dimuat kembali. Setelah dependency tersedia, demo localhost tidak membutuhkan internet atau GitHub Pages.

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
