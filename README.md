# ARCHADIA — Gaming Peripherals E-Commerce

A full-stack e-commerce web application for precision gaming peripherals (mice, mechanical keyboards, and surround headsets), built with Node.js, Express, and vanilla HTML/CSS/JavaScript.

## Features

- **Product Catalog & Quick View**: Filter by category (`Mouse`, `Keyboard`, `Headset`), sort by price or rating, and inspect full product specifications in a modal.
- **Shopping Cart**: Add items, adjust quantities, remove products, and view live subtotal, shipping, and tax calculations persisted in `localStorage`.
- **Authenticated Checkout**: JWT-protected order placement with shipping validation, payment method toggling (Card, UPI, Net Banking), and order confirmation.
- **User Accounts**: Registration and login backed by `bcryptjs` password hashing and `jsonwebtoken` (JWT) sessions.
- **Responsive Design**: Shared sticky navbar with mobile hamburger menu, unified dark tactical theme, and consistent branding across all pages.

## Tech Stack

- **Backend**: Node.js, Express, `bcryptjs`, `jsonwebtoken`, `uuid`
- **Frontend**: HTML5, CSS3 (custom properties), ES Modules (vanilla JavaScript)
- **Storage**: JSON data files (`data/products.json`, `data/users.json`, `data/orders.json`)

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `JWT_SECRET` in `.env` with a strong secret before deploying to production.

3. **Run the server**
   ```bash
   npm start
   ```
   For development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Visit `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new user and return a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return a JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/products` | Public | List products (supports `?category=` and `?sort=`) |
| `GET` | `/api/products/:id` | Public | Get a single product by ID |
| `POST` | `/api/orders` | Bearer JWT | Create a new order |
| `GET` | `/api/orders` | Bearer JWT | List orders for the authenticated user |
