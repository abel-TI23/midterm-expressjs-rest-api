# Panduan Midterm Coffee Shop Menu REST API

Nama: Abel Hendrik M. P<br>
NIM: 20230040075<br>
Kelas: TI25I<br>
Program studi: S1 Teknik Informatika, Universitas Nusa Putra<br>
Mata kuliah: Pemrograman Berbasis Platform<br>
Dosen: NUGRAHA, M.Kom

## 1. Tujuan dan berkas utama

Proyek menggunakan Node.js dan Express 5 untuk mengelola menu coffee shop dengan SQLite. Modul database.js membuat tabel menus dan menjalankan kueri SQL. Pengujian dan artefak presentasi diletakkan di folder terpisah agar fungsi berkas mudah dinilai.

| Berkas | Tanggung jawab |
| --- | --- |
| `index.js` | Membuat aplikasi, memasang parser/logger/routes/handler, dan menjalankan server |
| `middleware.js` | Logger, requireAuth untuk DELETE, notFound, serta errorHandler |
| `routes/menus.js` | Validasi ID/payload, CRUD, kategori opsional, dan search |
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

Gunakan Node.js 22 (minimal 22.13.0) sesuai `.nvmrc`. `npm ci` mengikuti lockfile. `npm run check` memeriksa sintaks implementasi dan menjalankan suite HTTP pada server uji tersendiri dengan port bebas. `npm start` menyalakan server biasa pada port 3000, kecuali `PORT` diubah.

## 3. Model data dan validasi

Lima seed adalah Espresso Single, Americano Classic, Caffe Latte Creamy, Matcha Green Tea, dan Croissant Butter. Setiap objek memiliki `id`, `name`, `category`, `price`, dan `stock`.

- `id` dibuat SQLite melalui INTEGER PRIMARY KEY.
- Parameter ID harus string bilangan bulat positif yang dapat direpresentasikan sebagai safe integer. `3abc`, nol, pecahan, dan nilai di luar batas ditolak sebagai 400.
- Body POST/PUT harus objek JSON, bukan array atau nilai kosong.
- `name` dan `category` harus string tidak kosong setelah trim.
- `price` harus number finite lebih besar dari nol; string angka ditolak.
- `stock` harus safe integer tidak negatif; stok nol sah.
- PUT membutuhkan seluruh empat field yang dapat diubah. Ini penggantian penuh, bukan update parsial.
- File data/coffee-shop.sqlite menyimpan perubahan setelah restart. Lima menu awal hanya dimasukkan saat tabel dibuat.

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

Proyek ini adalah backend REST API, bukan aplikasi kasir dengan antarmuka visual. API menerima request HTTP dan membalas JSON. Terminal atau browser berperan sebagai klien yang dioperasikan manual. Request dan hasilnya dapat diubah saat demo; tidak perlu menyalakan recorder.

```text
Terminal curl / browser DevTools fetch
    -> request HTTP ke localhost:3000
    -> parser JSON -> logger -> router dan validasi
    -> baca/ubah tabel menus di SQLite
    -> respons JSON + status HTTP
```

`index.js` adalah program server. `index.html` adalah halaman masuk presentasi. Menjalankan `npm start` tidak menyajikan slide: `GET /` pada port API membalas JSON, sedangkan `GET /index.html` tidak mempunyai route dan membalas 404.

### Persiapan sebelum presentasi

1. Buka folder proyek di VS Code, bukan folder induknya.
2. Pastikan `node --version` dan `npm --version` tersedia. Jalankan `npm ci` sebelum kelas agar dependency sudah terpasang; instalasi pertama memerlukan akses registry npm.
3. Pada terminal pertama jalankan `npm start` dan biarkan tetap menyala.
4. Buka terminal kedua untuk curl, atau buka browser biasa beserta Console di DevTools. Tidak perlu memasang klien API atau extension.
5. Buka `index.js`, `routes/menus.js`, dan `middleware.js` sebagai tab kode yang siap ditunjukkan.

```bash
npm ci
npm start
```

Gunakan `http://localhost:3000` sebagai base URL. Jangan menambahkan `/midterm-expressjs-rest-api` di URL lokal. Jika port 3000 terpakai, hentikan proses milik sendiri yang diketahui atau pilih port lain melalui `PORT`; samakan semua URL request. Jangan mematikan proses yang tidak dikenal.

