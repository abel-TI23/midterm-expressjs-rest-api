// routes/books.js
// Resource routes untuk tugas Midterm ExpressJS
// Ganti tema/resource sesuai kebutuhan dosen (contoh: books, menus, students, movies, tasks, products, events)

// Data array - simpan di sini (tidak pakai database)
// Setiap item: id (otomatis) + minimal 4 field lainnya (minimal 1 angka dan 1 string)
let books = [
    { id: 1, title: 'Laskar Pelangi', author: 'Andrea Hirata', year: 2005, available: true },
    { id: 2, title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', year: 1980, available: true },
    { id: 3, title: 'Filosofi Teras', author: 'Henry Manampiring', year: 2018, available: false },
    { id: 4, title: 'Atomic Habits', author: 'James Clear', year: 2018, available: true },
    { id: 5, title: 'Clean Code', author: 'Robert C. Martin', year: 2008, available: true }
];

const express = require('express');
const router = express.Router();

// Helper: generate id otomatis (tidak ditulis oleh user)
function generateId() {
    if (books.length === 0) return 1;
    const maxId = Math.max(...books.map(b => b.id));
    return maxId + 1;
}

// GET /books - List semua item
router.get('/', (req, res) => {
    res.json({
        success: true,
        data: books,
        count: books.length
    });
});

// GET /books/:id - Get satu item
router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const book = books.find(b => b.id === id);
    if (!book) {
        const err = new Error(`Book with id ${id} not found`);
        err.statusCode = 404;
        err.code = 'NOT_FOUND';
        throw err;
    }
    res.json({
        success: true,
        data: book
    });
});

// POST /books - Add item baru
router.post('/', (req, res) => {
    const { title, author, year, available } = req.body;

    // Validasi field wajib
    if (!title || !author || year === undefined) {
        const err = new Error('Missing required fields: title, author, and year are required');
        err.statusCode = 400;
        err.code = 'VALIDATION_ERROR';
        throw err;
    }

    const newBook = {
        id: generateId(),
        title: String(title),
        author: String(author),
        year: Number(year),
        available: available !== undefined ? Boolean(available) : true
    };

    books.push(newBook);
    res.status(201).json({
        success: true,
        message: 'Book created successfully',
        data: newBook
    });
});

// router.route() untuk group method di path yang sama (/books/:id)
router.route('/:id')
    // PUT /books/:id - Update item
    .put((req, res) => {
        const id = parseInt(req.params.id);
        const bookIndex = books.findIndex(b => b.id === id);
        if (bookIndex === -1) {
            const err = new Error(`Book with id ${id} not found`);
            err.statusCode = 404;
            err.code = 'NOT_FOUND';
            throw err;
        }

        const { title, author, year, available } = req.body;

        // Validasi minimal: setidaknya ada field yang diupdate
        if (title === undefined && author === undefined && year === undefined) {
            const err = new Error('At least one field must be provided for update');
            err.statusCode = 400;
            err.code = 'VALIDATION_ERROR';
            throw err;
        }

        if (title !== undefined) books[bookIndex].title = String(title);
        if (author !== undefined) books[bookIndex].author = String(author);
        if (year !== undefined) books[bookIndex].year = Number(year);
        if (available !== undefined) books[bookIndex].available = Boolean(available);

        res.json({
            success: true,
            message: 'Book updated successfully',
            data: books[bookIndex]
        });
    })
    // DELETE /books/:id - Delete item (butuh requireAuth)
    .delete((req, res) => {
        const id = parseInt(req.params.id);
        const bookIndex = books.findIndex(b => b.id === id);
        if (bookIndex === -1) {
            const err = new Error(`Book with id ${id} not found`);
            err.statusCode = 404;
            err.code = 'NOT_FOUND';
            throw err;
        }

        const deleted = books.splice(bookIndex, 1)[0];
        res.json({
            success: true,
            message: 'Book deleted successfully',
            data: deleted
        });
    });

// GET /books/category{/:name} - Optional part (Express 5)
// Jika name diberikan, filter; jika tidak, tampilkan semua
router.get('/category{/:name}', (req, res) => {
    const name = req.params.name;
    if (!name) {
        res.json({
            success: true,
            data: books,
            count: books.length,
            message: 'No category specified, showing all items'
        });
        return;
    }
    const filtered = books.filter(b => 
        b.author.toLowerCase().includes(name.toLowerCase()) ||
        b.title.toLowerCase().includes(name.toLowerCase())
    );
    res.json({
        success: true,
        data: filtered,
        count: filtered.length,
        category: name
    });
});

module.exports = router;
