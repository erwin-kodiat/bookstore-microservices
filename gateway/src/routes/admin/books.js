'use strict';

const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../../middleware/auth');
const bookClient = require('../../clients/bookClient');

// GET /admin/books
router.get('/books', requireAdmin, async (req, res) => {
  try {
    const books = await bookClient.getAllBooks();
    res.render('admin/books', { pageTitle: 'Manage Books', books, activeNav: 'books' });
  } catch (err) {
    console.error('Admin books error:', err.message);
    res.render('admin/books', { pageTitle: 'Manage Books', books: [], activeNav: 'books' });
  }
});

// GET /admin/book-form  (create) or  /admin/book-form?id=X (edit)
router.get('/book-form', requireAdmin, async (req, res) => {
  if (req.query.id) {
    try {
      const book = await bookClient.getBook(req.query.id);
      if (!book) {
        req.flash('error', 'Book not found.');
        return res.redirect('/admin/books');
      }
      return res.render('admin/book-form', {
        pageTitle: 'Edit Book',
        book,
        formData: book,
        errors: {},
        activeNav: 'books',
      });
    } catch (err) {
      req.flash('error', 'Failed to load book.');
      return res.redirect('/admin/books');
    }
  }

  res.render('admin/book-form', {
    pageTitle: 'Add Book',
    book: null,
    formData: {},
    errors: {},
    activeNav: 'books',
  });
});

// POST /admin/book-form
router.post('/book-form', requireAdmin, async (req, res) => {
  const { id, title, author, description, price, stock, cover_url } = req.body;
  const errors = {};

  if (!title || !title.trim()) errors.title = 'Title is required.';
  if (!author || !author.trim()) errors.author = 'Author is required.';
  if (!price || parseFloat(price) <= 0) errors.price = 'Price must be greater than 0.';
  if (stock === undefined || stock === '' || parseInt(stock, 10) < 0) {
    errors.stock = 'Stock must be 0 or more.';
  }

  const formData = { id, title, author, description, price, stock, cover_url };

  if (Object.keys(errors).length > 0) {
    return res.render('admin/book-form', {
      pageTitle: id ? 'Edit Book' : 'Add Book',
      book: id ? formData : null,
      formData,
      errors,
      activeNav: 'books',
    });
  }

  const data = {
    title: title.trim(),
    author: author.trim(),
    description: (description || '').trim(),
    price: parseFloat(price),
    stock: parseInt(stock, 10) || 0,
    cover_url: (cover_url || '').trim(),
  };

  try {
    if (id) {
      await bookClient.updateBook(id, data);
      req.flash('success', 'Book updated successfully.');
    } else {
      await bookClient.createBook(data);
      req.flash('success', 'Book added successfully.');
    }
    return res.redirect('/admin/books');
  } catch (err) {
    errors.general = 'Failed to save book. Please try again.';
    console.error('Admin book-form error:', err.message);
    return res.render('admin/book-form', {
      pageTitle: id ? 'Edit Book' : 'Add Book',
      book: id ? formData : null,
      formData,
      errors,
      activeNav: 'books',
    });
  }
});

// POST /admin/book-delete
router.post('/book-delete', requireAdmin, async (req, res) => {
  const { book_id } = req.body;
  try {
    await bookClient.deleteBook(book_id);
    req.flash('success', 'Book deleted successfully.');
  } catch (err) {
    req.flash('error', 'Failed to delete book.');
    console.error('Admin book-delete error:', err.message);
  }
  res.redirect('/admin/books');
});

module.exports = router;
