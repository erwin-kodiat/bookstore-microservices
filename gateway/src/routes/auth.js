'use strict';

const express = require('express');
const router = express.Router();
const userClient = require('../clients/userClient');

// GET /login
router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', {
    pageTitle: 'Login',
    formData: {},
    errors: {},
    intended: req.query.intended || '',
  });
});

// POST /login
router.post('/login', async (req, res) => {
  const { email, password, intended } = req.body;
  const errors = {};

  if (!email || !email.trim()) errors.email = 'Email is required.';
  if (!password) errors.password = 'Password is required.';

  if (Object.keys(errors).length > 0) {
    return res.render('login', {
      pageTitle: 'Login',
      formData: { email },
      errors,
      intended: intended || '',
    });
  }

  try {
    const user = await userClient.login(email.trim().toLowerCase(), password);
    req.session.user = user;

    const redirect = req.session.intendedUrl || intended || '/';
    delete req.session.intendedUrl;
    return res.redirect(redirect);
  } catch (err) {
    const status = err.response && err.response.status;
    if (status === 401) {
      errors.general = 'Invalid email or password.';
    } else {
      errors.general = 'Login failed. Please try again.';
      console.error('Login error:', err.message);
    }
    return res.render('login', {
      pageTitle: 'Login',
      formData: { email },
      errors,
      intended: intended || '',
    });
  }
});

// GET /register
router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('register', {
    pageTitle: 'Create Account',
    formData: {},
    errors: {},
  });
});

// POST /register
router.post('/register', async (req, res) => {
  const { name, email, password, password_confirm } = req.body;
  const errors = {};

  if (!name || !name.trim()) errors.name = 'Name is required.';
  if (!email || !email.trim()) errors.email = 'Email is required.';
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (password !== password_confirm) {
    errors.password_confirm = 'Passwords do not match.';
  }

  if (Object.keys(errors).length > 0) {
    return res.render('register', {
      pageTitle: 'Create Account',
      formData: { name, email },
      errors,
    });
  }

  try {
    const user = await userClient.register(name.trim(), email.trim().toLowerCase(), password);
    req.session.user = user;
    req.flash('success', `Welcome, ${user.name}! Your account has been created.`);
    return res.redirect('/');
  } catch (err) {
    const status = err.response && err.response.status;
    if (status === 409) {
      errors.email = 'This email address is already registered.';
    } else {
      errors.general = 'Registration failed. Please try again.';
      console.error('Register error:', err.message);
    }
    return res.render('register', {
      pageTitle: 'Create Account',
      formData: { name, email },
      errors,
    });
  }
});

// POST /logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;
