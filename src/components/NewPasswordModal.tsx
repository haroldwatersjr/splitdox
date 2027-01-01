import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Props {
  token: string;
  onClose: () => void;
  onRequestNew: () => void;
}

export function NewPasswordModal({ token, onClose, onRequestNew }: Props) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  // The link works once, so a second try after a rejected password must not use it again.
  const verified = useRef(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (!verified.current) {
      const { error } = await supabase.auth.verifyOtp({ type: 'recovery', token_hash: token });
      if (error) {
        setExpired(true);
        setLoading(false);
        return;
      }
      verified.current = true;
    }
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) setError(error.message);
    else setDone(true);
  };

  const button = 'w-full py-3 bg-accent text-accent-fg font-bold hover:bg-accent-hover transition disabled:opacity-50';
  const display = { fontFamily: 'var(--font-display)' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" role="dialog" aria-modal="true" aria-labelledby="reset-title">
      <div className="relative w-full max-w-md bg-white border-2 border-ink border-t-8 border-t-accent p-8">
        <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 p-2 text-muted hover:text-ink">
          <X className="w-5 h-5" />
        </button>
        <h2 id="reset-title" className="text-2xl text-ink mb-3 pr-8" style={{ ...display, fontWeight: 800 }}>
          {done ? 'Password saved' : expired ? 'That link has expired' : 'Choose a new password'}
        </h2>
        {done ? (
          <>
            <p className="text-muted mb-6" aria-live="polite">You're signed in.</p>
            <button onClick={onClose} className={button} style={display}>Continue</button>
          </>
        ) : expired ? (
          <>
            <p className="text-muted mb-6" aria-live="polite">Reset links work once and last an hour.</p>
            <button onClick={onRequestNew} className={button} style={display}>Email me a new link</button>
          </>
        ) : (
          <form onSubmit={save} className="space-y-4">
            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-ink mb-1">New password</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                autoFocus
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border-2 border-line focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <p className="text-xs text-muted mt-1">Minimum 6 characters</p>
            </div>
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <button type="submit" disabled={loading} className={button} style={display}>
              {loading ? 'Saving...' : 'Save new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
