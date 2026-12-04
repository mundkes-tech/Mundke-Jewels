# Mundke Jewels

A portfolio e-commerce site for a fictional Indian fine-jewellery house. Built with Next.js 16 (App Router, Cache Components), Tailwind CSS v4, MongoDB (Mongoose), Auth.js accounts, Stripe Checkout in test mode and Resend email.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill it in. The essentials:

   | Variable | Where it comes from |
   | --- | --- |
   | `MONGODB_URI` | MongoDB Atlas → Connect → Drivers. Put the database name in the path: `…mongodb.net/mundke-jewels?…` |
   | `AUTH_SECRET` | `npx auth secret`, or `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. One per environment |
   | `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys (test mode, `sk_test_…`) |
   | `STRIPE_WEBHOOK_SECRET` | Printed by `stripe listen` (step 4), `whsec_…` |
   | `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` |

   Optional: `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL` (see **Email**), `GOLD_API_KEY` (see **Gold price ticker**), `ALLOW_INDEXING`. Without a Resend key, development writes emails to `.email-outbox/`.

3. Seed the catalogue (16 products). It is safe to run again: products are upserted by slug.

   ```bash
   npm run seed
   ```

4. In a second terminal, forward Stripe webhooks to your local server:

   ```bash
   stripe login   # once
   stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired --forward-to localhost:3000/api/webhooks/stripe
   ```

   Copy the `whsec_…` secret it prints into `STRIPE_WEBHOOK_SECRET`, then restart `npm run dev`.

5. Start the site:

   ```bash
   npm run dev
   ```

   Pay with the test card `4242 4242 4242 4242`, any future expiry date and any CVC. Paid orders appear in the `orders` collection with status `paid`.

Other scripts: `npm run lint`, `npm run build`, `npm start`.

## Deploying to Vercel

