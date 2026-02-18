'use strict';

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const { cartEnriched, cartTotal, cartClear } = require('../middleware/cart');
const orderClient = require('../clients/orderClient');

// GET /checkout
router.get('/checkout', requireLogin, async (req, res) => {
  try {
    const items = await cartEnriched(req.session);
    if (items.length === 0) {
      req.flash('info', 'Your cart is empty.');
      return res.redirect('/');
    }
    const total = cartTotal(items);
    res.render('checkout', {
      pageTitle: 'Checkout',
      items,
      total,
      formData: {},
      errors: {},
    });
  } catch (err) {
    console.error('Checkout GET error:', err.message);
    res.redirect('/cart');
  }
});

// POST /checkout
router.post('/checkout', requireLogin, async (req, res) => {
  const { shipping_name, shipping_address } = req.body;
  const errors = {};

  if (!shipping_name || !shipping_name.trim()) {
    errors.shipping_name = 'Shipping name is required.';
  }
  if (!shipping_address || !shipping_address.trim()) {
    errors.shipping_address = 'Shipping address is required.';
  }

  let items, total;
  try {
    items = await cartEnriched(req.session);
    total = cartTotal(items);
  } catch (err) {
    req.flash('error', 'Failed to load cart. Please try again.');
    return res.redirect('/cart');
  }

  if (items.length === 0) {
    req.flash('info', 'Your cart is empty.');
    return res.redirect('/');
  }

  if (Object.keys(errors).length > 0) {
    return res.render('checkout', {
      pageTitle: 'Checkout',
      items,
      total,
      formData: { shipping_name, shipping_address },
      errors,
    });
  }

  const user = req.session.user;
  const payload = {
    user_id: user.id,
    user_name: user.name,
    user_email: user.email,
    total_price: total,
    shipping_name: shipping_name.trim(),
    shipping_address: shipping_address.trim(),
    items: items.map((item) => ({
      book_id: item.id,
      title: item.title,
      author: item.author,
      cover_url: item.cover_url || '',
      quantity: item.quantity,
      unit_price: item.price,
    })),
  };

  try {
    const result = await orderClient.createOrder(payload);
    cartClear(req.session);
    req.flash('success', `Order #${result.order_id} placed successfully! Thank you for your purchase.`);
    return res.redirect('/orders');
  } catch (err) {
    const status = err.response && err.response.status;
    const detail = err.response && err.response.data && err.response.data.detail;

    if (status === 409) {
      errors.general = detail || 'Insufficient stock for one or more items.';
    } else {
      errors.general = 'Something went wrong. Please try again.';
      console.error('Checkout POST error:', err.message);
    }

    return res.render('checkout', {
      pageTitle: 'Checkout',
      items,
      total,
      formData: { shipping_name, shipping_address },
      errors,
    });
  }
});

module.exports = router;
