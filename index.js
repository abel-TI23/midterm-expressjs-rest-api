// index.js - Main Server Entry Point (Express 5 REST API)
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Import Custom Middleware
const { logger, notFound, errorHandler } = require('./middleware');

// Import Modular Routes
const menuRoutes = require('./routes/menus');

// -------------------------------------------------------------
// URUTAN EKSEKUSI PIPELINE (PENTING UNTUK SESI DEMO & Q&A):
// 1. Parser Middleware (express.json) -> Membaca payload body JSON
// 2. Logger Middleware -> Mencatat request masuk sebelum diproses
// 3. Application Routes -> Menangani endpoint yang valid
// 4. 404 Not Found Handler -> Menangkap route yang tidak cocok
// 5. Global Error Handler (4 params) -> Menangani error di paling akhir
// -------------------------------------------------------------

// 1 & 2: Global Middleware
app.use(express.json());
app.use(logger);

// ROUTE 1: GET / -> Pesan selamat datang, identitas mahasiswa, dan tema proyek
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Coffee Shop REST API',
    student: {
      name: 'Abel Hendrik M. P',
      nim: '20230040075',
      class: 'TI25I / Teknik Informatika'
    },
    theme: 'Coffee shop menu (/menus)',
    version: 'ExpressJS 5.x',
    documentation: {
      list_menus: 'GET /menus',
      get_menu_by_id: 'GET /menus/:id',
      create_menu: 'POST /menus',
      update_menu: 'PUT /menus/:id',
      delete_menu: 'DELETE /menus/:id (Butuh Header x-auth-token: admin123)',
      filter_category: 'GET /menus/category{/:name}',
      search_menu: 'GET /menus/search?name=latte (Bonus +3)',
      wildcard_files: 'GET /files/*path'
    }
  });
});

// ROUTE 8: Named Wildcard menggunakan sintaks Express 5 (*path)
// Express 5 secara otomatis mengurai *path menjadi array segmen string!
// Contoh: GET /files/images/coffee/latte.jpg -> path: ['images', 'coffee', 'latte.jpg']
app.get('/files/*path', (req, res) => {
  const pathSegments = Array.isArray(req.params.path) ? req.params.path : [req.params.path];
  res.json({
    success: true,
    message: 'Wildcard route path matching berhasil dieksekusi',
    rawSegments: pathSegments,
    joinedPath: pathSegments.join('/')
  });
});

// Mounting Resource Router Modular
app.use('/menus', menuRoutes);

// 4. 404 Handler untuk menangani URL yang tidak terdaftar
app.use(notFound);

// 5. Global Error Handler (4 Parameter) WAJIB diletakkan di paling bawah
app.use(errorHandler);

// Jalankan Web Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` Server Coffee Shop REST API aktif di Port: ${PORT}`);
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` Developer: Abel Hendrik M. P (20230040075)`);
  console.log(`====================================================`);
});
