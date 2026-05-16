'use strict';

let products = [];

// Outline 5: Functions - Responsibility: Creating a food menu card
// Outline 3: DOM Manipulation - Dynamically create elements
function makeFoodCard(food) {
  const favs = loadFavorites();
  // Outline 2: Array Methods - Using some() to check for favorite status
  const isFav = favs.some(id => sameId(id, food.id));

  const card = document.createElement('article');
  card.className = 'food-card';
  // Outline 3: DOM Manipulation - Setting dynamic innerHTML with food data
  card.innerHTML = `
    <div class="food-image-wrap"><img src="${food.image}" alt="${food.name}"></div>
    <div class="food-card-content">
      <div class="food-meta"><span>${food.category}</span><span>${food.rating.toFixed(1)}</span></div>
      <div class="food-title-row"><h3>${food.name}</h3><span class="food-price">${food.price} EGP</span></div>
      <p>${food.description}</p>
      <div class="card-actions">
        <button class="primary-btn" data-id="${food.id}" data-action="cart">Add to Cart</button>
        <button class="icon-btn fav-btn ${isFav ? 'is-active' : ''}" data-id="${food.id}" data-action="fav">
          <svg aria-hidden="true" viewBox="0 0 24 24" class="heart-icon ${isFav ? 'is-filled' : ''}"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"></path></svg>
        </button>
      </div>
    </div>
  `;
  return card;
}

// Outline 5: Functions - Responsibility: Handling user actions on menu items
// Outline 9: Error Handling - Wrapped in try...catch for API calls
async function handleAction(e) {
  const btn = e.target.closest('[data-id]');
  if (!btn) return;

  const id = btn.dataset.id;
  const action = btn.dataset.action;

  // Outline 8: Conditional Logic - Determine which action to perform
  if (action === 'cart') {
    const cart = loadCart();
    // Outline 2: Array Methods - Using find() to check for existing cart item
    const item = cart.find(i => sameId(i.id, id));
    item ? item.quantity++ : cart.push({ id, quantity: 1 });
    saveCart(cart);
    updateBadge();
    // Outline 10: User Feedback - Show confirmation message
    notify('Added to cart!');
  } else if (action === 'fav') {
    const favs = loadFavorites();
    const isFav = favs.some(f => sameId(f, id));
    const svg = btn.querySelector('svg');

    try {
      if (isFav) {
        await removeFavorite(id);
        // Outline 3: DOM Manipulation - Toggling CSS classes
        btn.classList.remove('is-active');
        svg?.classList.remove('is-filled');
        notify('Removed from favorites');
      } else if (await addFavorite(id)) {
        btn.classList.add('is-active');
        svg?.classList.add('is-filled');
        notify('Added to favorites!');
      }
    } catch (err) {
      notify(`Error: ${err.message}`);
    }
  }
}

function renderMenu() {
  const grid = getEl('#menuGrid');
  if (!grid) return;

  const search = (getEl('#searchInput')?.value || '').toLowerCase();
  const cat = getEl('#categoryFilter')?.value || 'all';
  const sort = getEl('#sortSelect')?.value || '';


  // Outline 2: Array Methods - Using filter() to search and categorize data
  let filtered = products.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search);
    const matchCat = cat === 'all' || item.category === cat;
    return matchSearch && matchCat;
  });

  if (sort === 'priceLow') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'priceHigh') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'ratingHigh') filtered.sort((a, b) => b.rating - a.rating);

  grid.innerHTML = filtered.length ? '' : '<div class="empty-msg"><h3>No meals found.</h3></div>';
  filtered.forEach(item => grid.appendChild(makeFoodCard(item)));

  const counter = getEl('#menuCount');
  if (counter) counter.textContent = `${filtered.length} meals found`;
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

  const catSelect = getEl('#categoryFilter');
  if (catSelect) {
    const categories = [...new Set(products.map(i => i.category).filter(Boolean))];
    categories.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      catSelect.appendChild(opt);
    });
  }

  renderMenu();

  ['searchInput', 'categoryFilter', 'sortSelect'].forEach(id => {
    getEl(`#${id}`)?.addEventListener('input', renderMenu);
  });

  document.addEventListener('click', handleAction);
});
