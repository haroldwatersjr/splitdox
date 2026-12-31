// Stripe Payment Links. These are SANDBOX links: keep them off main until the live links replace them.
export type Plan = 'monthly' | 'yearly' | 'lifetime';

const LINKS: Record<Plan, string> = {
  monthly: 'https://buy.stripe.com/test_00w9AU0apfdbgukc5I1RC01',
  yearly: 'https://buy.stripe.com/test_14AdRabT76GFa5W5Hk1RC02',
  lifetime: 'https://buy.stripe.com/test_bJe9AUe1f1mla5Wc5I1RC00',
};

export const PROMO_CODE = 'LAUNCH25';
// The coupon in Stripe stops being redeemable at the end of February 28, 2027 (UTC).
export const promoActive = () => Date.now() < Date.parse('2027-02-28T23:59:00Z');

export function checkoutUrl(plan: Plan, userId: string, email?: string) {
  const q = new URLSearchParams({ client_reference_id: userId });
  if (email) q.set('prefilled_email', email);
  if (plan !== 'lifetime' && promoActive()) q.set('prefilled_promo_code', PROMO_CODE);
  return `${LINKS[plan]}?${q}`;
}
