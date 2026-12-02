# KrishiBondhu – Smart Agriculture Platform

A Next.js starter project for a Bangladesh-focused agriculture platform connecting farmers, buyers and agricultural experts.

## Features included
- Responsive landing page and navigation
- Demo dashboard with role/name personalization stored in browser localStorage
- Marketplace with search, category filters and client-side demo product listing form
- Crop disease upload and result UI (placeholder only; no real AI inference)
- Weather dashboard with clearly marked sample forecast values
- Seed and fertilizer price comparison table (illustrative values)
- Agriculture expert directory and demo consultation request form

## Tech stack
- Next.js App Router
- React + TypeScript
- Tailwind CSS v4
- Lucide React icons

## Run locally
1. Install Node.js 20.9 or newer.
2. Extract this ZIP and open the project folder in VS Code.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000

### MongoDB SRV lookup fails with `ECONNREFUSED`

If MongoDB connections fail with `querySrv ECONNREFUSED`, Node.js may be using a local DNS proxy that rejects SRV queries. Set `MONGODB_DNS_SERVERS=1.1.1.1,8.8.8.8` in your local `.env`, then restart the Next.js server. This overrides DNS resolvers for the Node.js process; use DNS servers permitted by your network.

## Important: demo vs production
This ZIP is a frontend starter, not a complete production backend. Demo product listings and dashboard activity are held in client-side state. Weather and market prices are sample values. The plant-disease screen does not run an AI model; it displays a placeholder result after image selection.

Before launch, add:
- MongoDB models and secure server-side CRUD APIs
- Authentication and role-based authorization (Admin, Farmer, Buyer, Expert)
- Cloud image storage and file validation
- A validated crop-disease model/API with confidence scores and expert review
- A real weather API and district/location selection
- Verified market-price sources with date, location and source metadata
- Order, payment, messaging and consultation workflows
- Input validation, rate limiting, logging and security controls

## Suggested database collections
- users: name, email, passwordHash/provider, role, district, phone, createdAt
- products: sellerId, title, category, price, unit, quantity, location, imageUrl, status
- orders: buyerId, sellerId, items, total, paymentStatus, deliveryStatus
- diseaseChecks: farmerId, crop, imageUrl, prediction, confidence, expertReview
- consultations: farmerId, expertId, question, attachmentUrl, status, response
- marketPrices: item, category, unit, minPrice, maxPrice, district, source, updatedAt

## Deployment
Deploy on Vercel by importing the project repository. Add environment variables from `.env.example` when integrating services. The default Next.js build output directory is `.next`; do not override it in Vercel project settings. admin@gmail.com 123456
