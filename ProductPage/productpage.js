let allProducts = [];
let filteredProducts = [];

async function loadProducts() {
  const grid = document.getElementById('products-grid');
  grid.innerHTML = '<div class="loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading products...</div>';

  try {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');

    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('Failed to load products');

    allProducts = await response.json();

    if (category) {
      const matchingRadio = document.querySelector(`input[name="category"][value="${CSS.escape(category)}"]`);
      if (matchingRadio) {
        matchingRadio.checked = true;
      }
    }

    renderProducts();
  } catch (error) {
    console.error('Error loading products:', error);
    document.getElementById('results-count').textContent = 'Error loading catalog';
    grid.innerHTML = `
      <div class="error">
        <p>Unable to load products right now. Please check your connection and try again.</p>
        <button class="retry-btn" id="retry-load-btn" type="button">Retry</button>
      </div>
    `;
    document.getElementById('retry-load-btn')?.addEventListener('click', loadProducts);
  }
}

function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function addToCart(product) {
  if (product.stock <= 0) return;

  const cart = getCart();
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    existingItem.qty++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }

  localStorage.setItem('cart', JSON.stringify(cart));
  document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { cart } }));
  showCartNotification(`${product.name} added to cart!`);
}

function showCartNotification(message) {
  document.querySelectorAll('.cart-notification').forEach(el => el.remove());

  const notification = document.createElement('div');
  notification.className = 'cart-notification';
  notification.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
  document.body.appendChild(notification);

  requestAnimationFrame(() => notification.classList.add('show'));

  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 2200);
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  const resultsCount = document.getElementById('results-count');
  const checkedRadio = document.querySelector('input[name="category"]:checked');
  const selectedCategory = checkedRadio ? checkedRadio.value : '';
  const sortBy = document.getElementById('sort-select').value;

  filteredProducts = allProducts.filter(product => {
    if (selectedCategory) {
      return product.category.toLowerCase() === selectedCategory.toLowerCase();
    }
    return true;
  });

  if (sortBy === 'price-low') {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-high') {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  }

  resultsCount.textContent = `Showing ${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'}`;

  if (filteredProducts.length === 0) {
    grid.innerHTML = '<div class="no-products"><p>No products match the selected filter.</p></div>';
    return;
  }

  grid.innerHTML = filteredProducts.map(product => {
    const discountPct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    const inStock = product.stock > 0;
    return `
      <article class="product-card">
        <div class="product-image-container" data-view-id="${product.id}">
          <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
          ${discountPct > 0 ? `<span class="discount-badge">-${discountPct}%</span>` : ''}
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3><button type="button" class="product-title-btn" data-view-id="${product.id}">${product.name}</button></h3>
          <p class="description">${product.description}</p>
          <div class="product-meta">
            <div class="rating">
              <span class="stars" aria-label="Rated ${product.rating} out of 5">${'★'.repeat(Math.floor(product.rating))}</span>
              <span class="rating-value">${product.rating}</span>
              <span class="reviews">(${product.reviews})</span>
            </div>
            <div class="stock">
              ${inStock ? '<span class="in-stock">In Stock</span>' : '<span class="out-of-stock">Out of Stock</span>'}
            </div>
          </div>
          <div class="product-footer">
            <div class="price">
              <span class="current-price">₹${product.price.toLocaleString('en-IN')}</span>
              ${product.originalPrice > product.price ? `<span class="original-price">₹${product.originalPrice.toLocaleString('en-IN')}</span>` : ''}
            </div>
            <div class="card-actions">
              <button type="button" class="specs-btn" data-view-id="${product.id}">Specs</button>
              <button type="button" class="add-to-cart-btn" data-id="${product.id}" ${inStock ? '' : 'disabled'}>
                <i class="fa-solid fa-cart-plus"></i> ${inStock ? 'Add to Cart' : 'Sold Out'}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  attachEventListeners();
}

function openProductModal(product) {
  const modal = document.getElementById('product-modal');
  const modalBody = document.getElementById('modal-body');
  const inStock = product.stock > 0;

  modalBody.innerHTML = `
    <div class="modal-grid">
      <div class="modal-image">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="modal-details">
        <span class="product-category">${product.category}</span>
        <h2 id="modal-title">${product.name}</h2>
        <p class="modal-desc">${product.description}</p>
        <div class="modal-price">
          <span class="current-price">₹${product.price.toLocaleString('en-IN')}</span>
          ${product.originalPrice > product.price ? `<span class="original-price">₹${product.originalPrice.toLocaleString('en-IN')}</span>` : ''}
        </div>
        ${Array.isArray(product.specs) && product.specs.length > 0 ? `
          <div class="modal-specs">
            <h4>Key Specifications</h4>
            <ul>
              ${product.specs.map(s => `<li><i class="fa-solid fa-check"></i> ${s}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        <div class="modal-actions">
          <button type="button" class="add-to-cart-btn modal-add-btn" data-id="${product.id}" ${inStock ? '' : 'disabled'}>
            <i class="fa-solid fa-cart-plus"></i> ${inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </div>
  `;

  modal.hidden = false;
  document.body.style.overflow = 'hidden';

  modalBody.querySelector('.modal-add-btn')?.addEventListener('click', () => {
    addToCart(product);
    closeProductModal();
  });
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  modal.hidden = true;
  document.body.style.overflow = '';
}

function attachEventListeners() {
  document.querySelectorAll('.add-to-cart-btn[data-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.currentTarget.dataset.id;
      const product = allProducts.find(p => p.id === productId);
      if (product) addToCart(product);
    });
  });

  document.querySelectorAll('[data-view-id]').forEach(el => {
    el.addEventListener('click', (e) => {
      const productId = e.currentTarget.dataset.viewId;
      const product = allProducts.find(p => p.id === productId);
      if (product) openProductModal(product);
    });
  });
}

function setupFilters() {
  document.querySelectorAll('input[name="category"]').forEach(radio => {
    radio.addEventListener('change', renderProducts);
  });

  document.getElementById('sort-select').addEventListener('change', renderProducts);

  const modal = document.getElementById('product-modal');
  document.getElementById('modal-close')?.addEventListener('click', closeProductModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeProductModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeProductModal();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  setupFilters();
});
