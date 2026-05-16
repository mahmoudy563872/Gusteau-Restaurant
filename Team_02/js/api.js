'use strict';

const API_BASE_URL = 'http://localhost:5000/api';
const AUTH_TOKEN_KEY = 'gusteau_token';

let currentUserCache = null;

// Outline 5: Functions - Regular function for retrieving auth token
function getToken() {

  // Outline 6: localStorage - Accessing stored data
  return localStorage.getItem(AUTH_TOKEN_KEY) || '';

}

// Outline 5: Functions - Arrow function for saving auth token
function saveToken(token) {

  // Outline 6: localStorage - Persisting data survival across refreshes
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
  
}

// Outline 5: Functions - Responsibility: Clear all user-related data
function clearAuth() {
  // Outline 6: localStorage - Removing data using JSON format logic
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem('gusteau_session');
  localStorage.removeItem('gusteau_favorites');
  currentUserCache = null;
}

// Outline 5: Functions - Responsibilty: Decoding JWT session data
function decodeToken() {
  const token = getToken();
  // Outline 8: Conditional Logic - Check for token presence
  if (!token) return null;

  try {
    // Outline 2: Arrays & Methods - Using split() to handle token strings
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    // Outline 6: localStorage - JSON.parse equivalent for token data
    const decoded = JSON.parse(atob(padded));

    // Outline 8: Conditional Logic - Validate token expiration
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      clearAuth();
      return null;
    }

    // Outline 1: Objects & Classes - Returning modeled user object literal
    return {
      userId: decoded.id,
      name: decoded.name || 'User',
      email: decoded.email || '',
      role: decoded.role || 'user'
    };
  } catch (error) {
    clearAuth();
    return null;
  }
}

function getSession() {
  return currentUserCache || decodeToken();
}

function saveSession(user) {
  if (!user) return;

  currentUserCache = {
    userId: user._id || user.id,
    name: user.name || 'User',
    email: user.email || '',
    role: user.role || 'user'
  };
}

// Outline 5: Functions - Responsibilty: Build URL query strings
function buildQuery(params = {}) {
  // Outline 1: Objects & Classes - Using URLSearchParams class
  const query = new URLSearchParams();

  // Outline 2: Arrays & Array Methods - Using Object.entries() and forEach() to process filters
  Object.entries(params).forEach(([key, value]) => {
    // Outline 8: Conditional Logic - Validate parameter values before adding
    if (value !== undefined && value !== null && value !== '' && value !== 'default') {
      query.set(key, value);
    }
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  let response;

// Outline 9: Error Handling - Wrapped critical fetch logic in try...catch
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });
  } catch (error) {
    throw new Error('Could not connect to the backend. Make sure it is running.');
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401) clearAuth();
    const message = data?.message || data?.error || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

// Outline 1: Objects & Classes - Modeling app data using object literals
function normalizeProduct(item) {
  return {
    id: item._id || item.id,
    _id: item._id || item.id,
    name: item.name || '',
    category: item.category || '',
    price: Number(item.price) || 0,
    rating: Number(item.rating) || 0,
    image: item.image || '',
    description: item.description || '',
    tag: item.tag || '',
    isAvailable: item.isAvailable !== undefined ? item.isAvailable !== false : item.availability !== false,
    availability: item.availability !== undefined ? item.availability !== false : item.isAvailable !== false,
    addedAt: item.addedAt || item.createdAt || new Date().toISOString()
  };
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.readAsDataURL(file);
  });
}

// Outline 5: Functions - Responsibility: Ensuring data structure consistency
function normalizeProductsResponse(data) {
  // Outline 8: Conditional Logic - Handle different API response shapes
  // Outline 2: Arrays & Array Methods - Using Array.isArray() and logical OR
  const list = Array.isArray(data) ? data : (data?.products || data?.favorites || data?.data || []);
  
  // Outline 2: Array Methods - Using map() to transform each product object
  return list.map(normalizeProduct);
}

async function signup(payload) {
  return apiRequest('/auth/signup', { method: 'POST', body: JSON.stringify(payload) });
}

async function login(payload) {
  return apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
}

async function adminLogin(payload) {
  return apiRequest('/admin/login', { method: 'POST', body: JSON.stringify(payload) });
}

async function me() {
  const result = await apiRequest('/auth/me');
  if (result?.user) saveSession(result.user);
  return result;
}

async function logout() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

async function getProducts(params = {}) {
  const data = await apiRequest(`/products${buildQuery(params)}`);
  return normalizeProductsResponse(data);
}

async function getProduct(id) {
  const data = await apiRequest(`/products/${id}`);
  return normalizeProduct(data?.product || data);
}

async function createOrder(payload) {
  return apiRequest('/orders', { method: 'POST', body: JSON.stringify(payload) });
}

async function createReservation(payload) {
  return apiRequest('/reservations', { method: 'POST', body: JSON.stringify(payload) });
}

const api = {
  signup,
  login,
  adminLogin,
  me,
  logout,

  getProducts,
  getProduct,
  createProduct: (payload) => apiRequest('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) => apiRequest(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateProductAvailability: (id, isAvailable) => apiRequest(`/products/${id}/availability`, {
    method: 'PUT',
    body: JSON.stringify({ isAvailable })
  }),
  uploadProductImage: async (file) => {
    const imageData = await fileToDataUrl(file);
    return apiRequest('/products/upload', {
      method: 'POST',
      body: JSON.stringify({ imageData, fileName: file.name })
    });
  },
  deleteProduct: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),

  createOrder,
  getOrders: () => apiRequest('/orders'),
  getMyOrders: () => apiRequest('/orders/my-orders'),
  getOrder: (id) => apiRequest(`/orders/${id}`),
  updateOrderStatus: (id, status) => apiRequest(`/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  }),
  deleteOrder: (id) => apiRequest(`/orders/${id}`, { method: 'DELETE' }),

  createReservation,
  getReservations: () => apiRequest('/reservations'),
  getMyReservations: () => apiRequest('/reservations/my-reservations'),
  getReservation: (id) => apiRequest(`/reservations/${id}`),
  updateReservation: (id, payload) => apiRequest(`/reservations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),
  deleteReservation: (id) => apiRequest(`/reservations/${id}`, { method: 'DELETE' }),

  getUsers: () => apiRequest('/users'),
  updateUserRole: (id, role) => apiRequest(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ role })
  }),
  deleteUser: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),

  getFavorites: () => apiRequest('/auth/favorites'),
  addFavorite: (productId) => apiRequest(`/auth/favorites/${productId}`, { method: 'POST' }),
  removeFavorite: (productId) => apiRequest(`/auth/favorites/${productId}`, { method: 'DELETE' })
};
