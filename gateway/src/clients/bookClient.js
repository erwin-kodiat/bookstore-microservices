'use strict';

const axios = require('axios');
const config = require('../config');

const client = axios.create({
  baseURL: config.BOOK_SERVICE_URL,
  timeout: 8000,
});

async function getBooks(page = 1, perPage = config.BOOKS_PER_PAGE) {
  const res = await client.get('/books', { params: { page, per_page: perPage } });
  return res.data;
}

async function getAllBooks() {
  const res = await client.get('/books/all');
  return res.data;
}

async function getStats() {
  const res = await client.get('/books/stats');
  return res.data;
}

async function getBook(id) {
  try {
    const res = await client.get(`/books/${id}`);
    return res.data;
  } catch (err) {
    if (err.response && err.response.status === 404) return null;
    throw err;
  }
}

async function createBook(data) {
  const res = await client.post('/books', data);
  return res.data;
}

async function updateBook(id, data) {
  const res = await client.put(`/books/${id}`, data);
  return res.data;
}

async function deleteBook(id) {
  await client.delete(`/books/${id}`);
}

module.exports = { getBooks, getAllBooks, getStats, getBook, createBook, updateBook, deleteBook };
