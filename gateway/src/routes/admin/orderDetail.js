'use strict';

const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../../middleware/auth');
const orderClient = require('../../clients/orderClient');

// GET /admin/order-detail/:id
router.get('/order-detail/:id', requireAdmin, async (req, res) => {
  try {
    const data = await orderClient.getOrderWithItems(req.params.id);
    if (!data) {
      req.flash('error', 'Order not found.');
      return res.redirect('/admin/orders');
    }
    res.render('admin/order-detail', {
      pageTitle: `Order #${data.order.id}`,
      order: data.order,
      items: data.items,
      activeNav: 'orders',
    });
  } catch (err) {
    console.error('Admin order-detail GET error:', err.message);
    req.flash('error', 'Failed to load order.');
    res.redirect('/admin/orders');
  }
});

// POST /admin/order-detail/:id — update status
router.post('/order-detail/:id', requireAdmin, async (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;
  try {
    await orderClient.updateOrderStatus(orderId, status);
    req.flash('success', `Order status updated to ${status}.`);
  } catch (err) {
    req.flash('error', 'Failed to update order status.');
    console.error('Admin order-detail POST error:', err.message);
  }
  res.redirect(`/admin/order-detail/${orderId}`);
});

module.exports = router;
