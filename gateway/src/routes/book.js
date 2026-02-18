'use strict';

const express = require('express');
const router = express.Router();
const bookClient = require('../clients/bookClient');

// GET /book/:id
router.get('/book/:id', async (req, res) => {
  try {
    const book = await bookClient.getBook(req.params.id);
    if (!book) {
      return res.status(404).render('404', { pageTitle: 'Book Not Found' });
    }
    res.render('book', { pageTitle: book.title, book });
  } catch (err) {
    console.error('Book detail error:', err.message);
    res.status(500).render('404', { pageTitle: 'Error' });
  }
});

module.exports = router;
