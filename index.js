const express = require('express');
const Database = require('better-sqlite3'); 
const app = express();
const PORT = 3311;

const db = new Database('products.db'); 

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    amount INTEGER NOT NULL
  )
`);

app.use(express.json());



// GET /api/products 
app.get('/api/products', (req, res) => {
    const products = db.prepare('SELECT * FROM products').all();
    res.json(products);
});

// GET /api/products/:id 
app.get('/api/products/:id', (req, res) => {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!product) return res.status(404).json({ error: "Nincs ilyen termék" });
    res.json(product);
});

// POST /api/products
app.post('/api/products', (req, res) => {
    const { name, price, amount } = req.body;
  
    if (!name || !price || !amount) {
        return res.status(400).json({ error: "Hiányzó adatok: name, price és amount kötelező!" });
    }
    
    const info = db.prepare('INSERT INTO products (name, price, amount) VALUES (?, ?, ?)')
                   .run(name, price, amount);
    
    res.status(201).json({ id: info.lastInsertRowid, name, price, amount });
});

// PUT /api/products/:id 
app.put('/api/products/:id', (req, res) => {
    const { name, price, amount } = req.body;
    const info = db.prepare('UPDATE products SET name = ?, price = ?, amount = ? WHERE id = ?')
                   .run(name, price, amount, req.params.id);

    if (info.changes === 0) return res.status(404).json({ error: "Nincs ilyen termék" });
    res.json({ id: req.params.id, name, price, amount });
});

// DELETE /api/products/:id
app.delete('/api/products/:id', (req, res) => {
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    
    if (info.changes === 0) return res.status(404).json({ error: "Nincs ilyen termék" });
    res.json({ message: "Termék sikeresen törölve" });
});

app.listen(PORT, () => {
    console.log(`Az API fut a http://localhost:${PORT} címen.`);
});