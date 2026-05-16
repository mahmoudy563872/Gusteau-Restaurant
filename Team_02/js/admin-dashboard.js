'use strict';

const adminAvatars = {
  Mahmoud: 'assets/1.jpg',
  Nadine: 'assets/2.jpg'
};

let products = [];
let orders = [];
let reservations = [];
let users = [];
let editingProductId = null;

const orderStatuses = ['pending', 'preparing', 'delivered', 'cancelled'];
const reservationStatuses = ['pending', 'confirmed', 'cancelled'];

// Outline 5: Functions - Responsibility: Protecting admin routes
// Outline 9: Error Handling - try...catch for session validation
async function protect() {
  const session = getSession();
  // Outline 8: Conditional Logic - Check for admin role
  if (!session || session.role !== 'admin') {
    window.location.href = 'login.html';
    return false;
  }

  try {
    const result = await api.me();
    const user = result?.user;

    if (!user || user.role !== 'admin') {
      clearAuth();
      window.location.href = 'login.html';
      return false;
    }
  } catch (err) {
    clearAuth();
    window.location.href = 'login.html';
    return false;
  }

  return true;
}

function getList(data, key) {
  if (Array.isArray(data)) return data;
  return data?.[key] || data?.data || [];
}

async function loadDashboardData() {
  try {
    const [productsRes, ordersRes, reservationsRes, usersRes] = await Promise.all([
      getProducts(),
      api.getOrders(),
      api.getReservations(),
      api.getUsers().catch(() => [])
    ]);

    products = productsRes;
    orders = getList(ordersRes, 'orders');
    reservations = getList(reservationsRes, 'reservations');
    users = getList(usersRes, 'users');
  } catch (err) {
    notify(`Error: ${err.message}`);
  }
}

// Outline 5: Functions - Responsibility: Aggregating stats for dashboard
function renderDashboard() {
  // Outline 2: Array Methods - Using reduce() to calculate live summary
  const revenue = orders.reduce((sum, order) => {
    // Outline 8: Conditional Logic - Safely parsing total value
    const value = Number(order.total || order.totalPrice) || 0;
    return sum + value;
  }, 0);

  if (getEl('#ordersStat')) getEl('#ordersStat').textContent = orders.length;
  if (getEl('#reservationsStat')) getEl('#reservationsStat').textContent = reservations.length;
  if (getEl('#revenueStat')) getEl('#revenueStat').textContent = `${revenue} EGP`;
  if (getEl('#usersStat')) getEl('#usersStat').textContent = users.length;

  renderOrders();
  renderReservations();
  renderProducts();
}

function renderOrders() {
  const orderList = getEl('#ordersList');
  if (!orderList) return;

  // Outline 3: DOM Manipulation - Dynamic content update
  orderList.innerHTML = orders.length ? '' : '<p>No orders yet.</p>';
  // Outline 2: Array Methods - Using forEach() to render list
  orders.forEach(order => {
    const id = order._id || order.id;
    const items = order.items || [];
    // Outline 2: Array Methods - Using map() to build item list HTML
    const itemList = items.length
      ? `<ul class="order-items">${items.map(item => `<li><span>${item.quantity} x ${item.name}</span><strong>${item.total || item.price * item.quantity} EGP</strong></li>`).join('')}</ul>`
      : '';
    // Outline 2: Array Methods - Using map() for dropdown options
    const statusOptions = orderStatuses.map(status => `
      <option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>
    `).join('');

    const card = document.createElement('article');
    card.className = 'admin-card order-card';
    // Outline 3: DOM Manipulation - Setting structured innerHTML
    card.innerHTML = `
      <div class="card-header"><h3>Order #${String(id).slice(-5)}</h3><span>${order.dateTime || order.createdAt || ''}</span></div>
      <p><b>Customer:</b> ${order.customer || order.customerName || order.name || 'Customer'}</p>
      ${order.user?.name ? `<p><b>Account:</b> ${order.user.name}</p>` : ''}
      <p><b>Address / note:</b> ${order.address || 'Not added'}</p>
      ${itemList}
      <label class="status-control">Status <select data-order-status="${id}">${statusOptions}</select></label>
      <div class="card-footer"><b>Total: ${total} EGP</b><button class="remove-btn" data-id="${id}" data-type="order">Delete</button></div>
    `;
    orderList.appendChild(card);
  });
}

