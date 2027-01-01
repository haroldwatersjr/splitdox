import { useEffect, useRef } from 'react';
import { Check, Loader2 } from 'lucide-react';

interface Props {
  isPro: boolean;
  signedIn: boolean;
  onClose: () => void;
}

export function ThankYouModal({ isPro, signedIn, onClose }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const message = isPro
    ? 'You are on SplitDox Pro. Split as many packages as you need.'
    : signedIn
      ? 'We are confirming your payment. Pro usually unlocks within a few seconds.'
      : 'Sign in with the account you used at checkout to see Pro.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" role="dialog" aria-modal="true" aria-labelledby="thanks-title">
      <div className="w-full max-w-md bg-white border-2 border-ink border-t-8 border-t-accent p-8 text-center animate-scale-in">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-ink text-accent">
          {isPro || !signedIn ? <Check className="h-9 w-9" /> : <Loader2 className="h-9 w-9 animate-spin" />}
        </div>
        <h2 id="thanks-title" className="text-3xl text-ink mb-2" style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>
          Thank you!
        </h2>
        <p className="text-muted mb-6" aria-live="polite">{message}</p>
        <p className="text-sm text-ink bg-paper border border-ink/20 p-3 mb-6 text-left">
          <strong>Check your spam or junk folder</strong> for your confirmation email. If it's there, mark it <em>Not spam</em> and add <strong className="break-all">splitdox@wmotech.io</strong> to your contacts.
        </p>
        <button ref={button} onClick={onClose} className="w-full py-3.5 bg-accent text-accent-fg font-bold hover:bg-accent-hover transition" style={{ fontFamily: 'var(--font-display)' }}>
          Start splitting
        </button>
      </div>
    </div>
  );
}
