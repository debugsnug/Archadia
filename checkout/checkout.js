const SHIPPING_COST = 150;
const TAX_RATE = 0.18;

function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function showAlert(message, type = 'error') {
  const alertEl = document.getElementById('checkout-alert');
  if (!alertEl) return;
  alertEl.className = `checkout-alert ${type}`;
  alertEl.innerHTML = message;
  alertEl.hidden = false;
  alertEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearAlert() {
  const alertEl = document.getElementById('checkout-alert');
  if (alertEl) alertEl.hidden = true;
}

function checkEmptyCart() {
  const cart = getCart();
  if (cart.length === 0) {
    const checkoutContent = document.querySelector('.checkout-content');
    checkoutContent.innerHTML = `
      <div class="empty-checkout">
        <i class="fa-solid fa-cart-shopping"></i>
        <h1>Your Cart is Empty</h1>
        <p>Add some gaming gear to your cart before checking out.</p>
        <a href="/ProductPage/productpage.html" class="place-order-btn" style="display:inline-block;width:auto;text-decoration:none;margin-top:16px;">Browse Shop</a>
      </div>
    `;
    return true;
  }
  return false;
}

function checkAuthBanner() {
  const token = localStorage.getItem('token');
  const userEmail = localStorage.getItem('userEmail');
  const emailInput = document.getElementById('email');

  if (userEmail && emailInput && !emailInput.value) {
    emailInput.value = userEmail;
  }

  if (!token) {
    showAlert(
      `<i class="fa-solid fa-lock"></i> Please <a href="/Login/login.html?redirect=/checkout/checkout.html" style="color:#fff;text-decoration:underline;font-weight:700;">sign in or create an account</a> to complete your order.`,
      'warning'
    );
  }
}

function renderSummary() {
  const cart = getCart();
  const itemsContainer = document.getElementById('summary-items');
  if (!itemsContainer) return;

  itemsContainer.innerHTML = cart.map(item => `
    <div class="summary-item">
      <span>${item.name} × ${item.qty}</span>
      <span>₹${(item.price * item.qty).toLocaleString('en-IN')}</span>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const shipping = cart.length > 0 ? SHIPPING_COST : 0;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shipping + tax;

  document.getElementById('summary-subtotal').textContent = '₹' + subtotal.toLocaleString('en-IN');
  document.getElementById('summary-tax').textContent = '₹' + tax.toLocaleString('en-IN');
  document.getElementById('summary-total').textContent = '₹' + total.toLocaleString('en-IN');
}

function updatePaymentRequiredFields(method) {
  const cardFields = ['cardName', 'cardNumber', 'expiry', 'cvv'];
  const upiField = document.getElementById('upiId');
  const bankField = document.getElementById('bank');

  cardFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.required = (method === 'card');
  });

  if (upiField) upiField.required = (method === 'upi');
  if (bankField) bankField.required = (method === 'netbanking');
}

function setupPaymentMethodToggle() {
  const paymentMethods = document.querySelectorAll('input[name="payment"]');

  paymentMethods.forEach(method => {
    method.addEventListener('change', (e) => {
      const value = e.target.value;
      document.getElementById('card-section').style.display = value === 'card' ? 'block' : 'none';
      document.getElementById('upi-section').style.display = value === 'upi' ? 'block' : 'none';
      document.getElementById('netbanking-section').style.display = value === 'netbanking' ? 'block' : 'none';
      updatePaymentRequiredFields(value);
    });
  });

  updatePaymentRequiredFields('card');
}

function formatCardNumber(value) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})/g, '$1 ').trim();
}

function formatExpiry(value) {
  const cleaned = value.replace(/\D/g, '').slice(0, 4);
  if (cleaned.length >= 2) {
    return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
  }
  return cleaned;
}

function setupCardInputFormatting() {
  const cardNumber = document.getElementById('cardNumber');
  const expiry = document.getElementById('expiry');

  cardNumber?.addEventListener('input', (e) => {
    e.target.value = formatCardNumber(e.target.value);
  });

  expiry?.addEventListener('input', (e) => {
    e.target.value = formatExpiry(e.target.value);
  });
}

async function submitOrder(e) {
  e.preventDefault();
  clearAlert();

  const cart = getCart();
  if (cart.length === 0) {
    showAlert('Your cart is empty.');
    return;
  }

  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/Login/login.html?redirect=/checkout/checkout.html';
    return;
  }

  const submitBtn = document.querySelector('.place-order-btn');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Processing Order...';

  const formData = new FormData(document.getElementById('checkout-form'));
  const shippingAddress = {
    email: formData.get('email'),
    phone: formData.get('phone'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    address: formData.get('address'),
    city: formData.get('city'),
    state: formData.get('state'),
    zip: formData.get('zip'),
    country: formData.get('country')
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + SHIPPING_COST + tax;

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        items: cart,
        shippingAddress,
        total
      })
    });

    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userEmail');
        throw new Error('Your session expired. Please sign in again.');
      }
      throw new Error(result.error || 'Failed to place order');
    }

    localStorage.removeItem('cart');
    document.dispatchEvent(new CustomEvent('cartUpdated'));
    showOrderConfirmation(result.order);
  } catch (error) {
    showAlert(error.message);
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

function showOrderConfirmation(order) {
  const checkoutContent = document.querySelector('.checkout-content');
  checkoutContent.innerHTML = `
    <div class="confirmation-message">
      <div class="confirmation-icon">
        <i class="fa-solid fa-circle-check"></i>
      </div>
      <h1>Order Confirmed!</h1>
      <p>Thank you for your purchase. Your order has been recorded.</p>

      <div class="order-details">
        <div class="detail-row">
          <span>Order ID:</span>
          <span class="order-id">${order.id}</span>
        </div>
        <div class="detail-row">
          <span>Total Amount:</span>
          <span>₹${order.total.toLocaleString('en-IN')}</span>
        </div>
        <div class="detail-row">
          <span>Status:</span>
          <span class="status-confirmed">${order.status}</span>
        </div>
        <div class="detail-row">
          <span>Delivery Address:</span>
          <span>${order.shippingAddress.address}, ${order.shippingAddress.city}</span>
        </div>
      </div>

      <div class="confirmation-actions">
        <a href="/ProductPage/productpage.html" class="continue-btn">Continue Shopping</a>
        <a href="/index.html" class="home-btn">Back to Home</a>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  if (checkEmptyCart()) return;
  renderSummary();
  checkAuthBanner();
  setupPaymentMethodToggle();
  setupCardInputFormatting();
  document.getElementById('checkout-form')?.addEventListener('submit', submitOrder);
});