### Demo utama: terminal dengan curl

Tidak perlu aplikasi pengujian terpisah, extension browser, atau framework pengujian tambahan. Node.js/npm dan dependency Express tetap diperlukan untuk menjalankan aplikasi, bukan sebagai alat pengujian tambahan. Curl sudah tersedia di lingkungan proyek yang diperiksa. Jika komputer lain tidak menyediakan curl, gunakan browser DevTools pada bagian berikut tanpa memasang curl.

Kirim perintah satu per satu, bukan menjalankan video atau recorder. Baca status HTTP yang muncul sebelum melanjutkan. POST menghasilkan ID yang dibuat server; gunakan ID dari respons tersebut pada PUT, GET detail, dan DELETE. PUT tetap membutuhkan name, category, price, dan stock. DELETE pertama sengaja tanpa token agar menunjukkan 401, lalu ulangi dengan header demo untuk mendapatkan 200.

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

Opsi `-i` menampilkan status HTTP dan header respons. Mengetik URL pada address bar browser cocok untuk GET. Untuk POST/PUT/DELETE gunakan terminal di atas atau fetch di Console browser pada bagian berikut. Menggunakan API tidak mensyaratkan formulir HTML.

### Alternatif browser biasa: GET melalui address bar

Setelah server aktif, buka URL berikut pada browser:

```text
http://localhost:3000/menus
http://localhost:3000/menus/3
http://localhost:3000/menus/category/Coffee
http://localhost:3000/menus/search?name=latte
```

Browser menampilkan JSON langsung dari server. Ini bukan halaman presentasi GitHub Pages.

### CRUD lengkap melalui Console browser

1. Buka `http://localhost:3000/menus` lebih dulu.
2. Buka Developer Tools, misalnya F12, lalu pilih Console. Jangan menjalankan contoh ini dari tab GitHub Pages atau halaman lain: path relatif harus menuju origin API lokal.
3. Ketik fungsi kecil berikut satu kali. Fungsi hanya mengirim request dan mencetak status serta JSON, bukan membuat respons palsu.

```js
var kirim = async (method, path, data, token) => {
  var opsi = { method, headers: {} };
  if (data !== undefined) {
    opsi.headers['Content-Type'] = 'application/json';
    opsi.body = JSON.stringify(data);
  }
  if (token) opsi.headers['x-auth-token'] = token;
  var respons = await fetch(path, opsi);
  var hasil = await respons.json();
  console.log(respons.status, hasil);
  return hasil;
};
```

Jalankan contoh berikut satu per satu. Baris yang menyimpan respons POST memakai ID aktual dari server.

```js
await kirim('GET', '/menus');
var dibuat = await kirim('POST', '/menus', {
  name: 'Demo Browser', category: 'Coffee', price: 28000, stock: 10
});
await kirim('PUT', '/menus/' + dibuat.data.id, {
  name: 'Demo Browser', category: 'Coffee', price: 28000, stock: 5
});
await kirim('GET', '/menus/' + dibuat.data.id);
```

Console mencetak status 200, 201, 200, dan 200. Perubahan stok dapat dilihat pada respons GET detail. Selanjutnya:

```js
// Tanpa token: 401 dan menu belum terhapus.
await kirim('DELETE', '/menus/' + dibuat.data.id);

// Isi prompt dengan nilai demo dari requireAuth di middleware.js.
await kirim('DELETE', '/menus/' + dibuat.data.id, undefined,
  prompt('Nilai demo x-auth-token dari middleware.js:'));

// Setelah DELETE berhasil: 404, kemudian daftar lima seed.
await kirim('GET', '/menus/' + dibuat.data.id);
await kirim('GET', '/menus');
```

Status yang diharapkan berturut-turut adalah 401, 200, 404, dan 200. Jika prompt dibatalkan atau nilainya salah, DELETE tetap 401 dan langkah GET berikutnya masih menemukan menu; perbaiki input sebelum melanjutkan. HTTP 400/401/404 yang memang sedang diuji dapat muncul berwarna merah di DevTools, bukan berarti server berhenti.

