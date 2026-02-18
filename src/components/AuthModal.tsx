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
              document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 500);
          } catch (err) {
            setError('Account created! Please sign in manually.');
            setIsSignUp(false);
          }
        }, 1500);
      } else {
        await signIn(email, password);
        onClose();
        setTimeout(() => {
          document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#203167] rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-[#C6A451]" />
          </div>
          <h2 className="text-3xl font-bold text-[#203167] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-gray-600 text-sm mb-2" style={{ fontFamily: "'Lora', serif" }}>
            Try SplitDox™ Beta for free
          </p>
          {isSignUp && (
            <div className="bg-[#C6A451]/10 border border-[#C6A451]/30 rounded-lg p-3 mt-3">
              <p className="text-xs text-[#203167]" style={{ fontFamily: "'Lora', serif" }}>
                Get instant access to the tool! Share your feedback after you try it.
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#203167] mb-1" style={{ fontFamily: "'Lora', serif" }}>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C6A451] focus:border-transparent transition"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#203167] mb-1" style={{ fontFamily: "'Lora', serif" }}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C6A451] focus:border-transparent transition"
              placeholder="••••••••"
              required
              minLength={6}
            />
            {isSignUp && (
              <p className="text-xs text-gray-500 mt-1" style={{ fontFamily: "'Lora', serif" }}>
                Minimum 6 characters
              </p>
            )}
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border border-red-200" style={{ fontFamily: "'Lora', serif" }}>
              {error}
            </div>
          )}

          {success && (
            <div className="bg-[#C6A451]/10 text-[#203167] px-4 py-3 rounded-lg text-sm border border-[#C6A451]/20" style={{ fontFamily: "'Lora', serif" }}>
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#C6A451] text-[#203167] py-3 rounded-lg hover:bg-[#d4b567] transition disabled:opacity-50 font-semibold"
            style={{ fontFamily: "'Playfair Display', serif" }}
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
            className="text-sm text-[#203167] hover:text-[#C6A451] transition font-medium"
            style={{ fontFamily: "'Lora', serif" }}
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-center text-gray-500" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            Sign up to access the tool and be notified when Pro features launch
          </p>
        </div>
      </div>
    </div>
  );
}
