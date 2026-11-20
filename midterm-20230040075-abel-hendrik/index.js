// index.js
// Entry point untuk tugas Midterm ExpressJS
// Struktur: middleware -> routes -> 404 -> error handler

const express = require('express');
const { logger, requireAuth, notFound, errorHandler } = require('./middleware');
const booksRouter = require('./routes/books');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware built-in untuk parse JSON body
app.use(express.json());

// Custom logger middleware: print method dan URL setiap request
app.use(logger);

// Mount routes
app.use('/books', booksRouter);

// GET / - Welcome message dengan nama dan tema
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Selamat datang di Midterm REST API ExpressJS',
        author: 'Abel Hendrik M.P',
        nim: '20230040075',
        theme: 'Buku / Library',
        course: 'Pemrograman Berbasis Platform (TI25I)'
    });
});

// GET /files/*path - Named wildcard (Express 5)
// Menampilkan wildcard path sebagai array
app.get('/files/*path', (req, res) => {
    const pathParts = req.params.path.split('/').filter(p => p.length > 0);
    res.json({
        success: true,
        path: req.params.path,
        parts: pathParts
    });
});

// 404 handler untuk URL yang tidak dikenal
app.use(notFound);

// 4-parameter error handler - HARUS diletakkan terakhir
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Theme: Buku / Library`);
    console.log(`Author: Abel Hendrik M.P (NIM: 20230040075)`);
});

module.exports = app;
