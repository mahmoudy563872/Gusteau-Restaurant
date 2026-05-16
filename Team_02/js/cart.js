'use strict';

let products = [];

// Outline 5: Functions - Responsibility: Aggregating cart data for display
function getCartDetails() {
  const cart = loadCart();
  // Outline 2: Arrays & Array Methods - Using array literal and push()
  const items = [];
  let subtotal = 0;

  // Outline 2: Array Methods - Using forEach() and find() to process data
  cart.forEach(cartItem => {
    const food = products.find(product => sameId(product.id, cartItem.id));
    // Outline 8: Conditional Logic - Validate product existence
    if (!food) return;

    const itemTotal = food.price * cartItem.quantity;
    subtotal += itemTotal;
    items.push({
      productId: food.id,
      id: food.id,
      name: food.name,
      price: food.price,
      image: food.image,
      quantity: cartItem.quantity,
      total: itemTotal
    });
  });

  const tax = Math.round(subtotal * 0.14);
  // Outline 1: Objects & Classes - Returning modeled summary object
  return { cart, items, subtotal, tax, total: subtotal + tax };
}

function renderCart() {
  const list = getEl('#cartList');
  if (!list) return;

  const details = getCartDetails();
  list.innerHTML = '';

  if (details.cart.length === 0 || details.items.length === 0) {
    list.innerHTML = '<div class="empty-msg"><h3>Your cart is empty.</h3></div>';
    updateSummary(0, 0, 0);
    return;
  }

  // Outline 2: Array Methods - Using forEach() to iterate and render
  details.items.forEach(item => {
    const row = document.createElement('article');
    row.className = 'cart-item';
    row.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-info"><h3>${item.name}</h3><p>${item.price} EGP</p></div>
      <div class="quantity-box">
        <button data-id="${item.id}" data-action="dec">-</button>
        <b>${item.quantity}</b>
        <button data-id="${item.id}" data-action="inc">+</button>
        <button class="remove-btn" data-id="${item.id}" data-action="del">Remove</button>
      </div>
    `;
    list.appendChild(row);
  });

  updateSummary(details.subtotal, details.tax, details.total);
}

// Outline 5: Functions - Responsibility: Updating summary UI
function updateSummary(sub, tax, total) {
  if (getEl('#subtotal')) getEl('#subtotal').textContent = `${sub} EGP`;
  if (getEl('#tax')) getEl('#tax').textContent = `${tax} EGP`;
  if (getEl('#total')) getEl('#total').textContent = `${total} EGP`;
  updateBadge();
}

// Outline 5: Functions - Responsibility: Managing DOM elements for order status
function getOrderResultBox() {
  let box = getEl('#orderResultBox');
  const checkoutCard = getEl('.checkout-card');

  if (!box && checkoutCard) {
    box = document.createElement('div');
    box.id = 'orderResultBox';
    box.className = 'order-result-box hidden';
    checkoutCard.appendChild(box);
  }
  return box;
}

// Outline 5: Functions - Responsibility: Displaying order outcome
function showOrderResult(order) {
  const box = getOrderResultBox();
  if (!box) return;

  const orderId = order._id || order.id || 'Saved';
  const items = order.items || [];
  // Outline 2: Array Methods - Using map() and join() for HTML composition
  const itemsHtml = items.map(item => `
    <li><span>${item.quantity} x ${item.name}</span><strong>${item.total || item.price * item.quantity} EGP</strong></li>
  `).join('');

  box.innerHTML = `
    <h3>Order placed</h3>
    <p><b>Order ID:</b> ${orderId}</p>
    <p><b>Customer:</b> ${order.customer || order.customerName || ''}</p>
    <p><b>Date / time:</b> ${order.dateTime || order.createdAt || new Date().toLocaleString()}</p>
    <ul class="order-items">${itemsHtml}</ul>
    <p class="result-total"><b>Total:</b> ${order.total || order.totalPrice} EGP</p>
  `;
  box.classList.remove('hidden');
}

// Outline 5: Functions - Responsibility: Processing final order request
async function processOrder() {
  if (!requireLogin()) return;

  const name = getEl('#customerName')?.value.trim();
  const address = getEl('#customerAddress')?.value.trim();
  const details = getCartDetails();

  // Outline 8: Logic & Validation - Validate user input before processing
  if (details.cart.length === 0) return notify('Error: Your cart is empty!');
  if (details.items.length === 0) return notify('Error: Cart items are no longer available.');
  if (!name || !address) return notify('Error: Please enter your name and address.');

  const payload = {
    customer: name,
    customerName: name,
    address,
    items: details.items,
    subtotal: details.subtotal,
    tax: details.tax,
    total: details.total,
    totalPrice: details.total
  };

  try {
    const result = await api.createOrder(payload);
    const order = result?.order || result?.data || result;
    saveCart([]);
    renderCart();
    updateBadge();
    showOrderResult(order);
    notify('Order placed successfully!');
  } catch (err) {
    // Outline 9: Error Handling - try...catch for critical logic
    notify(`Error: ${err.message}`);
  }
}

// Outline 3: DOM Manipulation - Setting up initial application listeners
document.addEventListener('DOMContentLoaded', async () => {
  setupGlobal();

  try {
    products = await getProducts();
  } catch (err) {
    notify(`Error: ${err.message}`);
    products = [];
  }

  renderCart();

  // Outline 8: Logic - Handling dynamic button interactions
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-id]');
    if (!btn) return;

    const id = btn.dataset.id;
    const action = btn.dataset.action;
    let cart = loadCart();
    const item = cart.find(cartItem => sameId(cartItem.id, id));
    if (!item) return;

    if (action === 'inc') item.quantity++;
    else if (action === 'dec') {
      item.quantity--;
      if (item.quantity <= 0) cart = cart.filter(cartItem => !sameId(cartItem.id, id));
    } else if (action === 'del') {
      cart = cart.filter(cartItem => !sameId(cartItem.id, id));
      notify('Item removed');
    }

    saveCart(cart);
    renderCart();
  });

  getEl('#placeOrderBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    processOrder();
  });
});
