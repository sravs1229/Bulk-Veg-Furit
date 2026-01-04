const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./database.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      price INTEGER
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      buyerName TEXT,
      productName TEXT,
      quantity INTEGER,
      address TEXT,
      status TEXT DEFAULT 'Pending'
    )
  `);

  db.run(`
    INSERT OR IGNORE INTO products (id, name, price) VALUES
    (1, 'Tomato', 30),
    (2, 'Potato', 25),
    (3, 'Apple', 120),
    (4, 'Banana', 50)
  `);
});

// Products
app.get("/products", (_, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Place order
app.post("/orders", (req, res) => {
  const { buyerName, productName, quantity, address } = req.body;
  if (!buyerName || !productName || !quantity || !address) {
    return res.status(400).json({ error: "Missing fields" });
  }
  db.run(
    `INSERT INTO orders (buyerName, productName, quantity, address)
     VALUES (?, ?, ?, ?)`,
    [buyerName, productName, quantity, address],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ orderId: this.lastID, status: "Pending" });
    }
  );
});

// Track order
app.get("/orders/:id", (req, res) => {
  db.get("SELECT * FROM orders WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Order not found" });
    res.json(row);
  });
});

// Admin: get all orders
app.get("/admin/orders", (_, res) => {
  db.all("SELECT * FROM orders ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Admin: mark delivered
app.put("/admin/orders/:id", (req, res) => {
  db.run(
    "UPDATE orders SET status = 'Delivered' WHERE id = ?",
    [req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Order marked as Delivered" });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});