Tidak perlu mengubah pengaturan keamanan browser atau menonaktifkan CORS. Jika penempelan kode diblokir oleh perlindungan Console, jangan mematikan perlindungannya; gunakan terminal. Perintah dan fungsi di atas dapat diketik manual setelah dipahami.

### Pengujian otomatis bawaan Node.js

```bash
npm run check
```

Perintah ini memeriksa sintaks dan menjalankan pengujian HTTP memakai `node:test` serta fetch bawaan Node.js. Tidak ada framework tes, Python, extension, atau aplikasi API tambahan yang perlu dipasang. Tes otomatis terpisah dari demo manual; keduanya tidak membutuhkan recorder.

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

Video memuat Console DevTools Chrome asli dan request fetch nyata ke server Express lokal. Perekaman mengoperasikan langkah browser secara otomatis, memeriksa status dan respons, serta menyamarkan nilai token demo. Format MP4 menggunakan H.264 dengan audio narasi sintetis Bahasa Indonesia. Narasi bukan rekaman suara mahasiswa. Rekaman adalah bukti pengujian, bukan pengganti demo langsung atau bukti lain jika dosen meminta format tertentu.

Pages hanya menayangkan HTML dan video. Menayangkan presentasi online tidak berarti API Node telah dideploy. Alat perekaman, pembuat suara, dan dependency Python bukan bagian submission dan tidak diperlukan untuk demo manual. Laporan rekaman mencatat hasil saat video final dibuat. Hash sumber recorder merujuk pada alat lokal saat perekaman; kode API utama tetap dapat dicocokkan dengan hash dalam laporan.

### Bagaimana pihak lain memakai API?

- **Jalankan sendiri:** clone repo, `npm ci`, `npm start`, lalu request ke localhost pada komputer mereka. Data pada proses mereka terpisah dari data pada laptop pembuat.
- **Akses server yang sama:** proses Express harus berjalan pada host yang dapat dijangkau klien. Untuk akses internet diperlukan hosting backend Node.js dan URL publik; backend tersebut belum dideploy di proyek ini.
- **UI browser CRUD:** belum ada antarmuka tersebut dalam submission. Jika nanti dibuat, tombol/formulir harus memanggil endpoint backend menggunakan request HTTP. Frontend lintas origin juga memerlukan konfigurasi origin/CORS yang sesuai. Kode sekarang tidak menambahkan konfigurasi CORS.

`localhost` menunjuk ke komputer yang menggunakannya. Jika dosen membuka `localhost:3000` pada laptop dosen, alamat itu tidak otomatis menuju laptop mahasiswa. Pages bukan proxy ke server laptop.

Jangan mengekspos API demo ke publik tanpa peninjauan keamanan. Saat ini POST/PUT tidak memakai auth, DELETE hanya memakai token statis contoh, dan data belum persisten.

### Kalimat pembuka untuk dosen

"Proyek saya adalah REST API pengelolaan menu coffee shop menggunakan Express 5. Saya mengirim request manual melalui terminal atau browser, tanpa aplikasi pengujian tambahan. Request diproses middleware dan router, data disimpan dalam tabel SQLite, kemudian server mengirim JSON beserta status HTTP. Slide dan video hanya pendukung dokumentasi."

Untuk membuktikan persistensi, lakukan POST dan catat ID. Hentikan server dengan Ctrl+C, jalankan npm start lagi, lalu buka /menus/ID dengan ID tadi. Untuk demo terpisah, gunakan DATABASE_PATH=data/demo.sqlite npm start sejak awal. Setelah dependency tersedia, demo localhost tidak membutuhkan internet atau GitHub Pages.

## 8. Pertanyaan singkat untuk Q&A

**Mengapa errorHandler memakai empat parameter?**<br>
Express mengenali signature `(err, req, res, next)` sebagai middleware penanganan error.

**Mengapa notFound harus setelah routes?**<br>
Jika dipasang sebelumnya dan langsung mengirim respons, request tidak mencapai route aplikasi.

**Mengapa PUT parsial ditolak?**<br>
Kontrak implementasi adalah penggantian penuh terhadap name, category, price, dan stock.

**Mengapa data tetap ada setelah restart?**<br>
SQLite menulis perubahan ke disk. Saat dijalankan kembali, server membuka file yang sama.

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
