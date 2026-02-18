'use strict';

const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../../middleware/auth');
const bookClient = require('../../clients/bookClient');
const orderClient = require('../../clients/orderClient');
const userClient = require('../../clients/userClient');

// GET /admin
router.get('/', requireAdmin, async (req, res) => {
  try {
    const [bookStats, orderStats, userStats, recentOrders] = await Promise.all([
      bookClient.getStats(),
      orderClient.getStats(),
      userClient.getStats(),
      orderClient.getAllOrders(),
    ]);

    res.render('admin/index', {
      pageTitle: 'Admin Dashboard',
      bookCount: bookStats.book_count,
      orderCount: orderStats.order_count,
      revenue: orderStats.revenue,
      customerCount: userStats.customer_count,
      recentOrders: recentOrders.slice(0, 5),
      activeNav: 'dashboard',
    });
  } catch (err) {
    console.error('Admin dashboard error:', err.message);
    res.render('admin/index', {
      pageTitle: 'Admin Dashboard',
      bookCount: 0,
      orderCount: 0,
      revenue: 0,
      customerCount: 0,
      recentOrders: [],
      activeNav: 'dashboard',
    });
  }
});

module.exports = router;
