import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import { ANON_LIMIT, FREE_LIMIT } from '../lib/usage';

interface Props {
  onGetStarted: () => void;
  onTrySample: () => void;
}

export function HeroSection({ onGetStarted, onTrySample }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // Started from code so reduced-motion visitors get a still first frame.
  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.muted = true;
    el.play().catch(() => {});
  }, []);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <section className="relative bg-ink text-paper overflow-hidden">
      <video
        ref={video}
        src="/hero-documents.mp4"
        poster="/hero-poster.jpg"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 w-full h-full object-cover"
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      />
      {/* scrim: solid behind the headline, lighter where the footage can show */}
      <div className="absolute inset-0 bg-ink/80 md:bg-transparent md:bg-gradient-to-r md:from-ink md:via-ink/80 md:to-ink/30" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <p className="text-xs tracking-widest uppercase text-accent mb-5" style={{ fontFamily: 'var(--font-mono)' }}>
          For notaries · title agents · closing attorneys
        </p>
        <h1
          className="text-5xl sm:text-7xl lg:text-8xl leading-[0.95] mb-6 max-w-4xl"
          style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.035em' }}
        >
          One PDF in.<br />
          <span className="text-accent">Every document out.</span>
        </h1>
        <p className="text-lg sm:text-xl text-paper/75 max-w-2xl mb-10">
          Split a closing package into clean files that print on the right paper, in your browser, in seconds. Your PDF never leaves your device.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
          <button
            onClick={onGetStarted}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent text-accent-fg font-extrabold text-lg hover:bg-accent-hover transition"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Split a PDF now <ArrowDown className="w-5 h-5" />
          </button>
          <button
            onClick={onTrySample}
            className="inline-flex items-center justify-center px-8 py-4 border-2 border-paper text-paper font-extrabold text-lg hover:bg-paper hover:text-ink transition"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Try a sample package
          </button>
        </div>
        <div className="mt-6">
          <div className="free-badge">
            <strong>FREE</strong>
            <span>{ANON_LIMIT} packages, no sign-up.<br />{FREE_LIMIT} with a free account.</span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause background video' : 'Play background video'}
        className="absolute right-3 bottom-3 w-11 h-11 flex items-center justify-center border border-paper/40 bg-ink/60 text-paper hover:border-paper"
      >
        {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </button>
    </section>
  );
}
