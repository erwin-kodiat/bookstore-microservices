'use strict';

const express = require('express');
const router = express.Router();
const bookClient = require('../clients/bookClient');
const config = require('../config');

// GET / — Book catalog with pagination
router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const result = await bookClient.getBooks(page, config.BOOKS_PER_PAGE);
    res.render('index', {
      pageTitle: 'Browse Books',
      books: result.books,
      total: result.total,
      page: result.page,
      pages: result.pages,
      perPage: result.per_page,
    });
  } catch (err) {
    console.error('Homepage error:', err.message);
    res.render('index', {
      pageTitle: 'Browse Books',
      books: [],
      total: 0,
      page: 1,
      pages: 1,
      perPage: config.BOOKS_PER_PAGE,
    });
  }
});

module.exports = router;
