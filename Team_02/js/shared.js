'use strict';

/**
 * Gusteau shared UI helpers.
 * Browser storage is limited to JWT token, temporary cart, and theme preference.
 */

const cartKey = 'gusteau_cart';
const themeKey = 'gusteau_theme';

// Outline 2: Arrays & Array Methods - Store and manipulate data in arrays
let favoriteIdsCache = [];

// Outline 5: Functions - Well-named function handling a specific responsibility
const getEl = (sel) => document.querySelector(sel);

// Outline 6: localStorage - Save and restore app data using JSON.stringify() and JSON.parse()
// Outline 6: localStorage - Restoration of data using JSON.parse()
const loadLocal = (key, fallback) => {
  // Outline 9: Error Handling - Wrapping localStorage access in try...catch
  try {
    const data = localStorage.getItem(key);
    // Outline 8: Conditional Logic - Check if data exists before parsing
    return data ? JSON.parse(data) : fallback;
  } catch (err) {
    console.error(`Load Error (${key}):`, err);
    return fallback;
  }
};


// Outline 6: localStorage - Saving data using JSON.stringify()
const saveLocal = (key, val) => {
  // Outline 9: Error Handling - catch potential storage quota errors
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.error(`Save Error (${key}):`, err);
  }
};

// Outline 10: Dynamic UI & User Feedback - Show confirmation messages after actions
// Outline 5: Functions - Responsibility: User notifications
function notify(msg) {
  // Outline 3: DOM Manipulation - Accessing toast element
  const toast = getEl('#toast');
  // Outline 8: Conditional Logic - Ensure element exists before update
  if (toast) {
    // Outline 3: DOM Manipulation - Updating text content dynamically
    toast.textContent = msg;
    toast.classList.add('show');
    // Outline 10: Dynamic UI - Auto-remove feedback after delay
    setTimeout(() => toast.classList.remove('show'), 2600);
  } else {
    console.log(msg);
  }
}

// Outline 8: Conditional Logic & Validation - Ensure user is authenticated
function requireLogin() {
  if (!getToken()) {
    // Outline 10: User Feedback - Error message for missing login
    notify('Please login first.');
    setTimeout(() => window.location.href = 'login.html', 900);
    return false;
  }
  return true;
}

function loadCart() {
  return loadLocal(cartKey, []);
}

function saveCart(cart) {
  saveLocal(cartKey, cart);
}
// 1 =="1" t
// 1==="1" f
// Outline 5: Functions - Responsibility: Comparing IDs safely
function sameId(a, b) {
  // Outline 8: Conditional Logic - String conversion for accurate matching
  return String(a) === String(b);
}

// {_id:1}-->["1
//normalization 

// Outline 2: Array Methods - Using map() to normalize array of IDs
function normalizeFavoriteIds(data) {
  const list = Array.isArray(data) ? data : (data?.favorites || []);
  return list.map((item) => String(item._id || item.id || item));
}


async function refreshFavorites() {
  if (!getToken()) {
    favoriteIdsCache = [];
    return favoriteIdsCache;
  }

  try {
    const result = await api.getFavorites();
    favoriteIdsCache = normalizeFavoriteIds(result);
  } catch (err) {
    console.warn('Favorites API error:', err.message);
    favoriteIdsCache = [];
  }

  return favoriteIdsCache;
}

function loadFavorites() {
  return favoriteIdsCache;
}

function saveFavorites(favorites) {
  favoriteIdsCache = favorites.map((id) => String(id));
}

async function addFavorite(productId) {
  if (!requireLogin()) return false;
  const result = await api.addFavorite(productId);
  favoriteIdsCache = normalizeFavoriteIds(result);
  return true;
}

async function removeFavorite(productId) {
  if (!getToken()) return false;

  const result = await api.removeFavorite(productId);
  favoriteIdsCache = normalizeFavoriteIds(result);
  return true;
}

function removeProductFromUserLists(productId) {
  saveCart(loadCart().filter(item => !sameId(item.id, productId)));
  saveFavorites(loadFavorites().filter(id => !sameId(id, productId)));
}

// Outline 7: Cookies - Use cookies to store user preferences with helper functions
function getCookie(name) {
  return document.cookie.split('; ').find(row => row.startsWith(name + '='))?.split('=')[1] || '';
}

function setCookie(name, value) {
  const d = new Date();
  d.setTime(d.getTime() + (30 * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${value};expires=${d.toUTCString()};path=/`;
}

function initTheme() {
  const btn = getEl('#themeToggle');
  const theme = loadLocal(themeKey, getCookie(themeKey) || 'day');
  document.body.classList.toggle('dark-theme', theme === 'dark');

  const updateIcon = () => {
    // Outline 8: Conditional Logic - Skip if button not found
    if (!btn) return;
    // Outline 3: DOM Manipulation - Checking body classes
    const isDark = document.body.classList.contains('dark-theme');
    // Outline 3: DOM Manipulation - Updating innerHTML with dynamic SVG based on preference
    btn.innerHTML = isDark
      ? `<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg><span class="sr-only">Light Mode</span>`
      : `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z"></path></svg><span class="sr-only">Dark Mode</span>`;
  };

  updateIcon();

  // Outline 4: Event Listeners - Click listener for theme toggle
  btn?.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-theme');
    const newTheme = isDark ? 'dark' : 'day';
    // Outline 6: localStorage - Save preference
    saveLocal(themeKey, newTheme);
    // Outline 7: Cookies - Save preference for survival across refreshes
    setCookie(themeKey, newTheme);
    updateIcon();
    // Outline 10: User Feedback - Show theme update confirmation
    notify(isDark ? 'Dark theme active' : 'Light theme active');
  });
}


// Outline 10: Dynamic UI - Include a live counter summary
function updateBadge() {
  // Outline 3: DOM Manipulation - Accessing badge element
  const badge = getEl('#cartBadge');
  if (badge) {
    const cart = loadCart();

    // Outline 2: Array Methods - Using reduce() for live calculation
    // Outline 3: DOM Manipulation - Updating badge text in real time
    badge.textContent = cart.reduce((s, i) => s + Number(i.quantity || 0), 0);
  }

}

// Outline 5: Functions - Responsibility: Initializing shared UI components
function setupGlobal() {
  initTheme();
  updateBadge();

  // Outline 4: Event Listeners - Responsive nav toggle listener
  const navToggle = getEl('#navToggle');
  const mainNav = getEl('#mainNav');
  navToggle?.addEventListener('click', () => mainNav?.classList.toggle('open'));

  // Outline 2: Array Methods - Using forEach() to set active link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach(a => {
    // Outline 8: Conditional Logic - Match URL path to nav link
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  const session = getSession();
  if (session) {
    getEl('#loginNav')?.classList.add('hidden');
    getEl('#logoutBtn')?.classList.remove('hidden');
  } else {
    getEl('#loginNav')?.classList.remove('hidden');
    getEl('#logoutBtn')?.classList.add('hidden');
  }

  getEl('#logoutBtn')?.addEventListener('click', async () => {
    try {
      if (getToken()) await api.logout();
    } catch (err) {
      console.warn('Logout API error:', err.message);
    } finally {
      clearAuth();
      window.location.href = 'index.html';
    }
  });
}
