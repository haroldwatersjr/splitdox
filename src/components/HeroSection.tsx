import React from 'react';
import { Zap, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onGetStarted: () => void;
}

export function HeroSection({ onGetStarted }: HeroSectionProps) {
  const scrollToHowItWorks = () => {
    const element = document.getElementById('how-it-works');
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative bg-ink overflow-hidden min-h-[600px] flex items-center">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="https://apkeiqgzakcaziqbajvs.supabase.co/storage/v1/object/public/images/documents-1.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-ink/75"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
        <div className="max-w-3xl">
          <div className="animate-slide-in-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/30 backdrop-blur-sm border border-accent/50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-semibold text-accent" style={{ fontFamily: 'var(--font-mono)' }}>
                BETA VERSION - FREE TO USE
              </span>
            </div>

            <h1
              className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Lightning-Fast Document Separation
            </h1>

            <p
              className="text-xl text-white mb-4 leading-relaxed drop-shadow-md"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              Split mixed-size PDFs in seconds. No more wrestling with printer settings or manual sorting.
            </p>

            <div className="flex items-center gap-3 mb-8">
              <Zap className="w-6 h-6 text-accent drop-shadow-md" />
              <p className="text-lg text-white drop-shadow-md" style={{ fontFamily: 'var(--font-body)' }}>
                Blazingly fast processing • Perfect for legal packages • Free Beta access
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onGetStarted}
                className="px-8 py-4 bg-accent text-accent-fg rounded-lg hover:bg-accent-hover transition font-bold shadow-lg hover:shadow-xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Try It Free Now
              </button>
              <button
                onClick={scrollToHowItWorks}
                className="px-8 py-4 bg-white/20 backdrop-blur-sm border-2 border-white text-white rounded-lg hover:bg-white/30 transition font-bold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                See How It Works
              </button>
            </div>

            <p className="text-sm text-white/80 mt-6 drop-shadow-md" style={{ fontFamily: 'var(--font-mono)' }}>
              ⚡ Sign up to use the tool and be notified when Pro features launch
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
