'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const file = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'coffee-shop.sqlite');
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = new DatabaseSync(file);

// Seed hanya saat tabel dibuat. Tabel yang sengaja dikosongkan tetap kosong.
db.exec('BEGIN IMMEDIATE');
try {
  if (!db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='menus'").get()) {
    db.exec(`
      CREATE TABLE menus (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL CHECK (price > 0),
        stock INTEGER NOT NULL CHECK (stock >= 0)
      ) STRICT;
      INSERT INTO menus (name, category, price, stock) VALUES
        ('Espresso Single', 'Coffee', 15000, 50),
        ('Americano Classic', 'Coffee', 18000, 45),
        ('Caffe Latte Creamy', 'Coffee', 22000, 30),
        ('Matcha Green Tea', 'Non-Coffee', 24000, 25),
        ('Croissant Butter', 'Pastry', 20000, 15);
    `);
  }
  db.exec('COMMIT');
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
}

// Pertahankan pencarian Unicode seperti pada router lama.
db.function('lower_js', value => value.toLowerCase());
const list = db.prepare('SELECT * FROM menus ORDER BY id');
const detail = db.prepare('SELECT * FROM menus WHERE id = ?');
const categoryQuery = db.prepare('SELECT * FROM menus WHERE lower_js(category) = ? ORDER BY id');
const search = db.prepare('SELECT * FROM menus WHERE instr(lower_js(name), ?) > 0 ORDER BY id');
const insert = db.prepare('INSERT INTO menus (name, category, price, stock) VALUES (?, ?, ?, ?) RETURNING *');
const update = db.prepare('UPDATE menus SET name = ?, category = ?, price = ?, stock = ? WHERE id = ? RETURNING *');
const remove = db.prepare('DELETE FROM menus WHERE id = ? RETURNING *');

module.exports = {
  listMenus: () => list.all(),
  getMenuById: id => detail.get(id),
  listMenusByCategory: category => categoryQuery.all(category.toLowerCase()),
  searchMenus: name => search.all(name.toLowerCase()),
  createMenu: ({ name, category, price, stock }) => insert.get(name, category, price, stock),
  updateMenu: (id, { name, category, price, stock }) => update.get(name, category, price, stock, id),
  deleteMenu: id => remove.get(id)
};
