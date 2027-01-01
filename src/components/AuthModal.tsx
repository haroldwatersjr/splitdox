import React, { useState } from 'react';
import { X } from 'lucide-react';
import { LogoMark } from './Logo';
import { supabase } from '../lib/supabase';
import { FREE_LIMIT } from '../lib/usage';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  onClose: () => void;
  startSignUp?: boolean;
  startForgot?: boolean;
  /** Why the modal opened, shown above the form. */
  reason?: string;
  /** 'pro' also records the user on the Pro founding-member list. */
  intent?: 'pro';
  onDone?: () => void;
}

export function AuthModal({ onClose, startSignUp = false, startForgot = false, reason, intent, onDone }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(startSignUp);
  const [forgot, setForgot] = useState(startForgot);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (forgot) {
        const { error } = await supabase.functions.invoke('reset-password', { body: { email } });
        if (error) throw new Error("We couldn't send that. Please try again.");
        setSuccess('If that email has an account, a reset link is on its way. Check your spam or junk folder too.');
      } else if (isSignUp) {
        await signUp(email, password);
        setSuccess('Welcome! Now signing you in...');
        setTimeout(async () => {
          try {
            await signIn(email, password);
            if (intent === 'pro') await supabase.auth.updateUser({ data: { pro_waitlist: true } });
            onDone?.();
            onClose();
          } catch (err) {
            setError('Account created! Please sign in manually.');
            setIsSignUp(false);
          }
        }, 1500);
      } else {
        await signIn(email, password);
        if (intent === 'pro') await supabase.auth.updateUser({ data: { pro_waitlist: true } });
        onDone?.();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative animate-scale-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-muted transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center mb-4">
            <LogoMark className="h-12 w-auto" />
          </div>
          <h2 className="text-3xl font-bold text-ink mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            {forgot ? 'Reset your password' : isSignUp ? 'Create your free account' : 'Welcome back'}
          </h2>
          <p className="text-muted text-sm mb-2" style={{ fontFamily: 'var(--font-body)' }}>
            {forgot ? "Enter your account email and we'll send you a link." : reason || (isSignUp ? `${FREE_LIMIT} free packages. No card required.` : 'Sign in to pick up where you left off.')}
          </p>
          {isSignUp && !forgot && intent === 'pro' && (
            <div className="bg-accent/10 border border-accent/30 p-3 mt-3">
              <p className="text-xs text-ink" style={{ fontFamily: 'var(--font-body)' }}>
                You'll also be added to the Pro founding-member list. We'll email you the price before it opens.
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink mb-1" style={{ fontFamily: 'var(--font-body)' }}>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border-2 border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition"
              placeholder="you@example.com"
              required
            />
          </div>

          {!forgot && <div>
            <label htmlFor="password" className="block text-sm font-medium text-ink mb-1" style={{ fontFamily: 'var(--font-body)' }}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border-2 border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition"
              placeholder="••••••••"
              required
              minLength={6}
            />
            {isSignUp && (
              <p className="text-xs text-muted mt-1" style={{ fontFamily: 'var(--font-body)' }}>
                Minimum 6 characters
              </p>
            )}
            {!isSignUp && (
              <button
                type="button"
                onClick={() => { setForgot(true); setError(''); setSuccess(''); }}
                className="mt-2 text-sm font-medium text-ink underline underline-offset-4 hover:text-accent-strong"
              >
                Forgot password?
              </button>
            )}
          </div>}

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border border-red-200" style={{ fontFamily: 'var(--font-body)' }}>
              {error}
            </div>
          )}

          {success && (
            <div className="bg-accent/10 text-ink px-4 py-3 rounded-lg text-sm border border-accent/20" style={{ fontFamily: 'var(--font-body)' }}>
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent text-accent-fg py-3 rounded-lg hover:bg-accent-hover transition disabled:opacity-50 font-semibold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {loading ? 'Loading...' : forgot ? 'Email me a reset link' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              if (forgot) setForgot(false);
              else setIsSignUp(!isSignUp);
              setError('');
              setSuccess('');
            }}
            className="text-sm text-ink hover:text-accent transition font-medium"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {forgot ? 'Back to sign in' : isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-line">
          <p className="text-xs text-center text-muted" style={{ fontFamily: 'var(--font-mono)' }}>
            We only use your email for your account and Pro launch news.
          </p>
        </div>
      </div>
    </div>
  );
}
