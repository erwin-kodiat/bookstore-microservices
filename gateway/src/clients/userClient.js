'use strict';

const axios = require('axios');
const config = require('../config');

const client = axios.create({
  baseURL: config.USER_SERVICE_URL,
  timeout: 8000,
});

async function register(name, email, password) {
  const res = await client.post('/users/register', { name, email, password });
  return res.data;
}

async function login(email, password) {
  const res = await client.post('/users/login', { email, password });
  return res.data;
}

async function getUserById(id) {
  try {
    const res = await client.get(`/users/${id}`);
    return res.data;
  } catch (err) {
    if (err.response && err.response.status === 404) return null;
    throw err;
  }
}

async function getAllUsers() {
  const res = await client.get('/users');
  return res.data;
}

async function getStats() {
  const res = await client.get('/users/stats');
  return res.data;
}

module.exports = { register, login, getUserById, getAllUsers, getStats };
