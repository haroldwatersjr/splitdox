# Stripe: what exists in the sandbox and how to take it live

Sandbox account: "Watermark One Technologies sandbox". Nothing here carries over to live mode on its own.

## Sandbox setup

| Item | Value |
|---|---|
| Product `SplitDox Pro` | $8/month and $84/year |
| Product `SplitDox Pro Lifetime` | $99 once |
| Coupon "Launch 25% off" | 25% for 12 months, `SplitDox Pro` only, redeem by Feb 28 2027 23:59 UTC |
| Promotion code | `LAUNCH25` |
| Payment links | monthly and yearly allow promotion codes, lifetime does not |
| After payment (all links) | redirect to `https://splitdox-git-pivot-v2-wmoe.vercel.app/?upgraded=1` (the testing site). **Live links must use `https://splitdox.wmotech.io/?upgraded=1`** |
| Webhook `splitdox-pro-unlock` | `https://phwiddkpopjarzbiprcm.supabase.co/functions/v1/stripe-webhook` |
| Webhook events | `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.updated`, `customer.subscription.deleted` |
| Customer portal | login link activated; cancelling allowed, takes effect at the end of the paid period; switching between the $8 and $84 prices on, promotion codes allowed |
| Product images | `public/icon-512.png` on both products |
| Portal redirect link (Business information) | `https://splitdox.wmotech.io/` |
| Supabase secret | `STRIPE_WEBHOOK_SECRET` (the webhook's signing secret) |

## Go live

Merging `pivot/v2` into `main` is safe at any time: the live build never uses sandbox links. Until the `LIVE` block in `src/lib/billing.ts` is filled in, the live site says "Pro checkout opens soon".

Do these in order:

| # | Step | Check it worked |
|---|------|-----------------|
| 1 | Live mode: recreate both products, three prices, the coupon and `LAUNCH25` | Code shows 25%, 12 months, not valid on lifetime |
| 2 | Live mode: recreate the three payment links, redirecting to `https://splitdox.wmotech.io/?upgraded=1` | Each link opens with the right price |
| 3 | Live mode: activate the customer portal, cancel at end of period | Portal login link exists |
| 4 | Live mode: create the webhook (same address and events) | Shows as enabled |
| 5 | Put the live payment link IDs in `supabase/functions/stripe-webhook/index.ts` and redeploy | Function deploys |
| 6 | Replace `STRIPE_WEBHOOK_SECRET` in Supabase with the live secret (sandbox payments stop unlocking Pro) | Step 10 unlocks Pro |
| 7 | Put the live link and portal addresses in the `LIVE` block of `src/lib/billing.ts` | Testing site still uses sandbox |
| 8 | Reset test accounts in `user_profiles`: `tier` to `basic`, `plan` and Stripe IDs to null | Only real buyers are Pro |
| 9 | Merge `pivot/v2` into `main` | Live site shows price buttons |
| 10 | Buy one monthly plan with a real card | Popup appears, account shows Pro |
| 11 | Cancel it from "Manage subscription", then refund it in Stripe | Cancellation date shows in Stripe |

Also set the card statement name `SPLITDOX`, and turn on Stripe email receipts.

The testing site and the live site share one database, so step 8 matters.

## Live setup done 2027-01-01

- Stripe live account `acct_1UsCQ1JRK7idiEtE`, webhook `we_1UtAawJRK7idiEtEwnl5M5jC`
- Payment links: monthly `plink_1UtATBJRK7idiEtEuY51vLbb`, yearly `plink_1UtAV1JRK7idiEtE7pBa7jhH`, lifetime `plink_1UtAWFJRK7idiEtESnbWzhms`
- `STRIPE_WEBHOOK_SECRET` now holds the live secret, so sandbox payments no longer unlock Pro.
- No live purchase has been made yet. After the first sale, check the webhook's Event deliveries show success.
