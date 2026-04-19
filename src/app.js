const express = require('express');
const app = express();
app.use(express.json());

let orders = [];
let nextId = 1;

const resetStore = () => { orders = []; nextId = 1; };

// GET all orders
app.get('/orders', (req, res) => {
  res.status(200).json(orders);
});

// SEARCH orders by keyword
app.get('/orders/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  if (!q) return res.status(400).json({ error: 'Search query is required' });
  const results = orders.filter(o =>
    o.customerName.toLowerCase().includes(q) ||
    o.items.some(i => i.toLowerCase().includes(q))
  );
  res.status(200).json(results);
});

// GET order by ID
app.get('/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found in Swish database' });
  res.status(200).json(order);
});

// POST place new order
app.post('/orders', (req, res) => {
  const { customerName, items, totalPrice, priority } = req.body;
  if (!customerName || !items || items.length === 0)
    return res.status(400).json({ error: 'Customer name and food items are required for placement' });
  const order = {
    id: nextId++,
    customerName,
    items,
    totalPrice: totalPrice || 0,
    priority: priority || false,
    timestamp: new Date().toISOString()
  };
  orders.push(order);
  res.status(201).json({ message: 'Success! Order placed.', order });
});

// PUT update order
app.put('/orders/:id', (req, res) => {
  const index = orders.findIndex(o => o.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Order ID not found' });
  orders[index] = { ...orders[index], ...req.body };
  res.status(200).json({ message: 'Order updated successfully', updatedOrder: orders[index] });
});

// DELETE cancel order
app.delete('/orders/:id', (req, res) => {
  const index = orders.findIndex(o => o.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Cannot delete: Order not found' });
  const deletedOrder = orders.splice(index, 1);
  res.status(200).json({ message: 'Swish order cancelled', id: req.params.id });
});

module.exports = { app, resetStore };

if (require.main === module) {
  const PORT = 5050;
  app.listen(PORT, () =>
    console.log(`Swish Delivery API activated at http://localhost:${PORT}`));
}
