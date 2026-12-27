# Jack & Joggs

Mobile-first streetwear storefront for Jack & Joggs.

## Stack
- React 18 + Vite
- Supabase Auth, Postgres, Storage and Edge Functions
- Paystack checkout
- Responsive PWA manifest

## Local development
1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Run `npm run dev`.

## Production
The connected Vercel deployment is configured to build the default branch with `npm run build`.

## Store administration
The current store-owner account email is `qmodestbyqudrah@gmail.com`. Create/sign in with that verified account to access the owner studio. Do not expose Supabase secret/service-role keys in browser environment variables.

## Supabase
The existing `qmodest-store` project has been repurposed for Jack & Joggs. The schema includes products, categories, variants, inventory, carts, wishlists, orders, payments, reviews, coupons, loyalty points, flash sales, lookbook posts and customer notifications.
