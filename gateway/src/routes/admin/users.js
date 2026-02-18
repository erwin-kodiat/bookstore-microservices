'use strict';

const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../../middleware/auth');
const userClient = require('../../clients/userClient');

// GET /admin/users
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const users = await userClient.getAllUsers();
    res.render('admin/users', { pageTitle: 'Users', users, activeNav: 'users' });
  } catch (err) {
    console.error('Admin users error:', err.message);
    res.render('admin/users', { pageTitle: 'Users', users: [], activeNav: 'users' });
  }
});

module.exports = router;
