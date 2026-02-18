'use strict';

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const orderClient = require('../clients/orderClient');

// GET /orders — customer order history
router.get('/orders', requireLogin, async (req, res) => {
  try {
    const orders = await orderClient.getOrdersForUser(req.session.user.id);
    res.render('orders', { pageTitle: 'My Orders', orders });
  } catch (err) {
    console.error('Orders error:', err.message);
    res.render('orders', { pageTitle: 'My Orders', orders: [] });
  }
});

module.exports = router;
