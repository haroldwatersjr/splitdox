import { ShieldCheck } from 'lucide-react';

export function TrustBanner() {
  return (
    <div className="bg-paper text-ink border-b-2 border-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center sm:justify-center gap-4 sm:gap-6">
        <ShieldCheck className="trust-shield w-10 h-10 shrink-0 text-accent" strokeWidth={2.25} aria-hidden="true" />
        <div className="sm:flex sm:items-center sm:gap-6">
          <p className="text-lg sm:text-2xl font-extrabold leading-tight" style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
            Your PDF never leaves your computer.
          </p>
          <a href="#security" className="text-sm font-bold underline underline-offset-4 hover:no-underline">See the proof</a>
        </div>
      </div>
    </div>
  );
}
