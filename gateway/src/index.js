'use strict';

const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const layouts = require('express-ejs-layouts');
const bodyParser = require('body-parser');
const config = require('./config');
const { cartCount } = require('./middleware/cart');

const app = express();

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// ── Session ───────────────────────────────────────────────────────────────────
app.use(session({
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// ── Flash ─────────────────────────────────────────────────────────────────────
app.use(flash());

// ── View engine ───────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(layouts);
app.set('layout', 'layout/main');

// ── Static assets ─────────────────────────────────────────────────────────────
app.use('/assets', express.static(path.join(__dirname, '../public/assets')));

// ── Global template locals ────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.cartCount = cartCount(req.session);
  res.locals.flash_success = req.flash('success')[0] || null;
  res.locals.flash_error = req.flash('error')[0] || null;
  res.locals.flash_info = req.flash('info')[0] || null;
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/', require('./routes/index'));
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/book'));
app.use('/', require('./routes/cart'));
app.use('/', require('./routes/checkout'));
app.use('/', require('./routes/orders'));
app.use('/admin', require('./routes/admin/index'));
app.use('/admin', require('./routes/admin/books'));
app.use('/admin', require('./routes/admin/orders'));
app.use('/admin', require('./routes/admin/orderDetail'));
app.use('/admin', require('./routes/admin/users'));

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('404', { pageTitle: 'Page Not Found' });
});

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('404', { pageTitle: 'Server Error', message: 'Something went wrong.' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(config.PORT, () => {
  console.log(`Bookstore gateway running on port ${config.PORT}`);
});
