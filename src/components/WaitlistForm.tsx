import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { LAUNCH_OFFER, NEXT_TIER } from '../lib/tiers';

export function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    const { error } = await supabase.from('waitlist').insert({ email: email.trim().toLowerCase() });
    // 23505: this address is already on the list, which is fine.
    setState(!error || error.code === '23505' ? 'done' : 'error');
  };

  return (
    <div id="waitlist" className="mt-10 border-2 border-accent p-6 sm:p-8 scroll-mt-24">
      <h3 className="text-2xl font-extrabold mb-1" style={{ fontFamily: 'var(--font-display)' }}>Get {NEXT_TIER} first</h3>
      <p className="text-paper/80 mb-5">{LAUNCH_OFFER}</p>
      {state === 'done' ? (
        <p className="font-bold" role="status">You're on the list. We'll email you when {NEXT_TIER} launches.</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="waitlist-email" className="sr-only">Email address</label>
          <input
            id="waitlist-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@yourcompany.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="flex-1 min-w-0 px-4 py-3 bg-paper text-ink border-2 border-paper"
          />
          <button type="submit" disabled={state === 'sending'} className="px-6 py-3 bg-accent text-accent-fg font-bold hover:bg-accent-hover transition disabled:opacity-60" style={{ fontFamily: 'var(--font-display)' }}>
            {state === 'sending' ? 'Joining…' : 'Join the list'}
          </button>
        </form>
      )}
      {state === 'error' && <p className="mt-3 text-sm" role="alert">That didn't go through. Please try again.</p>}
      <p className="mt-3 text-xs text-paper/60">We only use your email to tell you about the launch.</p>
    </div>
  );
}
