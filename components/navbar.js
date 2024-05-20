export function initNavbar() {
  const navContainer = document.getElementById('navbar');
  if (!navContainer) return;

  const token = localStorage.getItem('token');
  const userEmail = localStorage.getItem('userEmail');
  const currentPath = window.location.pathname.toLowerCase();

  const isShop = currentPath.includes('/productpage/');
  const isSupport = currentPath.includes('/support/');
  const isAbout = currentPath.includes('/aboutus/');
  const isCatalogue = currentPath.includes('/catalogue/');

  navContainer.innerHTML = `
    <header class="navbar-wrapper">
      <div class="navbar-content">
        <div class="logo">
          <a href="/index.html" aria-label="ARCHADIA Home">
            <img src="/assets/archadia-logo.svg" alt="ARCHADIA">
          </a>
        </div>

        <button class="hamburger" id="hamburger" aria-label="Toggle navigation menu" aria-expanded="false">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav class="navigation" id="nav-menu" aria-label="Primary navigation">
          <div class="dropdown" data-dropdown>
            <button class="list-ele ${isCatalogue ? 'active' : ''}" id="drop-down" type="button" aria-expanded="false">
              Products <i class="fa-solid fa-angle-down fa-xs" id="drop-arrow"></i>
            </button>
            <div class="dropdown-menu">
              <a class="drop-item" href="/Catalogue/keyboard.html">Keyboards</a>
              <a class="drop-item" href="/Catalogue/mouse.html">Mice</a>
              <a class="drop-item" href="/Catalogue/headset.html">Headsets</a>
            </div>
          </div>
          <a class="list-ele ${isShop ? 'active' : ''}" href="/ProductPage/productpage.html">Shop</a>
          <a class="list-ele ${isSupport ? 'active' : ''}" href="/Support/support.html">Support</a>
          <a class="list-ele ${isAbout ? 'active' : ''}" href="/AboutUs/aboutus.html">About Us</a>
        </nav>

        <div class="nav-actions">
          <a href="/cart/cart.html" class="cart-icon" aria-label="Shopping Cart">
            <i class="fa-solid fa-shopping-cart"></i>
            <span class="cart-badge empty" id="cart-badge">0</span>
          </a>

          <div class="user-menu">
            ${token ? `
              <button class="user-btn" id="user-btn" type="button" aria-label="Account menu" aria-expanded="false">
                <i class="fa-solid fa-user-check"></i>
              </button>
              <div class="user-dropdown" id="user-dropdown">
                <div class="user-email">${userEmail || 'Signed in'}</div>
                <a href="/ProductPage/productpage.html" class="dropdown-item">Browse Shop</a>
                <a href="/cart/cart.html" class="dropdown-item">View Cart</a>
                <button class="dropdown-item logout-btn" id="logout-btn" type="button">Logout</button>
              </div>
            ` : `
              <a href="/Login/login.html" class="user-link" aria-label="Login or Sign Up">
                <i class="fa-solid fa-user"></i>
              </a>
            `}
          </div>
        </div>
      </div>
    </header>
  `;

  updateCartBadge();
  setupEventListeners();

  if (token) {
    setupUserMenuDropdown();
  }
}

export function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const badge = document.getElementById('cart-badge');
  if (badge) {
    const count = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
    badge.textContent = count;
    badge.classList.toggle('empty', count === 0);
  }
}

function setupEventListeners() {
  const dropdown = document.querySelector('[data-dropdown]');
  const dropdownBtn = document.getElementById('drop-down');

  if (dropdown && dropdownBtn) {
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dropdown.classList.toggle('open');
      dropdownBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-dropdown]')) {
        dropdown.classList.remove('open');
        dropdownBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const active = navMenu.classList.toggle('active');
      hamburger.classList.toggle('active', active);
      hamburger.setAttribute('aria-expanded', String(active));
    });
  }
}

function setupUserMenuDropdown() {
  const userBtn = document.getElementById('user-btn');
  const userDropdown = document.getElementById('user-dropdown');
  const logoutBtn = document.getElementById('logout-btn');

  if (userBtn && userDropdown) {
    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = userDropdown.classList.toggle('active');
      userBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.user-menu')) {
        userDropdown.classList.remove('active');
        userBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('userEmail');
      window.location.href = '/index.html';
    });
  }
}

export function updateCartBadgeOnChange() {
  updateCartBadge();
}

document.addEventListener('cartUpdated', updateCartBadge);
window.addEventListener('storage', (e) => {
  if (e.key === 'cart') updateCartBadge();
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavbar);
} else {
  initNavbar();
}
