# Pillar Buy

B2B wholesale marketplace web application connecting verified distributors and wholesalers across Nigeria, with escrow-backed checkout, inventory management, order tracking, and operational administration.

## Tech Stack

- **Framework:** React 19 + Vite 7
- **Routing:** React Router v7 (lazy-loaded portal bundles)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **HTTP Client:** Axios (`src/services/api.js`)
- **Charts & Icons:** Recharts, Lucide React, Material Symbols

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (optional — defaults to the staging Render API):
   ```bash
   cp .env.example .env
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production bundle into `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint across the project |

## Project Structure

```text
├── docs/
│   └── BACKEND_INTEGRATION_STATUS.md   # API integration tracker per portal
├── public/
│   └── images/                         # Brand logos, hero, & mockup assets
├── src/
│   ├── components/
│   │   ├── admin/                      # AdminLayout, AdminNavbar, StatusBadge
│   │   ├── distributor/                # DistributorNavbar, DistributorSidebar
│   │   ├── landing/                    # Header, Hero, Features, FAQ, Footer, etc.
│   │   └── wholesaler/                 # WholesalerNavbar
│   ├── context/
│   │   └── CartContext.jsx             # Wholesaler cart state & server sync
│   ├── pages/
│   │   ├── admin/                      # Admin login, directories, approvals, SLA, overrides
│   │   ├── auth/                       # LoginPage, SignUpPage, OnboardingPage, PendingApprovalPage
│   │   ├── distributor/                # Dashboard, orders, inventory, payments, profile, settings
│   │   ├── landing/                    # HomePage
│   │   └── wholesaler/                 # Catalog, product detail, cart, orders, profile, checkout/
│   ├── routes/
│   │   └── AppRoutes.jsx               # Domain-grouped lazy-loaded route definitions
│   ├── services/                       # Axios client & domain API modules (+ index.js barrel)
│   ├── styles/
│   │   └── index.css                   # Tailwind v4 theme tokens & custom keyframes
│   ├── App.jsx                         # Root providers + router mount
│   └── main.jsx                        # Application entry point
├── .env.example
├── jsconfig.json                       # @/* path alias config for IDE IntelliSense
├── vercel.json                         # SPA rewrite config for Vercel
└── vite.config.js                      # Vite build & @/* alias config
```
