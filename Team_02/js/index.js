'use strict';

let products = [];

// Outline 5: Functions - Responsibility: Creating a food product card
// Outline 3: DOM Manipulation - Dynamically create elements using JavaScript
function createCard(food) {
  const favs = loadFavorites();
  // Outline 2: Array Methods - Using some() to check for existing ID
  const isFav = favs.some(id => sameId(id, food.id));

  // Outline 3: DOM Manipulation - Create article element
  const card = document.createElement('article');
  card.className = 'food-card';
  // Outline 3: DOM Manipulation - Setting innerHTML with template literals
  card.innerHTML = `
    <div class="food-image-wrap"><img src="${food.image}" alt="${food.name}"></div>
    <div class="food-card-content">
      <div class="food-meta"><span>${food.category}</span><span>${food.rating.toFixed(1)}</span></div>
      <div class="food-title-row"><h3>${food.name}</h3><span class="food-price">${food.price} EGP</span></div>
      <p>${food.description}</p>
      <div class="card-actions">
        <button class="primary-btn" data-id="${food.id}" data-action="add">Add to Cart</button>
        <button class="icon-btn fav-btn ${isFav ? 'is-active' : ''}" data-id="${food.id}" data-action="fav">
          <svg aria-hidden="true" viewBox="0 0 24 24" class="heart-icon ${isFav ? 'is-filled' : ''}"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"></path></svg>
        </button>
      </div>
    </div>
  `;
  return card;
}
//add
function handleCart(id) {
  const cart = loadCart();
  const item = cart.find(i => sameId(i.id, id));
  item ? item.quantity++ : cart.push({ id, quantity: 1 }); 
  saveCart(cart);
  updateBadge();
  notify('Added to cart!');
}
//add fav
async function handleFav(id, btn) {
  const favs = loadFavorites();
  const isFav = favs.some(f => sameId(f, id));
  const svg = btn.querySelector('svg');

  try {
    if (isFav) {
      await removeFavorite(id);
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

const floatingFoodImages = [
  'assets/pizza.png',
  'assets/hamburger_icon.png',
  'assets/ramen.png',
  'assets/french-fries.png',
  'assets/fried-chicken.png',
  'assets/hamburger_icon.png'
];

function addFloatingFoodImage() {
  const heroArea = getEl('.hero-mousy');
  if (!heroArea) return;

  const foodImage = document.createElement('div');
  const randomImage = floatingFoodImages[Math.floor(Math.random() * floatingFoodImages.length)];
  foodImage.className = 'floating-food';
  foodImage.style.backgroundImage = `url('${randomImage}')`;
  foodImage.style.left = `${Math.random() * 70 + 20}%`;
  foodImage.style.width = `${65 + Math.random() * 30}px`;
  foodImage.style.height = foodImage.style.width;
  foodImage.style.animationDuration = `${11 + Math.random() * 12}s`;
  foodImage.style.animationDelay = `-${Math.random() * 10}s`;

  heroArea.appendChild(foodImage);
  setTimeout(() => foodImage.remove(), 32000);
}

function startFoodAnimation() {
  setInterval(addFloatingFoodImage, 850);
  for (let i = 0; i < 8; i += 1) setTimeout(addFloatingFoodImage, i * 300);
}

// Outline 5: Functions - Responsibility: Rendering the home page sections
// Outline 3: DOM Manipulation - Content changes happen without reloading page
function renderHome() {
  const popGrid = getEl('#popularGrid');
  const recentGrid = getEl('#recentGrid');

  // Outline 8: Conditional Logic - Check for grid presence
  if (popGrid) {
    // Outline 2: Array Methods - Using filter() to find specific tags
    const popular = products.filter(i => i.tag === 'Popular').slice(0, 4);
    // Outline 8: Conditional Logic - Handling empty data states
    if (products.length > 0 && popular.length === 0) {
      // Outline 3: DOM Manipulation - Updating innerHTML dynamically
      popGrid.innerHTML = '<div class="empty-msg"><p>No products marked as "Popular" found.</p></div>';
    } else if (products.length === 0) {
      popGrid.innerHTML = '<div class="empty-msg"><p>No products available.</p></div>';
    } else {
      popGrid.innerHTML = '';
      // Outline 2: Array Methods - Using forEach() to append elements
      popular.forEach(i => popGrid.appendChild(createCard(i)));
    }
  }

  if (recentGrid) {
    if (products.length === 0) {
      recentGrid.innerHTML = '<div class="empty-msg"><p>No products available.</p></div>';
    } else {
      recentGrid.innerHTML = '';
      // Outline 2: Array Methods - Using spread operator and sort() method
      const recent = [...products]
        .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))
        .slice(0, 4);
      recent.forEach(i => recentGrid.appendChild(createCard(i)));
    }
  }
}

// Outline 4: Event Listeners - Listen for DOM ready
document.addEventListener('DOMContentLoaded', async () => {
  console.log('--- Gusteau Home Page Script Started ---');
  setupGlobal();
  startFoodAnimation();
  
  const popGrid = getEl('#popularGrid');
  const recentGrid = getEl('#recentGrid');
  
  // Outline 3: DOM Manipulation - Showing loading feedback
  if (popGrid) popGrid.innerHTML = '<div class="loading-msg"><p>Loading popular dishes...</p></div>';
  if (recentGrid) recentGrid.innerHTML = '<div class="loading-msg"><p>Loading recent arrivals...</p></div>';

  // Outline 9: Error Handling - Wrapping critical API logic
  try {
    console.log('Fetching from:', API_BASE_URL + '/products');
    products = await getProducts();
    console.log('Data received:', products);
    
    // Outline 8: Conditional Logic & Validation - Validate data format
    if (!Array.isArray(products)) {
      throw new Error('Received data is not an array.');
    }

    await refreshFavorites();
    renderHome();
    console.log('--- Home Page Rendered Successfully ---');
  } catch (err) {
    console.error('CRITICAL ERROR:', err);
    // Outline 10: User Feedback - Show error messages in the UI
    if (popGrid) popGrid.innerHTML = `<div class="error-msg"><p>Error: ${err.message}</p></div>`;
    // Outline 10: User Feedback - Toast notification for connection issues
    notify(`Error: ${err.message}`);
  }

  // Outline 4: Event Listeners - Global click delegation for actions
  document.addEventListener('click', (e) => {
    // Outline 5: Regular Functions - Logic handling specific responsibilities
    const btn = e.target.closest('[data-id]');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    // Outline 8: Conditional Logic - Handle different actions
    action === 'add' ? handleCart(id) : handleFav(id, btn);
  });
});
