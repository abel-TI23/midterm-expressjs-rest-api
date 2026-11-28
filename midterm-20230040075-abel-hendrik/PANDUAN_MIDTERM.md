# Panduan Ngoding & Penjelasan Midterm Project Express 5

**Lokasi Folder di VS Code Web:**<br>
`midterm-20230040075-abel-hendrik/`

---

## 1. Gambaran Besar (Kenapa Cuma 3 File?)
Sesuai aturan tugas Pak Nugraha, kita cuma butuh **3 file kode JavaScript** tanpa database:
1. **`middleware.js`** : Kumpulan fungsi "satpam" (pencatat log, pengecek token hapus, penangkap URL nyasar 404, dan penangkap error server).
2. **`routes/menus.js`** : Tempat nyimpan array data menu kopi + semua rute CRUD (`GET`, `POST`, `PUT`, `DELETE`, filter kategori, dan search).
3. **`index.js`** : Pusat perakitan server yang menggabungkan middleware dan rute sesuai urutan.

---

## 2. File Pertama: `middleware.js`

Ketik/baca file ini dulu karena paling pendek dan jadi fondasi:

```javascript
// 1. Logger Middleware: mencatat method & URL setiap ada request masuk
const logger = (req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] [${req.method}] ${req.originalUrl}`);
  next(); // Wajib dipanggil supaya request lanjut jalan ke rute berikutnya
};

// 2. Auth Middleware: memproteksi rute DELETE pakai header token
const requireAuth = (req, res, next) => {
  const token = req.headers['x-auth-token'];
  if (!token || token !== 'admin123') {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak: Header x-auth-token tidak valid (Gunakan: admin123)'
    });
  }
  next(); // Kalau token benar ('admin123'), izinkan masuk ke fungsi hapus
};

// 3. 404 Handler: jalan kalau URL yang diminta user gak ada di daftar rute
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
  });
};

// 4. Global Error Handler: WAJIB punya 4 parameter (err, req, res, next)
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: err.message || 'Terjadi kesalahan internal pada server'
  });
};

module.exports = { logger, requireAuth, notFound, errorHandler };
```

### Poin Penting Buat Lu Pahami:
* **`next()`**: Ibarat palang pintu tol. Kalau gak panggil `next()`, request user bakal nyangkut (loading muter terus).
* **Kenapa `errorHandler` wajib 4 parameter `(err, req, res, next)`?** Itu aturan baku Express. Kalau cuma 3 parameter, Express menganggapnya middleware biasa, bukan penangkap error.

---

## 3. File Kedua: `routes/menus.js`

Ini dapur utama pengolahan data array menu kopi kita:

```javascript
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware');

// Data in-memory: Minimal 5 item, punya id + 4 field (string & number)
let menus = [
  { id: 1, name: 'Espresso Single', category: 'Coffee', price: 15000, stock: 50 },
  { id: 2, name: 'Americano Classic', category: 'Coffee', price: 18000, stock: 45 },
  { id: 3, name: 'Caffe Latte Creamy', category: 'Coffee', price: 22000, stock: 30 },
  { id: 4, name: 'Matcha Green Tea', category: 'Non-Coffee', price: 24000, stock: 25 },
  { id: 5, name: 'Croissant Butter', category: 'Pastry', price: 20000, stock: 15 }
];

// [ATURAN PENTING]: Rute spesifik (/search & /category) WAJIB ditaruh di atas /:id
// supaya kata "search" atau "category" gak dikira sebagai angka ID.

// BONUS (+3 Poin): Search pakai query string -> GET /menus/search?name=latte
router.get('/search', (req, res) => {
  const { name } = req.query;
  if (!name) return res.status(400).json({ success: false, message: 'Query ?name= wajib diisi' });
  const filtered = menus.filter(m => m.name.toLowerCase().includes(name.toLowerCase()));
  res.json({ success: true, total: filtered.length, data: filtered });
});

// FITUR EXPRESS 5: Optional parameter {/:name}
// Bisa diakses lewat /menus/category (tampil semua) ATAU /menus/category/Coffee
router.get('/category{/:name}', (req, res) => {
  const categoryName = req.params.name;
  if (!categoryName) return res.json({ success: true, data: menus });
  const filtered = menus.filter(m => m.category.toLowerCase() === categoryName.toLowerCase());
  res.json({ success: true, category: categoryName, total: filtered.length, data: filtered });
});

