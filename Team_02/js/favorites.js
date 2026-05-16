'use strict';

let products = [];

// Outline 5: Functions - Responsibility: Creating a food product card
// Outline 3: DOM Manipulation - Dynamically create elements
function makeFoodCard(food) {
  const card = document.createElement('article');
  card.className = 'food-card';
  // Outline 3: DOM Manipulation - Setting structured innerHTML
  card.innerHTML = `
    <div class="food-image-wrap"><img src="${food.image}" alt="${food.name}"></div>
    <div class="food-card-content">
      <div class="food-meta"><span>${food.category}</span><span>${food.rating.toFixed(1)}</span></div>
      <div class="food-title-row"><h3>${food.name}</h3><span class="food-price">${food.price} EGP</span></div>
      <p>${food.description}</p>
      <div class="card-actions">
        <button class="primary-btn" data-id="${food.id}" data-action="add">Add to Cart</button>
        <button class="icon-btn fav-btn is-active" data-id="${food.id}" data-action="fav">
          <svg aria-hidden="true" viewBox="0 0 24 24" class="heart-icon is-filled"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"></path></svg>
        </button>
      </div>
    </div>
  `;
  return card;
}

// Outline 5: Functions - Responsibility: Rendering the favorite items grid
// Outline 3: DOM Manipulation - Content changes happen without reloading page
function renderFavorites() {
  const grid = getEl('#favoritesGrid');
  if (!grid) return;

  const favIds = loadFavorites();
  // Outline 2: Array Methods - Using filter() and some() to find specific items
  const favItems = products.filter(i => favIds.some(id => sameId(id, i.id)));

  // Outline 8: Conditional Logic - Handling empty state with dynamic HTML
  grid.innerHTML = favItems.length === 0
    ? '<div class="empty-msg"><h3>No favorite items yet.</h3><p>Browse the menu and heart your top picks!</p></div>'
    : '';

  // Outline 2: Array Methods - Using forEach() to append elements
  favItems.forEach(i => grid.appendChild(makeFoodCard(i)));
}

async function handleAction(e) {
  const btn = e.target.closest('[data-id]');
  if (!btn) return;

  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'add') {
    const cart = loadCart();
    const item = cart.find(i => sameId(i.id, id));
    item ? item.quantity++ : cart.push({ id, quantity: 1 });
    saveCart(cart);
    updateBadge();
    notify('Added to cart!');
  } else if (action === 'fav') {
    try {
      await removeFavorite(id);
      renderFavorites();
      notify('Removed from favorites');
    } catch (err) {
      notify(`Error: ${err.message}`);
    }
  }
}

// Outline 5: Functions - Logic encapsulated in a reusable function
function sameId(a, b) {
  return String(a) === String(b);
}

document.addEventListener('DOMContentLoaded', async () => {
  setupGlobal();

  try {
    products = await getProducts();
    await refreshFavorites();
  } catch (err) {
    notify(`Error: ${err.message}`);
    products = [];
  }

  renderFavorites();
  document.addEventListener('click', handleAction);
});
