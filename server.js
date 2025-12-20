import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(express.json({ limit: '50mb' })); // Increased limit for photos
app.use(express.static(path.join(__dirname, 'dist')));

// --- Database Helper ---
const getDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      services: [],
      catalog: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
};

const saveDb = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// --- API Routes ---

// Get All Services
app.get('/api/services', (req, res) => {
  const db = getDb();
  res.json(db.services || []);
});

// Get Service by ID
app.get('/api/services/:id', (req, res) => {
  const db = getDb();
  const service = db.services.find(s => s.id === req.params.id);
  if (service) {
    res.json(service);
  } else {
    res.status(404).json({ error: 'Service not found' });
  }
});

// Create/Update Service
app.post('/api/services', (req, res) => {
  const db = getDb();
  const newService = req.body;
  const index = db.services.findIndex(s => s.id === newService.id);
  
  if (index >= 0) {
    db.services[index] = newService;
  } else {
    db.services.push(newService);
  }
  
  saveDb(db);
  res.json(newService);
});

// Delete Service
app.delete('/api/services/:id', (req, res) => {
  const db = getDb();
  db.services = db.services.filter(s => s.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// Get Catalog
app.get('/api/catalog', (req, res) => {
  const db = getDb();
  // If catalog is empty/missing, we could return initial data here or let frontend handle it
  // But for persistence, let's trust the DB.
  res.json(db.catalog || []);
});

// Update Catalog Item
app.post('/api/catalog', (req, res) => {
  const db = getDb();
  const item = req.body;
  if (!db.catalog) db.catalog = [];
  
  const index = db.catalog.findIndex(i => i.id === item.id);
  if (index >= 0) {
    db.catalog[index] = item;
  } else {
    db.catalog.push(item);
  }
  
  saveDb(db);
  res.json(item);
});

// Initialize Catalog (Bulk) - used if frontend detects empty catalog
app.post('/api/catalog/init', (req, res) => {
  const db = getDb();
  if (!db.catalog || db.catalog.length === 0) {
    db.catalog = req.body;
    saveDb(db);
  }
  res.json(db.catalog);
});

// Catch-all to serve React App
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});