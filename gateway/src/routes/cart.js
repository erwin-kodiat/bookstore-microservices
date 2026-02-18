'use strict';

const express = require('express');
const router = express.Router();
const { cartAdd, cartUpdate, cartRemove, cartEnriched, cartTotal } = require('../middleware/cart');

// POST /cart — handle add/update/remove actions (PRG pattern)
router.post('/cart', async (req, res) => {
  const { action, book_id, quantity } = req.body;

  if (action === 'add') {
    cartAdd(req.session, book_id, parseInt(quantity, 10) || 1);
  } else if (action === 'update') {
    cartUpdate(req.session, book_id, parseInt(quantity, 10) || 0);
  } else if (action === 'remove') {
    cartRemove(req.session, book_id);
  }

  res.redirect('/cart');
});

// GET /cart — display cart
router.get('/cart', async (req, res) => {
  try {
    const items = await cartEnriched(req.session);
    const total = cartTotal(items);
    res.render('cart', {
      pageTitle: 'Shopping Cart',
      items,
      total,
    });
  } catch (err) {
    console.error('Cart error:', err.message);
    res.render('cart', { pageTitle: 'Shopping Cart', items: [], total: 0 });
  }
});

module.exports = router;
