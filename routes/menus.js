// routes/menus.js - Modular Router untuk Resource Coffee Shop Menu
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware');

const db = require('../database');

// Helper validasi ID: hanya menerima bilangan bulat positif yang aman (safe integer)
const parseMenuId = (rawId) => {
  if (typeof rawId !== 'string' || !/^[1-9]\d*$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) ? id : null;
};

// Helper validasi payload JSON untuk POST dan full-replacement PUT
const validateMenuPayload = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, message: 'Validasi gagal: Request body wajib berupa JSON object' };
  }

  const { name, category, price, stock } = body;

  if (typeof name !== 'string' || name.trim().length === 0) {
    return { valid: false, message: 'Validasi gagal: Field name wajib berupa string tidak kosong' };
  }

  if (typeof category !== 'string' || category.trim().length === 0) {
    return { valid: false, message: 'Validasi gagal: Field category wajib berupa string tidak kosong' };
  }

  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    return { valid: false, message: 'Validasi gagal: Field price wajib berupa angka positif yang valid' };
  }

  if (typeof stock !== 'number' || !Number.isSafeInteger(stock) || stock < 0) {
    return { valid: false, message: 'Validasi gagal: Field stock wajib berupa bilangan bulat non-negatif (>= 0)' };
  }

  return {
    valid: true,
    data: {
      name: name.trim(),
      category: category.trim(),
      price,
      stock: stock === 0 ? 0 : stock
    }
  };
};

const requireMenu = (menu, id) => {
  if (!menu) {
    const error = new Error(`Menu dengan ID ${id} tidak ditemukan`);
    error.status = 404;
    throw error;
  }
  return menu;
};

// -------------------------------------------------------------
// CATATAN PENTING URUTAN ROUTE (EXPRESS ROUTING RULE):
// Route spesifik (/search & /category{/:name}) WAJIB ditaruh SEBELUM /:id,
// agar string 'search' atau 'category' tidak dianggap sebagai parameter ':id'.
// -------------------------------------------------------------

// BONUS ROUTE (+3 Poin): Search menu berdasarkan query string (?name=...)
// Contoh: GET /menus/search?name=latte
router.get('/search', (req, res) => {
  const { name } = req.query;
  if (typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Query parameter ?name= wajib berupa satu string tidak kosong'
    });
  }
  const searchTerm = name.trim();
  const filtered = db.searchMenus(searchTerm);
  res.json({ success: true, query: searchTerm, total: filtered.length, data: filtered });
});

// ROUTE 7: Optional Parameter menggunakan sintaks Express 5 {/:name}
// Contoh:
// - GET /menus/category         -> mengembalikan semua menu
// - GET /menus/category/Coffee  -> mengembalikan menu kategori 'Coffee'
router.get('/category{/:name}', (req, res) => {
  const categoryName = req.params.name;

  if (!categoryName) {
    return res.json({
      success: true,
      message: 'Menampilkan seluruh kategori (nama kategori tidak disertakan)',
      data: db.listMenus()
    });
  }

  const filtered = db.listMenusByCategory(categoryName);
  res.json({
    success: true,
    category: categoryName,
    total: filtered.length,
    data: filtered
  });
});

// ROUTE 2 & 4: Grouping method pada path '/' menggunakan router.route()
router.route('/')
  // GET /menus -> List semua menu
  .get((req, res) => {
    const menus = db.listMenus();
    res.json({
      success: true,
      total: menus.length,
      data: menus
    });
  })
  // POST /menus -> Tambah menu baru
  .post((req, res) => {
    const validation = validateMenuPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    const newMenu = db.createMenu(validation.data);
    res.status(201).json({
      success: true,
      message: 'Menu baru berhasil ditambahkan',
      data: newMenu
    });
  });

// ROUTE 3, 5, 6: Grouping method pada path '/:id' menggunakan router.route()
router.route('/:id')
  // GET /menus/:id -> Ambil detail 1 menu
  .get(async (req, res) => {
    const id = parseMenuId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: 'ID menu tidak valid: harus berupa bilangan bulat positif'
      });
    }

    res.json({ success: true, data: requireMenu(db.getMenuById(id), id) });
  })
  // PUT /menus/:id -> Update data menu
  .put(async (req, res) => {
    const id = parseMenuId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: 'ID menu tidak valid: harus berupa bilangan bulat positif'
      });
    }

    requireMenu(db.getMenuById(id), id);
    const validation = validateMenuPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    const updated = requireMenu(db.updateMenu(id, validation.data), id);
    res.json({
      success: true,
      message: 'Menu berhasil diperbarui',
      data: updated
    });
  })
  // DELETE /menus/:id -> Hapus menu (dilindungi middleware requireAuth)
  .delete(requireAuth, async (req, res) => {
    const id = parseMenuId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: 'ID menu tidak valid: harus berupa bilangan bulat positif'
      });
    }

    const deletedItem = requireMenu(db.deleteMenu(id), id);
    res.json({
      success: true,
      message: 'Menu berhasil dihapus dari sistem',
      data: deletedItem
    });
  });

module.exports = router;
