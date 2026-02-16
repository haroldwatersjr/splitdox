import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-[#203167] flex items-center justify-center z-50">
      <div className="text-center">
        <div className="mb-8 animate-logo-float animate-logo-glow">
          <img
            src="/WMOT_Full_Logo_Transparent_White_1000px.png"
            alt="Watermark One Tech"
            className="h-32 w-auto mx-auto"
          />
        </div>
        <h2 className="text-white text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
          Watermark One Technologies
        </h2>
        <p className="text-[#C6A451] text-sm" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          Document Separation & Processing
        </p>
      </div>
    </div>
  );
}
