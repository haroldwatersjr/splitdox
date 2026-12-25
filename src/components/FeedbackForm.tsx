import React, { useState } from 'react';
import { Lightbulb, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function FeedbackForm() {
  const [featureRequest, setFeatureRequest] = useState('');
  const [priority, setPriority] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setShowAuthPrompt(true);
      return;
    }

    setLoading(true);
    setSuccess(false);

    try {
      const { error } = await supabase.from('feedback').insert({
        user_id: user.id,
        feature_request: featureRequest,
        priority,
      });

      if (error) throw error;

      setFeatureRequest('');
      setPriority('medium');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-ink py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-8 shadow-2xl border-2 border-accent">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-full mb-4">
              <Lightbulb className="w-8 h-8 text-accent" />
            </div>
            <h2 className="text-3xl font-bold text-ink mb-2" style={{ fontFamily: 'var(--font-display)' }}>
              Help Shape SplitDox™ Pro
            </h2>
            <p className="text-gray-600" style={{ fontFamily: 'var(--font-body)' }}>
              What features would make your workflow even better?
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="feature" className="block text-sm font-medium text-ink mb-2" style={{ fontFamily: 'var(--font-body)' }}>
                Feature Request or Suggestion
              </label>
              <textarea
                id="feature"
                value={featureRequest}
                onChange={(e) => setFeatureRequest(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                placeholder="I'd love to see..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2" style={{ fontFamily: 'var(--font-body)' }}>
                How important is this to you?
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'low', label: 'Nice to Have', color: 'bg-gray-100 hover:bg-gray-200 border-gray-300' },
                  { value: 'medium', label: 'Would Help', color: 'bg-blue-50 hover:bg-blue-100 border-blue-200' },
                  { value: 'high', label: 'Must Have', color: 'bg-accent/10 hover:bg-accent/20 border-accent' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPriority(option.value)}
                    className={`px-4 py-3 rounded-lg border-2 transition font-medium ${
                      priority === option.value
                        ? `${option.color} ring-2 ring-accent`
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {showAuthPrompt && (
              <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg text-sm" style={{ fontFamily: 'var(--font-body)' }}>
                Please sign in to submit feedback
              </div>
            )}

            {success && (
              <div className="bg-ok/10 text-ok px-4 py-3 rounded-lg text-sm border border-ok/20" style={{ fontFamily: 'var(--font-body)' }}>
                Thank you! Your feedback helps us build a better product.
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !user}
              className="w-full px-6 py-4 bg-accent text-accent-fg rounded-lg hover:bg-accent-hover transition disabled:opacity-50 font-bold flex items-center justify-center gap-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Send className="w-5 h-5" />
              {loading ? 'Sending...' : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