function renderReservations() {
  const resList = getEl('#reservationsList');
  if (!resList) return;

  resList.innerHTML = reservations.length ? '' : '<p>No reservations yet.</p>';
  reservations.forEach(reservation => {
    const id = reservation._id || reservation.id;
    const statusOptions = reservationStatuses.map(status => `
      <option value="${status}" ${reservation.status === status ? 'selected' : ''}>${status}</option>
    `).join('');
    const card = document.createElement('article');
    card.className = 'admin-card res-card';
    card.innerHTML = `
      <div class="card-header"><h3>${reservation.name}</h3><span>${reservation.date} @ ${reservation.time}</span></div>
      ${reservation.user?.name ? `<p><b>Account:</b> ${reservation.user.name}</p>` : ''}
      <p><b>Phone:</b> ${reservation.phone}</p>
      ${reservation.email ? `<p><b>Email:</b> ${reservation.email}</p>` : ''}
      <p><b>Guests:</b> ${reservation.guests}</p>
      ${reservation.message ? `<p><b>Message:</b> ${reservation.message}</p>` : ''}
      <label class="status-control">Status <select data-reservation-status="${id}">${statusOptions}</select></label>
      <div class="card-footer"><button class="remove-btn" data-id="${id}" data-type="res">Delete</button></div>
    `;
    resList.appendChild(card);
  });
}

