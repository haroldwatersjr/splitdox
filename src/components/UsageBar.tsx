import { useEffect, useState } from 'react';
import { ANON_LIMIT, FREE_LIMIT, getUsed } from '../lib/usage';

interface Props {
  signedIn: boolean;
  email?: string | null;
  onSignUp: () => void;
  onUpgrade: () => void;
}

export function UsageBar({ signedIn, email, onSignUp, onUpgrade }: Props) {
  const [used, setUsed] = useState(getUsed());
  useEffect(() => {
    const sync = () => setUsed(getUsed());
    window.addEventListener('splitdox-usage', sync);
    return () => window.removeEventListener('splitdox-usage', sync);
  }, []);

  const limit = signedIn ? FREE_LIMIT : ANON_LIMIT;
  const left = Math.max(limit - used, 0);
  const pct = Math.min((used / limit) * 100, 100);

  return (
    <div className="mt-5 pt-4 border-t border-paper/15 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
      <div className="flex-1 min-w-0">
        <p className="text-xs tracking-widest uppercase text-paper/60 truncate" style={{ fontFamily: 'var(--font-mono)' }}>
          {signedIn ? `Basic plan${email ? ` · ${email}` : ''}` : 'Guest'}
        </p>
        <p className="font-extrabold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
          {left} of {limit} free {limit === 1 ? 'package' : 'packages'} left
        </p>
        <div className="mt-2 h-1.5 bg-paper/15">
          <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      {signedIn ? (
        <button onClick={onUpgrade} className="px-4 py-2 border-2 border-paper/40 text-paper text-sm font-bold hover:border-paper transition" style={{ fontFamily: 'var(--font-display)' }}>
          See Pro
        </button>
      ) : (
        <button onClick={onSignUp} className="px-4 py-2 border-2 border-paper/40 text-paper text-sm font-bold hover:border-paper transition" style={{ fontFamily: 'var(--font-display)' }}>
          Get {FREE_LIMIT} free, create account
        </button>
      )}
    </div>
  );
}
