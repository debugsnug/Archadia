import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ordersFile = path.join(__dirname, '../data/orders.json');

function readOrders() {
  try {
    return JSON.parse(fs.readFileSync(ordersFile, 'utf8'));
  } catch {
    return [];
  }
}

function writeOrders(orders) {
  fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
}

export function createOrder(req, res) {
  try {
    const { items, shippingAddress, total } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0 || !shippingAddress || !total) {
      return res.status(400).json({ error: 'Invalid order data' });
    }

    const order = {
      id: uuidv4(),
      userId,
      items,
      shippingAddress,
      total,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    const orders = readOrders();
    orders.push(order);
    writeOrders(orders);

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function getUserOrders(req, res) {
  try {
    const userId = req.user.id;
    const orders = readOrders();
    const userOrders = orders.filter(o => o.userId === userId);
    res.json(userOrders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