function renderProducts() {
  const list = getEl('#productsList');
  if (!list) return;

  list.innerHTML = products.length ? '' : '<p>No products yet.</p>';
  products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-admin-card';
    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div>
        <h3>${product.name}</h3>
        <p><b>ID:</b> ${String(product.id).slice(-8)} | <b>Category:</b> ${product.category} | <b>Price:</b> ${product.price} EGP | <b>Rating:</b> ${product.rating.toFixed(1)}</p>
        <p><b>Available:</b> ${product.isAvailable ? 'Yes' : 'No'}</p>
        <p><b>Tag:</b> ${product.tag} | <b>Added:</b> ${String(product.addedAt).slice(0, 10)}</p>
        <p>${product.description}</p>
      </div>
      <div class="product-admin-actions">
        <button class="primary-btn" type="button" data-product-id="${product.id}" data-product-action="edit">Edit</button>
        <button class="remove-btn" type="button" data-product-id="${product.id}" data-product-action="delete">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function resetProductForm() {
  editingProductId = null;
  getEl('#productForm')?.reset();
  if (getEl('#productId')) getEl('#productId').value = '';
  if (getEl('#productAvailability')) getEl('#productAvailability').value = 'true';
  if (getEl('#saveProductBtn')) getEl('#saveProductBtn').textContent = 'Add Product';
  getEl('#cancelProductEditBtn')?.classList.add('hidden');
}

function startProductEdit(id) {
  const product = products.find(item => sameId(item.id, id));
  if (!product) return notify('Product not found');

  editingProductId = id;
  getEl('#productId').value = product.id;
  getEl('#productName').value = product.name;
  getEl('#productCategory').value = product.category;
  getEl('#productPrice').value = product.price;
  getEl('#productRating').value = product.rating;
  getEl('#productTag').value = product.tag;
  getEl('#productAvailability').value = String(product.isAvailable !== false);
  getEl('#productImage').value = '';
  getEl('#productDescription').value = product.description;
  getEl('#saveProductBtn').textContent = 'Save Product';
  getEl('#cancelProductEditBtn')?.classList.remove('hidden');
}

async function saveProductFromForm() {
  const name = getEl('#productName')?.value.trim();
  const category = getEl('#productCategory')?.value.trim();
  const price = Number(getEl('#productPrice')?.value);
  const ratingText = getEl('#productRating')?.value;
  const rating = Number(ratingText);
  const imageFile = getEl('#productImage')?.files?.[0];
  const description = getEl('#productDescription')?.value.trim();
  const tag = getEl('#productTag')?.value.trim();
  const isAvailable = getEl('#productAvailability')?.value !== 'false';

  if (!name || !category || !description || !tag) return notify('Error: Please fill in all product fields.');
  if (!editingProductId && !imageFile) return notify('Error: Please upload a product image.');
  if (!price || price <= 0) return notify('Error: Product price must be greater than 0.');
  if (ratingText === '' || rating < 0 || rating > 5) return notify('Error: Rating must be between 0 and 5.');

  const currentProduct = products.find(item => sameId(item.id, editingProductId));
  const payload = {
    name,
    category,
    price,
    rating,
    image: currentProduct?.image || '',
    description,
    tag,
    isAvailable
  };

  try {
    if (imageFile) {
      const uploadResult = await api.uploadProductImage(imageFile);
      payload.image = uploadResult.imageUrl;
    }

    if (editingProductId) {
      await api.updateProduct(editingProductId, payload);
      notify('Product updated');
    } else {
      await api.createProduct(payload);
      notify('Product added');
    }

    resetProductForm();
    products = await getProducts();
    renderProducts();
  } catch (err) {
    notify(`Error: ${err.message}`);
  }
}

async function deleteProduct(id) {
  try {
    await api.deleteProduct(id);
    removeProductFromUserLists(id);
    products = await getProducts();
    resetProductForm();
    renderProducts();
    updateBadge();
    notify('Product deleted');
  } catch (err) {
    notify(`Error: ${err.message}`);
  }
}

async function handleDeletion(id, type) {
  try {
    if (type === 'order') {
      await api.deleteOrder(id);
      orders = orders.filter(order => !sameId(order._id || order.id, id));
      notify('Order deleted');
    } else if (type === 'res') {
      await api.deleteReservation(id);
      reservations = reservations.filter(reservation => !sameId(reservation._id || reservation.id, id));
      notify('Reservation deleted');
    }
    renderDashboard();
  } catch (err) {
    notify(`Error: ${err.message}`);
  }
}

async function handleStatusChange(e) {
  const orderSelect = e.target.closest('[data-order-status]');
  const reservationSelect = e.target.closest('[data-reservation-status]');

  try {
    if (orderSelect) {
      const id = orderSelect.dataset.orderStatus;
      const result = await api.updateOrderStatus(id, orderSelect.value);
      const updatedOrder = result?.order || result?.data || result;
      orders = orders.map(order => sameId(order._id || order.id, id) ? updatedOrder : order);
      renderDashboard();
      notify('Order status updated');
    }

    if (reservationSelect) {
      const id = reservationSelect.dataset.reservationStatus;
      const result = await api.updateReservation(id, { status: reservationSelect.value });
      const updatedReservation = result?.reservation || result?.data || result;
      reservations = reservations.map(reservation => sameId(reservation._id || reservation.id, id) ? updatedReservation : reservation);
      renderDashboard();
      notify('Reservation status updated');
    }
  } catch (err) {
    notify(`Error: ${err.message}`);
    renderDashboard();
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const isAllowed = await protect();
  if (!isAllowed) return;

  setupGlobal();

  const session = getSession() || {};
  const welcome = getEl('#adminWelcome');
  if (welcome) welcome.textContent = `Welcome, ${session.name || 'Admin'}`;

  const avatar = getEl('#adminAvatar');
  if (avatar) avatar.src = adminAvatars[session.name] || 'https://cdn-icons-png.flaticon.com/512/3461/3461883.png';

  await loadDashboardData();
  renderDashboard();

  document.addEventListener('click', (e) => {
    const productBtn = e.target.closest('[data-product-id]');
    if (productBtn) {
      const productId = productBtn.dataset.productId;
      const action = productBtn.dataset.productAction;
      if (action === 'edit') startProductEdit(productId);
      if (action === 'delete') deleteProduct(productId);
      return;
    }

    const btn = e.target.closest('[data-id]');
    if (!btn) return;
    const id = btn.dataset.id;
    const type = btn.dataset.type;
    if (type) handleDeletion(id, type);
  });

  document.addEventListener('change', handleStatusChange);

  getEl('#productForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveProductFromForm();
  });

  getEl('#cancelProductEditBtn')?.addEventListener('click', resetProductForm);

  getEl('#clearOrdersBtn')?.addEventListener('click', () => {
    notify('Delete orders one by one to keep backend data safe.');
  });

  getEl('#clearReservationsBtn')?.addEventListener('click', () => {
    notify('Delete reservations one by one to keep backend data safe.');
  });
});