1. **Environment variables.** In Vercel → Project → Settings → Environment Variables, add:
   - `MONGODB_URI`
   - `AUTH_SECRET`: a **new** value for production (don't reuse the local one)
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET` (from step 2 below)
   - `NEXT_PUBLIC_SITE_URL`: your production URL, e.g. `https://mundke-jewels.vercel.app`, with no trailing slash (also the base for canonical URLs, share images and the sitemap)
   - `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL` (see **Email** below) and `GOLD_API_KEY` (see **Gold price ticker**)
   - `ALLOW_INDEXING` (optional): leave unset to keep the demo out of search engines (robots.txt disallows everything, pages carry `noindex`). Set to `true` for a real launch, then redeploy.

   The build never connects to MongoDB or Stripe, so it succeeds even before these are set. Pages read the database at request time.

2. **Stripe webhook.** In Stripe Dashboard → Developers → Webhooks → Add endpoint (test mode):
   - URL: `https://<your-domain>/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`

   Copy the endpoint's signing secret into `STRIPE_WEBHOOK_SECRET` on Vercel, then redeploy.

3. **Atlas network access.** Vercel functions have no fixed IP address. In Atlas → Network Access, allow `0.0.0.0/0` (access from anywhere), or use Vercel's Atlas integration or static IPs. Keep the database user's password strong, and scope the user to the `mundke-jewels` database.

4. **Seed the production database** once from your machine, with `MONGODB_URI` pointing at it: `npm run seed`.

### Launch checklist

Tick these off before sharing the link:

- [ ] All variables from `.env.example` are set on Vercel (Production), with a fresh `AUTH_SECRET` and `NEXT_PUBLIC_SITE_URL` = the production origin (no trailing slash).
- [ ] Any key that has ever been pasted somewhere public (a chat, a screenshot, a committed file) has been **rotated**: Stripe secret key, Resend key, Atlas database password, gold API key.
- [ ] Stripe webhook endpoint added for the production URL with the 3 events; its signing secret is in `STRIPE_WEBHOOK_SECRET`; a test payment shows `200` in Stripe → Webhooks → endpoint → Events.
- [ ] Atlas Network Access allows Vercel; the production database is seeded (`npm run seed`).
- [ ] `EMAIL_FROM` is an address on a domain verified in Resend (a gmail.com or other webmail sender is refused; the code falls back to `onboarding@resend.dev`, which only reaches your own Resend address).
- [ ] `ALLOW_INDEXING` left unset for the demo (or `true` for a real launch).
- [ ] Test data cleared if you want a clean start: test orders in `orders`, enquiries, newsletter `subscribers`, test `users`.
- [ ] After the first deploy: open `/`, `/shop`, a product, register an account, pay with `4242 4242 4242 4242`, and check the order appears in `/account/orders` and both emails arrive.

`npm run build` needs no secrets and no database, so a preview deploy builds even before the variables are set.

**Platform notes.** Nothing writes to disk in production (the `.email-outbox/` fallback is development-only). Rate limits live in memory per function instance, so they are soft limits on Vercel; swap `lib/rate-limit.ts` for Upstash Redis or similar for hard ones. The Stripe webhook runs on the Node.js runtime and verifies the raw body.

## Accounts

Clients can register (`/register`), sign in (`/login`), edit their name and change their password (`/account`), and see their orders (`/account/orders`, `/account/orders/<orderNumber>`). Auth.js v5 with an email + password Credentials provider and JWT session cookies (30 days, signed with `AUTH_SECRET`); passwords are bcrypt-hashed (cost 12) in the `users` collection.

- Checkout works as a guest or signed in. Signed-in orders carry the `userId`; on registration, earlier **paid** orders placed with the same email are attached to the new account.
- `/account/*` is protected on the server; someone else's order number returns a real 404.
- Login and registration are rate limited per IP (and per email for login), and errors never reveal whether an email is registered.
- There is no self-service password reset yet: the login page asks clients to contact the concierge.

## Email (Resend)

Set `RESEND_API_KEY`, `EMAIL_FROM` and `OWNER_EMAIL` (see `.env.example`). Emails sent:

- **Order confirmation** to the customer, from the Stripe webhook once the order is paid (exactly once: `emailSentAt` on the order).
- **New order** and **new enquiry** notifications to `OWNER_EMAIL` (`ownerNotifiedAt` on the order).
- **Welcome** to every new account, after registration (`sendWelcomeEmail` in `lib/welcome-email.ts`). A failed send never blocks sign-up.

Preview every email, HTML and text, at `http://localhost:3000/dev/emails` (development only; 404 in production). Without `RESEND_API_KEY`, development writes each email to `.email-outbox/` instead of sending.

**Sending to anyone other than yourself.** Resend's test sender (`onboarding@resend.dev`) and an account without a verified domain can only deliver to the address you signed up to Resend with. To email customers:
1. Resend → Domains → Add domain (e.g. `mundkejewels.in`, or a subdomain such as `mail.mundkejewels.in`).
2. Add the DNS records Resend shows (SPF `TXT`, DKIM `CNAME`/`TXT`, optionally the `MX` for bounces, and a DMARC `TXT` such as `v=DMARC1; p=none;`) at your DNS provider, then click Verify.
3. Set `EMAIL_FROM="Mundke Jewels <orders@mundkejewels.in>"` (any address on the verified domain) in `.env.local` and on Vercel, and redeploy.

## Gold price ticker

The announcement bar shows today's indicative 22K and 24K rate per gram; gold product pages show "Gold value today". Set `GOLD_API_KEY` (GoldAPI.io by default: sign up at https://www.goldapi.io, the key is on the dashboard; or `GOLD_API_PROVIDER=metalpriceapi` with a MetalpriceAPI key). The last good rate is stored in MongoDB (`goldrates`) and shared by every server, so the API is called at most once per `GOLD_REFRESH_MINUTES` (60 by default). If the key is missing or the API fails, the last stored rate is shown; if there is none, the gold price is simply hidden.

## Enquiries

The contact form (`/contact`) and commission form (`/custom-design`) save to the `enquiries` collection (`status: "new"`). They are protected by a honeypot field and an in-memory rate limit of 5 submissions per 10 minutes per IP and form. On Vercel each function instance has its own memory, so this is a soft limit; swap `lib/rate-limit.ts` for Upstash Redis or similar for a hard one. Each new enquiry is emailed to `OWNER_EMAIL` (`notifyOwnerOfEnquiry` in `lib/notify.ts`), with Reply-To set to the client.

## Demo notice

The footer and `/checkout` show "Demo store: payments run in Stripe test mode…". To remove it, set `SHOW_TEST_MODE_NOTE = false` in `components/TestModeNote.tsx`.
