import { MessageCircle, ArrowDown } from 'lucide-react';

export function FeedbackBanner() {
  const scrollToFeedback = () => {
    document.getElementById('feedback-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="bg-gradient-to-r from-ink to-ink-2 py-8 px-4 sm:px-6 lg:px-8 animate-scale-in">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-sm border-2 border-accent rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-6 h-6 text-ink" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                  Used it? Tell us what you think!
                </h3>
                <p className="text-white/80 text-sm" style={{ fontFamily: 'var(--font-body)' }}>
                  Your feedback shapes the future of SplitDox™
                </p>
              </div>
            </div>
            <button
              onClick={scrollToFeedback}
              className="flex items-center gap-2 px-6 py-3 bg-accent text-accent-fg rounded-lg hover:bg-accent-hover transition font-semibold shadow-lg group"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Share Feedback
              <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
