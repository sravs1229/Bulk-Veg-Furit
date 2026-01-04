const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("database.db");

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL)`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    buyerName TEXT,
    productName TEXT,
    quantity INTEGER,
    address TEXT,
    status TEXT DEFAULT 'Pending')`);

  db.run(`INSERT OR IGNORE INTO products (id,name,price) VALUES
    (1,'Tomato',30),(2,'Potato',25),(3,'Apple',120),(4,'Banana',50)`);
});
module.exports = db;