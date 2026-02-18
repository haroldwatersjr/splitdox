import { MessageCircle, ArrowDown } from 'lucide-react';

export function FeedbackBanner() {
  const scrollToFeedback = () => {
    document.getElementById('feedback-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="bg-gradient-to-r from-[#203167] to-[#2a4080] py-8 px-4 sm:px-6 lg:px-8 animate-scale-in">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-sm border-2 border-[#C6A451] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#C6A451] rounded-full flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-6 h-6 text-[#203167]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Used it? Tell us what you think!
                </h3>
                <p className="text-white/80 text-sm" style={{ fontFamily: "'Lora', serif" }}>
                  Your feedback shapes the future of SplitDox™
                </p>
              </div>
            </div>
            <button
              onClick={scrollToFeedback}
              className="flex items-center gap-2 px-6 py-3 bg-[#C6A451] text-[#203167] rounded-lg hover:bg-[#d4b567] transition font-semibold shadow-lg group"
              style={{ fontFamily: "'Playfair Display', serif" }}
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
