import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  onClose: () => void;
}

export function AuthModal({ onClose }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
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
      if (isSignUp) {
        await signUp(email, password);
        setSuccess('Welcome! Now signing you in...');
        setTimeout(async () => {
          try {
            await signIn(email, password);
            onClose();
            setTimeout(() => {
              document.getElementById('feedback-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 500);
          } catch (err) {
            setError('Account created! Please sign in manually.');
            setIsSignUp(false);
          }
        }, 1500);
      } else {
        await signIn(email, password);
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
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-ink rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-3xl font-bold text-ink mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-gray-600 text-sm mb-2" style={{ fontFamily: 'var(--font-body)' }}>
            Try SplitDox™ Beta for free
          </p>
          {isSignUp && (
            <div className="bg-accent/10 border border-accent/30 rounded-lg p-3 mt-3">
              <p className="text-xs text-ink" style={{ fontFamily: 'var(--font-body)' }}>
                After signing up, please share your feedback and help us improve SplitDox™!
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
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-ink mb-1" style={{ fontFamily: 'var(--font-body)' }}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition"
              placeholder="••••••••"
              required
              minLength={6}
            />
            {isSignUp && (
              <p className="text-xs text-gray-500 mt-1" style={{ fontFamily: 'var(--font-body)' }}>
                Minimum 6 characters
              </p>
            )}
          </div>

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
            {loading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setSuccess('');
            }}
            className="text-sm text-ink hover:text-accent transition font-medium"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-center text-gray-500" style={{ fontFamily: 'var(--font-mono)' }}>
            Sign up to access the tool and be notified when Pro features launch
          </p>
        </div>
      </div>
    </div>
  );
}
