const express = require('express');
const cors = require('cors');
const session = require('express-session');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(session({
    secret: 'partnerflow-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using https
}));

let db;

async function initDB() {
    db = await open({
        filename: './partnerflow.db',
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS tenants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            category TEXT,
            description TEXT,
            subscription_status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS resellers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tenant_id INTEGER,
            name TEXT NOT NULL,
            description TEXT,
            price REAL,
            category TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (tenant_id) REFERENCES tenants (id)
        );

        CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reseller_id INTEGER,
            requested_business_name TEXT,
            requested_business_category TEXT,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (reseller_id) REFERENCES resellers (id)
        );

        CREATE TABLE IF NOT EXISTS subscriptions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tenant_id INTEGER UNIQUE,
            plan_type TEXT,
            status TEXT,
            current_period_end DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (tenant_id) REFERENCES tenants (id)
        );
    `);
    console.log('Database initialized');
}

initDB().catch(console.error);

// Middleware
const authenticate = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).send('Unauthorized');
    }
};

const isTenant = (req, res, next) => {
    if (req.session.userType === 'tenant') {
        next();
    } else {
        res.status(403).send('Forbidden: Seller access required');
    }
};

// Auth Routes
app.post('/api/register/tenant', async (req, res) => {
    const { name, email, password, category, description } = req.body;
    if (!name || !email || !password) {
        return res.status(400).send('Missing required fields');
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        await db.run('INSERT INTO tenants (name, email, password, category, description) VALUES (?, ?, ?, ?, ?)', 
            [name, email, hashedPassword, category, description]);
        res.status(201).send('Tenant registered');
    } catch (e) {
        res.status(400).send(e.message);
    }
});

app.post('/api/register/reseller', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).send('Missing required fields');
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        await db.run('INSERT INTO resellers (name, email, password) VALUES (?, ?, ?)', 
            [name, email, hashedPassword]);
        res.status(201).send('Reseller registered');
    } catch (e) {
        res.status(400).send(e.message);
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password, type } = req.body; // type: 'tenant' or 'reseller'
    if (!email || !password || !type) {
        return res.status(400).send('Missing email, password, or type');
    }
    const table = type === 'tenant' ? 'tenants' : 'resellers';
    try {
        const user = await db.get(`SELECT * FROM ${table} WHERE email = ?`, [email]);
        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user.id;
            req.session.userType = type;
            res.json({ id: user.id, name: user.name, type });
        } else {
            res.status(401).send('Invalid credentials');
        }
    } catch (e) {
        res.status(500).send(e.message);
    }
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.send('Logged out');
});

// Subscription Mock Endpoint
app.post('/api/pay', authenticate, isTenant, async (req, res) => {
    const { plan_type } = req.body;
    const tenant_id = req.session.userId;
    const period_end = new Date();
    period_end.setMonth(period_end.getMonth() + 1); // 1 month subscription

    try {
        await db.run(`
            INSERT INTO subscriptions (tenant_id, plan_type, status, current_period_end)
            VALUES (?, ?, 'active', ?)
            ON CONFLICT(tenant_id) DO UPDATE SET
                plan_type = excluded.plan_type,
                status = 'active',
                current_period_end = excluded.current_period_end
        `, [tenant_id, plan_type, period_end.toISOString()]);
        
        res.json({ message: 'Payment successful, subscription activated', plan_type });
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// Product Routes
app.post('/api/products', authenticate, isTenant, async (req, res) => {
    const { name, description, price, category } = req.body;
    const tenant_id = req.session.userId;

    // Check for active subscription
    try {
        const sub = await db.get('SELECT * FROM subscriptions WHERE tenant_id = ? AND status = "active" AND current_period_end > ?', [tenant_id, new Date().toISOString()]);
        if (!sub) {
            return res.status(403).send('Forbidden: Active subscription required to add products');
        }

        await db.run('INSERT INTO products (tenant_id, name, description, price, category) VALUES (?, ?, ?, ?, ?)',
            [tenant_id, name, description, price, category]);
        res.status(201).send('Product added');
    } catch (e) {
        res.status(400).send(e.message);
    }
});

app.get('/api/products', authenticate, async (req, res) => {
    try {
        if (req.session.userType === 'tenant') {
            // Sellers only see their own products in their dashboard
            const products = await db.all('SELECT * FROM products WHERE tenant_id = ?', [req.session.userId]);
            res.json(products);
        } else {
            // Resellers see all products
            const products = await db.all('SELECT products.*, tenants.name as business_name FROM products JOIN tenants ON products.tenant_id = tenants.id');
            res.json(products);
        }
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// Search & Categories
app.get('/api/tenants', async (req, res) => {
    const { category, search } = req.query;
    let query = 'SELECT id, name, category, description FROM tenants WHERE 1=1';
    const params = [];

    if (category) {
        query += ' AND category = ?';
        params.push(category);
    }
    if (search) {
        query += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    try {
        const tenants = await db.all(query, params);
        res.json(tenants);
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// Lead Generation
app.post('/api/leads', authenticate, async (req, res) => {
    const { requested_business_name, requested_business_category, notes } = req.body;
    const reseller_id = req.session.userId;
    try {
        await db.run('INSERT INTO leads (reseller_id, requested_business_name, requested_business_category, notes) VALUES (?, ?, ?, ?)',
            [reseller_id, requested_business_name, requested_business_category, notes]);
        res.status(201).send('Lead submitted');
    } catch (e) {
        res.status(400).send(e.message);
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});
