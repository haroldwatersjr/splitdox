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
| After payment (all links) | redirect to `https://splitdox.wmotech.io/?upgraded=1` |
| Webhook `splitdox-pro-unlock` | `https://phwiddkpopjarzbiprcm.supabase.co/functions/v1/stripe-webhook` |
| Webhook events | `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.deleted` |
| Supabase secret | `STRIPE_WEBHOOK_SECRET` (the webhook's signing secret) |

## Go live

1. In live mode, recreate both products, the three prices, the coupon, the code and the three payment links with the same settings.
2. In live mode, create the webhook with the same address and events.
3. Replace `STRIPE_WEBHOOK_SECRET` in Supabase with the live signing secret.
4. Put the live payment link IDs in `supabase/functions/stripe-webhook/index.ts` and redeploy it.
5. Put the live payment link addresses in `src/lib/billing.ts`.
6. Clear any sandbox-unlocked accounts: set `tier` back to `basic` and `plan` to null in `user_profiles`.
7. Merge `pivot/v2` into `main`.

**Until step 5, do not merge `pivot/v2` into `main`.** The sandbox links accept Stripe's public test card, so anyone could unlock Pro for free.

## Also worth setting before launch

- Customer portal, so subscribers can cancel on their own.
- Card statement name `SPLITDOX`.
