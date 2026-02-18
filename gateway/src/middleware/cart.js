'use strict';

const bookClient = require('../clients/bookClient');

function getCart(session) {
  return session.cart || {};
}

function cartCount(session) {
  const cart = getCart(session);
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function cartAdd(session, bookId, quantity) {
  const cart = getCart(session);
  const id = String(bookId);
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  cart[id] = (cart[id] || 0) + qty;
  session.cart = cart;
}

function cartUpdate(session, bookId, quantity) {
  const cart = getCart(session);
  const id = String(bookId);
  const qty = parseInt(quantity, 10) || 0;
  if (qty <= 0) {
    delete cart[id];
  } else {
    cart[id] = qty;
  }
  session.cart = cart;
}

function cartRemove(session, bookId) {
  const cart = getCart(session);
  delete cart[String(bookId)];
  session.cart = cart;
}

function cartClear(session) {
  session.cart = {};
}

async function cartEnriched(session) {
  const cart = getCart(session);
  const ids = Object.keys(cart);
  if (ids.length === 0) return [];

  const enriched = [];
  for (const id of ids) {
    try {
      const book = await bookClient.getBook(id);
      if (book) {
        enriched.push({
          ...book,
          quantity: cart[id],
          line_total: parseFloat((book.price * cart[id]).toFixed(2)),
        });
      }
    } catch (err) {
      // Book deleted or service unavailable — skip
    }
  }
  return enriched;
}

function cartTotal(items) {
  return parseFloat(items.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
}

module.exports = {
  getCart,
  cartCount,
  cartAdd,
  cartUpdate,
  cartRemove,
  cartClear,
  cartEnriched,
  cartTotal,
};
