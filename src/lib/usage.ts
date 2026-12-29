// Free-tier usage meter.
// NOTE: this is a client-side counter (localStorage). It is a soft limit and can be reset by a
// determined user. Server-side enforcement (Supabase table + RLS) replaces it before paid launch.

export const ANON_LIMIT = 3;   // tries with no account
export const FREE_LIMIT = 25;  // total packages with a free account

const KEY = 'splitdox-usage-v1';

export function getUsed(): number {
  const n = Number(localStorage.getItem(KEY) || '0');
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function recordUse(): number {
  const next = getUsed() + 1;
  localStorage.setItem(KEY, String(next));
  window.dispatchEvent(new Event('splitdox-usage'));
  return next;
}

export type Gate = 'ok' | 'need-account' | 'need-pro';

export function checkGate(signedIn: boolean): Gate {
  const used = getUsed();
  if (signedIn) return used >= FREE_LIMIT ? 'need-pro' : 'ok';
  return used >= ANON_LIMIT ? 'need-account' : 'ok';
}
