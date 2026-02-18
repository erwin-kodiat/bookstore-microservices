'use strict';

const axios = require('axios');
const config = require('../config');

const client = axios.create({
  baseURL: config.ORDER_SERVICE_URL,
  timeout: 10000,
});

async function createOrder(payload) {
  const res = await client.post('/orders', payload);
  return res.data;
}

async function getOrdersForUser(userId) {
  const res = await client.get(`/orders/user/${userId}`);
  return res.data;
}

async function getAllOrders() {
  const res = await client.get('/orders');
  return res.data;
}

async function getStats() {
  const res = await client.get('/orders/stats');
  return res.data;
}

async function getOrderWithItems(orderId) {
  try {
    const res = await client.get(`/orders/${orderId}`);
    return res.data;
  } catch (err) {
    if (err.response && err.response.status === 404) return null;
    throw err;
  }
}

async function updateOrderStatus(orderId, status) {
  const res = await client.patch(`/orders/${orderId}/status`, { status });
  return res.data;
}

module.exports = {
  createOrder,
  getOrdersForUser,
  getAllOrders,
  getStats,
  getOrderWithItems,
  updateOrderStatus,
};
