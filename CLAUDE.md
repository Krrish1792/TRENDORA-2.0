# Trendora Project
## Stack: Next.js 14, Supabase, Gemini API, Brevo, Tailwind, Framer Motion
## Payment: UPI QR Code (Razorpay will be added in June after KYC completion)
## Design: Dark ash/gothic streetwear
- Background #141414, Card #1C1C1C, Secondary #222222
- Navbar #141414, Footer #0F0F0F
- Accents: Purple #9B5DE5, Pink #F72585
- Font: Bebas Neue + Inter

## Pages built so far:
- [x] 2026-04-27: Landing Page (/) - Hero, Featured Drop, Tribes, How It Works, Collections, Footer
- [x] 2026-04-29: Quiz Page (/quiz) - 13 questions (incl. skin tone palette), progress bar, slide animations, tribe selection, loading screen
- [x] 2026-04-29: Result Page (/result) - Style DNA (typewriter animation), Tribe card (spring scale), Style Personality, Description, Style Advice, Skin Tone outfit suggestion with swatch
- [x] 2026-04-29: API Route (/api/analyze-quiz) - Gemini 1.5 Flash integration with VOID personality prompt, skin tone hex passing, JSON parsing
- [x] 2026-05-04: Tribe Drop Pages (/tribe/[name]) - Dynamic routes for 3 tribes, Supabase product fetch, responsive grid, product detail modal, auth-gated order flow to checkout
- [x] 2026-05-04: Auth Modal (global component) - Sign up / Log in tabs, Supabase auth, inline errors, loading states, post-auth style_results persistence, checkout continuation
- [x] 2026-05-05: Checkout Page (/checkout) - Shipping form, order summary, UPI QR payment section, payment confirmation gate, order save + redirect
- [x] 2026-05-05: API Route (/api/save-order) - Saves order to Supabase `orders` table with `payment_pending` status and triggers confirmation email workflow
- [x] 2026-05-05: API Route (/api/send-email) - Brevo integration for dark-themed tribe order confirmation email
- [x] 2026-05-05: Success Page (/success) - Animated checkmark, tribe welcome, order ID, and verification notice
- [x] 2026-05-05: Account Page (/account) - Protected identity dashboard with Style DNA card, tribe accent data, order history, and logout
- [x] 2026-05-06: Admin Login + Middleware (/admin, /api/admin/login, middleware.ts) - Secure admin password check with httpOnly cookie session guard for all `/admin/*` pages
- [x] 2026-05-06: Admin Dashboard (/admin/dashboard) - Sidebar admin shell with live stats cards (users, orders, revenue, active products) auto-refreshing every 30 seconds
- [x] 2026-05-06: Admin Product Management (/admin/products/add, /admin/products, /api/admin/products) - Add/edit/delete/toggle-active products via Supabase JS with Storage upload + public URL generation
- [x] 2026-05-06: Admin Orders + Users (/admin/orders, /admin/users, /api/admin/orders, /api/admin/users) - Order status workflow and style-results user directory using Supabase JS queries
- [x] 2026-05-06: Admin Content Management (/admin/content, /api/admin/content, /api/content-settings) - Hero/collection image upload + text settings persisted in Supabase and reflected on landing page
- [x] 2026-05-06: Deployment Readiness - Env check, production build pass, GitHub main branch push, and static asset path casing fix (`public/upi-qr.png`) for Linux hosts

## Deployment
- GitHub Repo: https://github.com/Krrish1792/TRENDORA-2.0
- Live Vercel URL: Pending (requires successful `vercel login` / valid token on local machine)
- Admin URL: `<LIVE_URL>/admin` (after Vercel deployment completes)
- Note: Razorpay integration remains pending until June (UPI QR active)

