'use strict';

function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.session.intendedUrl = req.originalUrl;
    req.flash('info', 'Please log in to continue.');
    return res.redirect('/login');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) {
    req.session.intendedUrl = req.originalUrl;
    req.flash('info', 'Please log in to continue.');
    return res.redirect('/login');
  }
  if (req.session.user.role !== 'admin') {
    return res.status(403).render('403', { pageTitle: 'Access Denied' });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };
