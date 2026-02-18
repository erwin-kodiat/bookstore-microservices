'use strict';

const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../../middleware/auth');
const orderClient = require('../../clients/orderClient');

// GET /admin/orders
router.get('/orders', requireAdmin, async (req, res) => {
  try {
    const orders = await orderClient.getAllOrders();
    res.render('admin/orders', { pageTitle: 'All Orders', orders, activeNav: 'orders' });
  } catch (err) {
    console.error('Admin orders error:', err.message);
    res.render('admin/orders', { pageTitle: 'All Orders', orders: [], activeNav: 'orders' });
  }
});

// POST /admin/orders — inline status update
router.post('/orders', requireAdmin, async (req, res) => {
  const { order_id, status } = req.body;
  try {
    await orderClient.updateOrderStatus(order_id, status);
    req.flash('success', `Order #${order_id} status updated to ${status}.`);
  } catch (err) {
    req.flash('error', 'Failed to update order status.');
    console.error('Admin orders POST error:', err.message);
  }
  res.redirect('/admin/orders');
});

module.exports = router;
