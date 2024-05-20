const SHIPPING_COST = 150;
const TAX_RATE = 0.18;

function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateSummary();
  renderCart();
  dispatchUpdateEvent();
}

function renderCart() {
  const cart = getCart();
  const itemsContainer = document.getElementById('cart-items');
  const emptyMessage = document.getElementById('empty-message');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (cart.length === 0) {
    itemsContainer.innerHTML = '';
    emptyMessage.style.display = 'flex';
    checkoutBtn.disabled = true;
    return;
  }

  emptyMessage.style.display = 'none';
  checkoutBtn.disabled = false;

  itemsContainer.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div class="item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="item-details">
        <h3>${item.name}</h3>
        <p class="item-price">₹${item.price.toLocaleString('en-IN')}</p>
      </div>
      <div class="item-quantity">
        <button class="qty-btn" data-action="decrease" data-index="${idx}">-</button>
        <input type="number" class="qty-input" value="${item.qty}" min="1" data-index="${idx}">
        <button class="qty-btn" data-action="increase" data-index="${idx}">+</button>
      </div>
      <div class="item-subtotal">
        ₹${(item.price * item.qty).toLocaleString('en-IN')}
      </div>
      <button class="remove-btn" data-index="${idx}">
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>
  `).join('');

  attachEventListeners();
}

function attachEventListeners() {
  document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.dataset.index, 10);
      const action = e.currentTarget.dataset.action;
      updateQuantity(idx, action);
    });
  });

  document.querySelectorAll('.qty-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = parseInt(e.currentTarget.dataset.index, 10);
      const qty = Math.max(1, parseInt(e.currentTarget.value, 10) || 1);
      const cart = getCart();
      if (cart[idx]) {
        cart[idx].qty = qty;
        saveCart(cart);
      }
    });
  });

  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.dataset.index, 10);
      removeItem(idx);
    });
  });
}

function updateQuantity(idx, action) {
  const cart = getCart();
  if (action === 'increase') {
    cart[idx].qty++;
  } else if (action === 'decrease' && cart[idx].qty > 1) {
    cart[idx].qty--;
  }
  saveCart(cart);
}

function removeItem(idx) {
  const cart = getCart();
  cart.splice(idx, 1);
  saveCart(cart);
}

function updateSummary() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const shipping = cart.length > 0 ? SHIPPING_COST : 0;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shipping + tax;

  document.getElementById('subtotal').textContent = '₹' + subtotal.toLocaleString('en-IN');
  document.getElementById('shipping').textContent = '₹' + shipping.toLocaleString('en-IN');
  document.getElementById('tax').textContent = '₹' + tax.toLocaleString('en-IN');
  document.getElementById('total').textContent = '₹' + total.toLocaleString('en-IN');
}

function dispatchUpdateEvent() {
  document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { cart: getCart() } }));
}

document.getElementById('checkout-btn').addEventListener('click', () => {
  const cart = getCart();
  if (cart.length > 0) {
    window.location.href = '/checkout/checkout.html';
  }
});

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  updateSummary();
});
