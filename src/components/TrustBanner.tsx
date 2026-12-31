import { ShieldCheck } from 'lucide-react';

export function TrustBanner() {
  return (
    <div className="bg-accent text-accent-fg border-y-2 border-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <ShieldCheck className="trust-shield w-10 h-10 shrink-0" strokeWidth={2.25} aria-hidden="true" />
        <p className="text-xl sm:text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
          Your PDF never leaves your computer.
        </p>
        <a href="#security" className="text-sm font-bold underline underline-offset-4 hover:no-underline">See the proof</a>
      </div>
    </div>
  );
}
