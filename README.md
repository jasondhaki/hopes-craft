# Hope's Craft

[![CI](https://github.com/jasondhaki/hopes-craft/actions/workflows/ci.yml/badge.svg)](https://github.com/jasondhaki/hopes-craft/actions/workflows/ci.yml)
[![License: All rights reserved](https://img.shields.io/badge/license-All%20rights%20reserved-lightgrey)](LICENSE)

An online store for Hope's Craft, a jute handicraft brand from Bangladesh, with retail checkout in two currencies, a wholesale inquiry form and a built-in content studio.

**Live site:** [hopes-craft-cvmz.vercel.app](https://hopes-craft-cvmz.vercel.app)

## Features

- Shop with category filters, search and product pages
- Prices in taka or US dollars, switchable by the shopper
- Cart that is kept between visits
- Checkout with Stripe (dollars), SSLCommerz including bKash (taka) or cash on delivery (taka)
- Wholesale, contact and newsletter forms, sent by email
- Story page for the people and craft behind the products
- Products, categories, stories and orders managed in Sanity Studio at `/studio`
- Sign-in with Clerk, required only at checkout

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

You need Node.js 22.18 or newer, a Sanity project, and accounts with the services above.

```bash
git clone https://github.com/jasondhaki/hopes-craft.git
cd hopes-craft
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

The site runs at `http://localhost:3000`, and the studio at `http://localhost:3000/studio`.

### Environment variables

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | All content |
| `SANITY_API_TOKEN` | Saving and updating orders. Needs Editor access. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Sign-in |
| `NEXT_PUBLIC_ADMIN_EMAIL` | Showing the studio link to the store owner |
| `STRIPE_SECRET_KEY` | Card payments in dollars |
| `STRIPE_WEBHOOK_SECRET` | Confirming Stripe payments. **Required in production.** |
| `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD` | Payments in taka |
| `SSLCOMMERZ_IS_SANDBOX` | Set to `true` for testing. Any other value uses the live gateway. |
| `RESEND_API_KEY` | Contact, wholesale and newsletter emails |
| `ADMIN_NOTIFY_EMAIL` | The inbox that receives those emails |
| `EMAIL_FROM` | Optional sender on a domain verified in Resend |
| `NEXT_PUBLIC_BASE_URL` | Payment redirects, sitemap and social previews |

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build`, `npm start` | Build and run for production |
| `npm test` | Test pricing, validation and payment matching |
| `npm run lint`, `npm run typecheck` | Check the code |

## Payments

1. The browser sends only product IDs, quantities, delivery details and the chosen payment method. The server looks up the prices, adds shipping, and saves an unpaid order.
2. The shopper pays on the gateway's own page. Card details never reach this site.
3. The order is marked paid only after the gateway confirms the payment to the server, and only if the amount, currency and method match the order.

### Stripe webhook

In the Stripe dashboard, add an endpoint for `https://<your-domain>/api/webhook/stripe` with these events, then copy its signing secret into `STRIPE_WEBHOOK_SECRET`:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`

To test locally:

```bash
stripe listen --forward-to localhost:3000/api/webhook/stripe
```

### SSLCommerz

The notification URL (`/api/checkout/sslcommerz/ipn`) is sent with each payment. SSLCommerz cannot reach `localhost`, so local payments are confirmed when the shopper returns to the site. Payments that SSLCommerz flags as risky are saved as "Needs review" and should be checked by hand before shipping.

## Security

- Orders contain personal data. In a public Sanity dataset, documents are private only if their ID contains a dot, so every order ID starts with `order.`. Do not remove that prefix.
- `SANITY_API_TOKEN` and the payment keys are used only in server code.
- Forms are validated on the server and include a hidden field that catches simple bots. There is no rate limiting in the app. Add a rule in the hosting firewall if the forms attract spam.

Please report security problems privately to the [repository owner](https://github.com/jasondhaki), not in a public issue.

## Project structure

```
app/          Pages, server actions, payment callbacks and webhooks
components/   Navbar, sliders, product cards and forms
context/      Cart and currency state
lib/          Pricing rules, orders, payment gateways and email
sanity/       Content schemas and studio setup
proxy.ts      Decides which pages need sign-in
```

## Deployment

The site is built for [Vercel](https://vercel.com). Import the repository, add the environment variables, and deploy. Before taking real payments:

- [ ] Replace the Stripe and SSLCommerz test credentials with live ones, and set `SSLCOMMERZ_IS_SANDBOX` to `false`
- [ ] Replace the Clerk development keys with those of a production instance
- [ ] Add the Stripe webhook and `STRIPE_WEBHOOK_SECRET`
- [ ] Set `NEXT_PUBLIC_BASE_URL` to the public address
- [ ] Verify a sending domain in Resend and set `EMAIL_FROM`
- [ ] Replace the placeholder phone number on the contact page
- [ ] Place one small real order with each payment method

## License

Copyright © 2026 Hope's Craft. All rights reserved. This is not open source: the code, photography and content may not be reused without written permission. See [LICENSE](LICENSE).
