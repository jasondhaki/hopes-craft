# Hope's Craft

An online store for Hope's Craft, a jute handicraft brand from Bangladesh, with retail checkout in two currencies, a wholesale inquiry form and a built-in content studio.

## Features

- Shop with category filters, search and product pages
- Prices in taka or US dollars, switchable by the shopper
- Checkout with Stripe, SSLCommerz or cash on delivery
- Wholesale inquiry form with server-side validation
- Contact form and newsletter sign-up, sent by email
- Story page for the people and craft behind the products
- Products, categories, stories and orders managed in Sanity Studio at `/studio`
- Sign-in with Clerk

## Tech stack

| Part | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, DaisyUI |
| Content and orders | Sanity |
| Sign-in | Clerk |
| Payments | Stripe, SSLCommerz |
| Email | Resend |

## Getting started

You need Node.js 20.9 or newer, a Sanity project, and accounts with the services above.

```bash
git clone https://github.com/jasondhaki/hopes-craft.git
cd hopes-craft
npm install
npm run dev
```

Add the variables below to `.env.local` before starting. The site runs at `http://localhost:3000`.

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | All content |
| `SANITY_API_TOKEN` | Saving orders |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Sign-in |
| `STRIPE_SECRET_KEY` | Card payments in dollars |
| `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_IS_SANDBOX` | Payments in taka. Set the last one to `true` for testing. |
| `RESEND_API_KEY` | Contact, wholesale and newsletter emails |
| `NEXT_PUBLIC_ADMIN_EMAIL` | Showing admin links to the store owner |
| `NEXT_PUBLIC_BASE_URL` | Redirects after payment |

## Project structure

```
app/          Pages, server actions and payment routes
components/   Navbar, sliders, product cards and forms
context/      Cart and currency state
sanity/       Content schemas and client setup
proxy.ts      Decides which pages need sign-in
```

## Status

A working prototype. Before taking real payments it still needs payment webhooks and server-side price checks.
