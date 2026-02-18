'use strict';

module.exports = {
  PORT: parseInt(process.env.PORT || '8080', 10),
  SESSION_SECRET: process.env.SESSION_SECRET || 'bookstore_dev_secret',
  USER_SERVICE_URL: process.env.USER_SERVICE_URL || 'http://localhost:8001',
  BOOK_SERVICE_URL: process.env.BOOK_SERVICE_URL || 'http://localhost:8002',
  ORDER_SERVICE_URL: process.env.ORDER_SERVICE_URL || 'http://localhost:8003',
  BOOKS_PER_PAGE: parseInt(process.env.BOOKS_PER_PAGE || '8', 10),
};
