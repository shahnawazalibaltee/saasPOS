const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

class SQLiteService {
    constructor() {
        const dbPath = path.join(app.getPath('userData'), 'pos_local.db');
        this.db = new Database(dbPath);
        this.initDB();
    }

    initDB() {
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY,
                name TEXT,
                price REAL,
                cost REAL,
                stock INTEGER,
                category_id INTEGER,
                barcode TEXT,
                image TEXT,
                tax_percent REAL,
                updated_at DATETIME
            );

            CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY,
                name TEXT,
                email TEXT,
                phone TEXT,
                loyalty_points INTEGER,
                discount REAL,
                updated_at DATETIME
            );

            CREATE TABLE IF NOT EXISTS sales (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                server_id INTEGER,
                customer_id INTEGER,
                total REAL,
                tax_amount REAL,
                discount_amount REAL,
                payment_method TEXT,
                status TEXT DEFAULT 'pending', -- pending, synced
                sale_date DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS sale_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sale_id INTEGER,
                product_id INTEGER,
                quantity INTEGER,
                price REAL,
                FOREIGN KEY(sale_id) REFERENCES sales(id)
            );

            CREATE TABLE IF NOT EXISTS sync_queue (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model TEXT,
                action TEXT,
                payload TEXT,
                status TEXT DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT
            );
        `);
    }

    // Product Methods
    getProducts() {
        return this.db.prepare('SELECT * FROM products').all();
    }

    upsertProduct(product) {
        const stmt = this.db.prepare(`
            INSERT INTO products (id, name, price, cost, stock, category_id, barcode, image, tax_percent, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name=excluded.name, price=excluded.price, cost=excluded.cost,
                stock=excluded.stock, category_id=excluded.category_id,
                barcode=excluded.barcode, image=excluded.image,
                tax_percent=excluded.tax_percent, updated_at=excluded.updated_at
        `);
        stmt.run(product.id, product.name, product.price, product.cost, product.stock,
            product.category_id, product.barcode, product.image, product.tax_percent, product.updated_at);
    }

    // Customer Methods
    searchCustomers(query) {
        return this.db.prepare('SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ?')
            .all(`%${query}%`, `%${query}%`);
    }

    upsertCustomer(customer) {
        const stmt = this.db.prepare(`
            INSERT INTO customers (id, name, email, phone, loyalty_points, discount, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name=excluded.name, email=excluded.email, phone=excluded.phone,
                loyalty_points=excluded.loyalty_points, discount=excluded.discount,
                updated_at=excluded.updated_at
        `);
        stmt.run(customer.id, customer.name, customer.email, customer.phone,
            customer.loyalty_points, customer.discount, customer.updated_at);
    }

    // Sale Methods
    createSale(saleData) {
        const insertSale = this.db.prepare(`
            INSERT INTO sales (customer_id, total, tax_amount, discount_amount, payment_method)
            VALUES (?, ?, ?, ?, ?)
        `);
        const result = insertSale.run(saleData.customer_id, saleData.total, saleData.tax_amount,
            saleData.discount_amount, saleData.payment_method);
        const saleId = result.lastInsertRowid;

        const insertItem = this.db.prepare(`
            INSERT INTO sale_items (sale_id, product_id, quantity, price)
            VALUES (?, ?, ?, ?)
        `);

        for (const item of saleData.items) {
            insertItem.run(saleId, item.product_id, item.quantity, item.price);
            // Update local stock
            this.db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?')
                .run(item.quantity, item.product_id);
        }

        // Add to sync queue
        this.queueSync('Sale', 'create', JSON.stringify({ ...saleData, local_id: saleId }));

        return saleId;
    }

    queueSync(model, action, payload) {
        this.db.prepare('INSERT INTO sync_queue (model, action, payload) VALUES (?, ?, ?)')
            .run(model, action, payload);
    }

    getPendingSyncs() {
        return this.db.prepare('SELECT * FROM sync_queue WHERE status = "pending"').all();
    }

    markSynced(id) {
        this.db.prepare('UPDATE sync_queue SET status = "synced" WHERE id = ?').run(id);
    }

    // Settings
    getSetting(key) {
        const row = this.db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
        return row ? row.value : null;
    }

    saveSetting(key, value) {
        this.db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
            .run(key, value);
    }
}

module.exports = new SQLiteService();
