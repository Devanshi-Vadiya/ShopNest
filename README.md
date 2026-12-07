# ShopNest — Next.js Full-Stack E-Commerce Store

A full-stack e-commerce web application built with the **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth)**, **Zustand**, **React Hook Form**, and **Zod** for the CodingGita Semester 3 Final Project.

---

## Features

### Storefront (User Side)
- **Home & Categories:** Featured products, new arrivals, and nested category browsing (`/categories/[...slug]`).
- **Product Catalog:** Server-side search, category/subcategory/brand/price-range filtering, sorting, and pagination (`/products`).
- **Product Details:** Variants, stock status, quantity selector, Add to Cart, Wishlist toggle, verified-buyer reviews, and related products (`/products/[id]`).
- **Cart & Wishlist:** Persistent guest cart (`localStorage`), wishlist page (`/wishlist`), and automatic cart merge into MongoDB upon login.
- **Checkout & Orders:** Cash on Delivery (COD) checkout with React Hook Form + Zod validation (`/checkout`), server-side price & stock verification, order history (`/orders`), order tracking timeline, customer cancellation, and 7-day return requests (`/orders/[id]`).

### Admin Panel (Admin Side)
- **Dashboard (`/admin`):** MongoDB-aggregated order statistics, low-stock alerts, recent orders, and revenue ledger cards (Today, Yesterday, This Week, Last Week, All-Time Net).
- **Product Management (`/admin/products`):** Create, edit, and soft/hard delete products with React Hook Form + Zod and on-demand ISR revalidation.
- **Order Management (`/admin/orders`):** Filter by status (opens on Pending), search by order number or customer email, and update statuses through the enforced state machine.
- **Users & Reviews (`/admin/users`, `/admin/reviews`):** View registered users with order counts and moderate product reviews.

---

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS
- **Database:** MongoDB Atlas with Mongoose
- **Authentication:** Auth.js (`next-auth`) — Credentials (`bcryptjs`) + Google OAuth
- **Client State:** Zustand with `persist` middleware
- **Forms & Validation:** React Hook Form, Zod, Server Actions, Route Handlers

---

## Order Status Transition Table

| From | To | Allowed Role | Stock & Revenue Effect |
| --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | — |
| `PENDING` | `REJECTED` | Admin | Stock restored |
| `PENDING` | `CANCELLED` | User / Admin | Stock restored |
| `CONFIRMED` | `SHIPPED` | Admin | — |
| `CONFIRMED` | `REJECTED` | Admin | Stock restored |
| `CONFIRMED` | `CANCELLED` | User / Admin | Stock restored |
| `SHIPPED` | `DELIVERED` | Admin | `deliveredAt` set; `SALE` (`+total`) added to `RevenueEntry` |
| `DELIVERED` | `RETURN_REQUESTED` | User (within 7 days) | — |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Stock restored; `REFUND` (`-total`) added to `RevenueEntry` |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | — |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) cannot transition further.

---

## Revenue Ledger Rules

Because the store uses **Cash on Delivery (COD)**, revenue is recorded as an append-only ledger in the `RevenueEntry` collection rather than inferred from order totals:
1. `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders generate **no** revenue entries.
2. When an order becomes `DELIVERED`, a `SALE` entry with `+order.total` is recorded.
3. When an order becomes `RETURNED`, a `REFUND` entry with `-order.total` is recorded.
4. Dashboard revenue cards (Today, Yesterday, This Week, Last Week) sum `RevenueEntry.amount` for each date range using `src/lib/date-ranges.ts`.

---

## State Management (Zustand & Cart Sync)

- **Why Zustand for Cart & Wishlist:** The cart and wishlist are shared across many unrelated components (Navbar badge, ProductCard, AddToCartControls, CartPage, WishlistPage). Zustand provides global reactive state with `persist` middleware so guest carts survive page refreshes.
- **Why Local UI State Stays Local:** Ephemeral UI state (mobile menu open/close, selected variant before clicking Add to Cart, reason confirmation box) belongs only to a single component and stays in `useState`.
- **Why No Provider Is Needed for Zustand:** Standard `create()` stores live outside the React tree and can be imported directly in any Client Component without a Context Provider. (`SessionProvider` is used only for Auth.js session sync.)
- **Why Backend Data Is Not the Source of Truth in the Store:** Product prices, stock, and order totals are owned by MongoDB. When a user logs in, the local cart is merged into MongoDB (`PUT /api/cart`), and at checkout the server reads cart items from MongoDB and recalculates totals using live database prices and stock.

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local` from `.env.example`:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `MONGODB_URI` — Your MongoDB Atlas connection string.
   - `AUTH_SECRET` & `NEXTAUTH_SECRET` — Generate with `openssl rand -base64 32`.
   - `NEXTAUTH_URL` — `http://localhost:3000` for local development.
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — From Google Cloud Console (optional if testing Credentials only).

3. **Create an Admin user & add products:**
   - Register a user via `/register`, then update their `role` to `"ADMIN"` in MongoDB Atlas (`users` collection).
   - Log in with that admin account and add products from `/admin/products/new`.

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## MongoDB Atlas Setup

1. Create a free M0 cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user with Read/Write permissions.
3. Under **Network Access**, allow your IP (or `0.0.0.0/0` for Vercel deployments).
4. Copy the connection string (`mongodb+srv://...`) into `MONGODB_URI` in `.env.local`.

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/) &rarr; **APIs & Services** &rarr; **Credentials**.
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add Authorized Redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<your-vercel-domain>/api/auth/callback/google`
4. Copy the Client ID and Client Secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

## Vercel Deployment

1. Push the repository to GitHub (ensure `.env.local` is not committed).
2. Import the repository in [Vercel](https://vercel.com/).
3. Add all environment variables from `.env.example` in Vercel Project Settings (`NEXTAUTH_URL` set to your `https://...vercel.app` URL).
4. Deploy.