// GROUPING RUTE '/' pakai router.route()
router.route('/')
  // GET /menus -> Ambil semua menu
  .get((req, res) => {
    res.json({ success: true, total: menus.length, data: menus });
  })
  // POST /menus -> Tambah menu baru
  .post((req, res) => {
    const { name, category, price, stock } = req.body;
    if (!name || !category || price === undefined || stock === undefined) {
      return res.status(400).json({ success: false, message: 'Semua field wajib diisi!' });
    }
    // Auto-ID: cari angka ID terbesar lalu + 1
    const newId = menus.length > 0 ? Math.max(...menus.map(m => m.id)) + 1 : 1;
    const newMenu = { id: newId, name, category, price: Number(price), stock: Number(stock) };
    menus.push(newMenu);
    res.status(201).json({ success: true, message: 'Menu ditambahkan', data: newMenu });
  });

// GROUPING RUTE '/:id' pakai router.route()
router.route('/:id')
  // GET /menus/:id -> Ambil 1 menu
  .get(async (req, res) => {
    const id = parseInt(req.params.id);
    const menu = menus.find(m => m.id === id);
    if (!menu) {
      const err = new Error(`Menu ID ${id} tidak ditemukan`);
      err.status = 404;
      throw err; // Di Express 5, throw di fungsi async otomatis ditangkap errorHandler!
    }
    res.json({ success: true, data: menu });
  })
  // PUT /menus/:id -> Update menu
  .put(async (req, res) => {
    const id = parseInt(req.params.id);
    const index = menus.findIndex(m => m.id === id);
    if (index === -1) {
      const err = new Error(`Menu ID ${id} tidak ditemukan`);
      err.status = 404;
      throw err;
    }
    const { name, category, price, stock } = req.body;
    if (!name || !category || price === undefined || stock === undefined) {
      return res.status(400).json({ success: false, message: 'Semua field wajib diisi!' });
    }
    menus[index] = { id, name, category, price: Number(price), stock: Number(stock) };
    res.json({ success: true, message: 'Menu diperbarui', data: menus[index] });
  })
  // DELETE /menus/:id -> Hapus menu (dijaga middleware requireAuth)
  .delete(requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    const index = menus.findIndex(m => m.id === id);
    if (index === -1) {
      const err = new Error(`Menu ID ${id} tidak ditemukan`);
      err.status = 404;
      throw err;
    }
    const deleted = menus.splice(index, 1)[0];
    res.json({ success: true, message: 'Menu dihapus', data: deleted });
  });

module.exports = router;
```

---

## 4. File Ketiga: `index.js`

File utama buat nyalain server. **Urutan baris `app.use` di bawah ini adalah pertanyaan wajib saat demo kelas!**

```javascript
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const { logger, notFound, errorHandler } = require('./middleware');
const menuRoutes = require('./routes/menus');

// URUTAN 1: Parser JSON & Logger (wajib paling atas)
app.use(express.json());
app.use(logger);

// URUTAN 2: Rute Utama & Wildcard
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Coffee Shop REST API',
    student: { name: 'Abel Hendrik M. P', nim: '20230040075' },
    theme: 'Coffee shop menu (/menus)'
  });
});

// FITUR EXPRESS 5: Wildcard (*path) -> otomatis memecah path jadi array
// Contoh: GET /files/img/kopi/latte.png -> rawSegments: ["img", "kopi", "latte.png"]
app.get('/files/*path', (req, res) => {
  const segments = Array.isArray(req.params.path) ? req.params.path : [req.params.path];
  res.json({
    success: true,
    rawSegments: segments,
    joinedPath: segments.join('/')
  });
});

// Pasang router modular menus di prefix '/menus'
app.use('/menus', menuRoutes);

// URUTAN 3: 404 Handler (ditaruh setelah semua rute)
app.use(notFound);

// URUTAN 4: Global Error Handler (wajib paling bawah!)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
```

---

## 5. Contekan Tanya-Jawab Dosen (Saat Demo)

1. **"Kenapa urutan di `index.js` harus `middleware -> routes -> 404 -> errorHandler`?"**
   * Karena Express membaca kode dari atas ke bawah.
   * `express.json()` & `logger` harus di atas supaya body JSON dibaca dulu dan dicatat sebelum masuk ke rute.
   * Kalau `notFound` (404) ditaruh di atas rute, semua request bakal dianggap 404. Makanya harus ditaruh **setelah** semua rute selesai dicek.
   * `errorHandler` ditaruh paling bawah supaya kalau ada rute yang melempar error (`throw err`), error-nya jatuh ke bawah dan ditangkap oleh `errorHandler`.

2. **"Apa bedanya Express 4 dan Express 5 di kodingan kamu?"**
   * Di Express 5, fungsi `async` yang melempar `throw err` langsung ditangkap otomatis oleh `errorHandler` tanpa perlu `try-catch` atau `next(err)`.
   * Penulisan parameter opsional di Express 5 wajib pakai kurung kurawal: `/category{/:name}`.
   * Penulisan wildcard wajib punya nama (`/*path`) dan hasilnya otomatis berupa Array.
