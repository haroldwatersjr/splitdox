// Stripe Payment Links and customer portal. The live site only ever uses LIVE; every other build uses SANDBOX.
export type Plan = 'monthly' | 'yearly' | 'lifetime';

declare const __LIVE_BUILD__: boolean;

interface StripeSetup {
  links: Record<Plan, string>;
  portal: string;
}

// Live since 2027-01-01 (docs/STRIPE-GO-LIVE.md). If any link is emptied, the live site shows "opening soon".
const LIVE: StripeSetup = {
  links: {
    monthly: 'https://buy.stripe.com/cNi6oIc0a5eBaVbgAR9sk00',
    yearly: 'https://buy.stripe.com/4gM7sM4xI5eBbZf3O59sk01',
    lifetime: 'https://buy.stripe.com/bJefZi1lw5eB2oF0BT9sk02',
  },
  portal: 'https://billing.stripe.com/p/login/cNi6oIc0a5eBaVbgAR9sk00',
};

const SANDBOX: StripeSetup = {
  links: {
    monthly: 'https://buy.stripe.com/test_00w9AU0apfdbgukc5I1RC01',
    yearly: 'https://buy.stripe.com/test_14AdRabT76GFa5W5Hk1RC02',
    lifetime: 'https://buy.stripe.com/test_bJe9AUe1f1mla5Wc5I1RC00',
  },
  portal: 'https://billing.stripe.com/p/login/test_bJe9AUe1f1mla5Wc5I1RC00',
};

const STRIPE = __LIVE_BUILD__ ? LIVE : SANDBOX;

export const checkoutReady = Object.values(STRIPE.links).every(Boolean);

// Stripe's own page for changing or cancelling a subscription. It emails the customer a sign-in code.
export const manageUrl = (email?: string) =>
  STRIPE.portal && `${STRIPE.portal}${email ? `?prefilled_email=${encodeURIComponent(email)}` : ''}`;

export const PROMO_CODE = 'LAUNCH25';
// The coupon in Stripe stops being redeemable at the end of February 28, 2027 (UTC).
export const promoActive = () => Date.now() < Date.parse('2027-02-28T23:59:00Z');

export function checkoutUrl(plan: Plan, userId: string, email?: string) {
  const q = new URLSearchParams({ client_reference_id: userId });
  // Locked so Stripe files the customer under the SplitDox email, which the Manage page needs to send its sign-in code.
  if (email) q.set('locked_prefilled_email', email);
  if (plan !== 'lifetime' && promoActive()) q.set('prefilled_promo_code', PROMO_CODE);
  return `${STRIPE.links[plan]}?${q}`;
}
