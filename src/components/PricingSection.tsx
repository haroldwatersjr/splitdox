import { Check } from 'lucide-react';
import { FREE_LIMIT } from '../lib/usage';
import { PROMO_CODE, promoActive, checkoutReady, type Plan } from '../lib/billing';
import { NEXT_TIER, LAUNCH_OFFER } from '../lib/tiers';

interface Props {
  onStartFree: () => void;
  onBuy: (plan: Plan) => void;
  isPro: boolean;
  /** Set for monthly and yearly subscribers only. */
  manageLink?: string;
}

const basic: Array<{ t: string; note?: string }> = [
  { t: `${FREE_LIMIT} packages free, no card` },
  { t: 'Split by page size: Letter and Legal' },
  { t: 'Pre-labeled file names', note: 'A size tag is added for you, e.g. "Closing Package - ltr.pdf" (Letter) and "Closing Package - lgl.pdf" (Legal)' },
  { t: 'Runs in your browser. Your PDF stays on your device' },
];

const pro = [
  'Unlimited packages',
  'Split by page size: Letter and Legal',
  'Pre-labeled file names',
  'Runs in your browser. Your PDF stays on your device',
];

const plans: Array<{ id: Plan; price: string; per: string; note: string }> = [
  { id: 'monthly', price: '$8', per: 'a month', note: 'Cancel any time' },
  { id: 'yearly', price: '$84', per: 'a year', note: 'Save $12' },
  { id: 'lifetime', price: '$99', per: 'once', note: 'Lifetime access' },
];

export function PricingSection({ onStartFree, onBuy, isPro, manageLink }: Props) {
  return (
    <section id="pricing" className="bg-paper py-20 border-t border-line">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs tracking-widest uppercase text-accent-strong mb-3" style={{ fontFamily: 'var(--font-mono)' }}>Pricing</p>
        <h2 className="text-4xl sm:text-5xl text-ink mb-3 leading-[1.02]" style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--display-weight)' as any, letterSpacing: 'var(--display-tracking)' }}>
          Start free. Go Pro when closings pile up.
        </h2>
        <p className="text-muted text-lg max-w-2xl mb-12">
          Basic gives you {FREE_LIMIT} packages. Pro removes the limit.
        </p>

        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          <div className="bg-white border-2 border-ink p-8 flex flex-col">
            <p className="text-xs tracking-widest uppercase text-muted mb-2" style={{ fontFamily: 'var(--font-mono)' }}>Basic</p>
            <p className="text-5xl text-ink mb-1" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.03em' }}>Free</p>
            <p className="text-muted mb-6">First {FREE_LIMIT} packages. After that, go Pro.</p>
            <ul className="space-y-3 mb-8 flex-1">
              {basic.map(({ t, note }) => (
                <li key={t} className="flex gap-3 text-ink">
                  <Check className="w-5 h-5 text-ok flex-shrink-0 mt-0.5" />
                  <span>{t}{note && <em className="block text-sm text-muted">({note})</em>}</span>
                </li>
              ))}
            </ul>
            <button onClick={onStartFree} className="w-full py-3.5 border-2 border-ink text-ink font-bold hover:bg-ink hover:text-paper transition" style={{ fontFamily: 'var(--font-display)' }}>
              Split a PDF now
            </button>
          </div>

          <div className="bg-ink text-paper border-2 border-ink p-8 flex flex-col relative">
            <span className="absolute -top-3 right-6 bg-accent text-accent-fg text-xs font-bold tracking-widest uppercase px-3 py-1" style={{ fontFamily: 'var(--font-mono)' }}>
              No limits
            </span>
            <p className="text-xs tracking-widest uppercase text-paper/60 mb-2" style={{ fontFamily: 'var(--font-mono)' }}>Pro</p>
            <p className="text-3xl mb-2" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.02em' }}>Unlimited packages</p>
            <p className="text-paper/70 mb-6">The same fast, private splitting, as often as you need it.</p>
            <ul className="space-y-3 mb-8 flex-1">
              {pro.map((t) => (
                <li key={t} className="flex gap-3"><Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" /><span>{t}</span></li>
              ))}
            </ul>
            {isPro ? (
              <>
                <p className="py-3.5 text-center bg-accent text-accent-fg font-bold">You're on Pro ✓</p>
                {manageLink && (
                  <a href={manageLink} target="_blank" rel="noopener noreferrer" className="block mt-3 text-center text-sm font-semibold underline underline-offset-4 hover:text-accent">
                    Manage or cancel subscription
                  </a>
                )}
              </>
            ) : !checkoutReady ? (
              <p className="py-3.5 text-center border-2 border-dashed border-accent font-bold">Pro checkout opens soon</p>
            ) : (
              <>
                {promoActive() && (
                  <p className="mb-3 px-3 py-2 border-2 border-dashed border-accent text-sm font-semibold">
                    25% off monthly and annual with code {PROMO_CODE}, through February 28.
                  </p>
                )}
                <div className="grid grid-cols-3 gap-2">
                  {plans.map((pl) => (
                    <button key={pl.id} onClick={() => onBuy(pl.id)} className="px-2 py-3 bg-accent text-accent-fg hover:bg-accent-hover transition">
                      <span className="block text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>{pl.price}</span>
                      <span className="block text-xs font-semibold">{pl.per}</span>
                      <span className="block text-xs mt-1">{pl.note}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-6 border-2 border-dashed border-ink p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <p className="text-xl font-extrabold text-ink" style={{ fontFamily: 'var(--font-display)' }}>SplitDox {NEXT_TIER} is coming soon</p>
            <p className="text-muted">{LAUNCH_OFFER}</p>
          </div>
          <a href="#waitlist" className="text-center px-6 py-3 border-2 border-ink text-ink font-bold hover:bg-ink hover:text-paper transition" style={{ fontFamily: 'var(--font-display)' }}>
            Join the list
          </a>
        </div>
      </div>
    </section>
  );
}
