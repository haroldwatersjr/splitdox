# SplitDox customer emails (draft, not sending yet)

Sent through SendGrid. From: **SplitDox** `<address to be chosen>`. Reply-to: a monitored inbox.

| # | Email | Sends when | Skip if |
|---|-------|-----------|---------|
| 1 | Welcome | Account created | Account was created during checkout (email 2 covers it) |
| 2 | Order confirmation | Stripe checkout completes | never |
| 3 | 5 packages left | Free account reaches 20 of 25 | Already Pro, or already sent |
| 4 | Pro has ended | Subscription ends | Lifetime |

All four are account emails, not marketing. Any later promotional email needs an unsubscribe link and a postal address.

## 1. Welcome
**Subject:** Your SplitDox account is ready
**Preview:** 25 packages are on us.

Hi,

Your free account is set up, with 25 packages included.

Open a closing package in SplitDox and it sorts the pages by paper size, so each one prints on the right paper. Your PDF stays on your computer.

**[Split a package]** → https://splitdox.wmotech.io

Questions? Reply to this email.

## 2. Order confirmation
**Subject:** You're on SplitDox Pro
**Preview:** Your order is confirmed.

Hi,

Thank you. Your order is confirmed.

- Plan: {plan}
- Paid today: {amount}
- Renews: {renewal_date, or "Never. This was a one-time payment."}

Unlimited packages are unlocked. Sign in with {email} to use them.

**[Open SplitDox]** → https://splitdox.wmotech.io

To change or cancel your plan: {manage_link}. Stripe sends your receipt separately.

## 3. 5 packages left
**Subject:** You have 5 free packages left
**Preview:** Keep splitting with Pro.

Hi,

You've used 20 of your 25 free packages.

Pro is unlimited: $8 a month, $84 a year, or $99 once.

**[See Pro plans]** → https://splitdox.wmotech.io/#pricing

## 4. Pro has ended
**Subject:** Your SplitDox Pro plan has ended
**Preview:** Your account is still here.

Hi,

Your Pro plan ended on {end_date}. Your account is still active on the free plan.

If cancelling wasn't what you meant to do, you can restart any time.

**[See Pro plans]** → https://splitdox.wmotech.io/#pricing

If something didn't work for you, reply and tell us.

## Before these can send
- From address, verified in SendGrid.
- SendGrid key pasted into Supabase secrets by the account owner (never in chat or git).
- Email 3: package counts live only in the browser today, so the count has to be saved to the account first.
- Email 2: `{manage_link}` needs the Stripe customer portal.
- Turn Stripe's own receipts on in live mode.
