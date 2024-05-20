import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { register, login, getMe, verifyToken } from './api/auth.js';
import { getProducts, getProductById } from './api/products.js';
import { createOrder, getUserOrders } from './api/orders.js';

try {
  process.loadEnvFile?.();
} catch {
  // .env is optional in local development
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Prevent static serving of server files, data stores, and config
app.use((req, res, next) => {
  const blockedPrefixes = ['/data', '/node_modules', '/.git', '/.env', '/server.js', '/package'];
  if (blockedPrefixes.some(prefix => req.path.toLowerCase().startsWith(prefix))) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  if (req.path.toLowerCase().startsWith('/api/') && req.path.toLowerCase().endsWith('.js')) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
});

app.use(express.static(__dirname));

// Auth routes
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);
app.get('/api/auth/me', verifyToken, getMe);

// Product routes
app.get('/api/products', getProducts);
app.get('/api/products/:id', getProductById);

// Order routes
app.post('/api/orders', verifyToken, createOrder);
app.get('/api/orders', verifyToken, getUserOrders);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`ARCHADIA server running on http://localhost:${PORT}`);
});
