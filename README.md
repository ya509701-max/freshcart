# FreshCart – React E-Commerce

Vite + React + Tailwind CSS v4 + Axios + React Router + React Hot Toast, connected to the real Route E-Commerce API.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
```

Requires Node 18+ (Node 20+ recommended). API URLs are in `.env`
(`VITE_API_V1_URL`, `VITE_API_V2_URL`). Restart `npm run dev` after editing it.

## Features (all use the live API)

- **Auth:** register, login, forgot password -> verify reset code -> reset password, change password,
  update profile, token verification on load, persistent session, protected routes, auto-logout on invalid token.
- **Catalog:** home (hero, categories, featured, special offers, brands), products with search / category / brand /
  price filters, sorting and pagination (state kept in the URL), product details with gallery, related products
  and reviews, categories (+ subcategories), brands.
- **Cart (API v2):** add, update quantity, remove, clear, coupon.
- **Wishlist:** add / remove from any card, wishlist page, "move to cart".
- **Addresses:** list, add, remove; reusable in checkout.
- **Checkout:** cash on delivery (v2) and Stripe online payment (redirects to Stripe and returns to `/allorders`).
- **Orders:** the user's orders with items, totals, payment and delivery status.
- **Reviews:** create, edit, delete your own review.

## Structure

```
src/
  components/  reusable UI (Navbar, Footer, ProductCard, Pagination, Modal, ...)
  context/     AuthContext, CartContext, WishlistContext
  hooks/       useFetch, useRequireAuth
  layouts/     MainLayout
  pages/       one file per route
  services/    api.js (Axios) + one service per feature
  utils/       format, jwt, validators
```

## Notes

- Auth header is `token` (set once in `services/api.js` from the login response, never hard-coded).
- The user id (needed for orders and for edit/delete on your own reviews) is read from the JWT, same value `verifyToken` returns.
- Stripe returns users to `<your origin>/allorders` (set by the API from the `?url=` parameter we send).
- Cash orders send `postalCode` (required by the v2 endpoint); the online checkout session does not need it.
- Coupons: the API answers with an error when the coupon is invalid; the message is shown as a toast.
