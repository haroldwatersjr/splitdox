import React from 'react';
import { Upload, Scissors, Download, ArrowRight } from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      icon: Upload,
      title: 'Upload Your PDF',
      description: 'Select a multi-document PDF file from your computer. Works with closing packages, legal documents, or any PDF containing multiple sections.',
    },
    {
      icon: Scissors,
      title: 'Automatic Detection',
      description: 'Our intelligent system analyzes your PDF and automatically detects where each document begins and ends.',
    },
    {
      icon: Download,
      title: 'Download Results',
      description: 'Download individual PDF files for each document. All files are cleanly separated and ready to use.',
    },
  ];

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12 animate-slide-up">
          <h2 className="text-4xl font-bold text-ink mb-3" style={{ fontFamily: 'var(--font-display)' }}>How It Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg" style={{ fontFamily: 'var(--font-body)' }}>
            Transform your multi-document PDFs into organized, individual files in three simple steps.
            Perfect for mortgage closings, legal packages, and any document preparation needs.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-4">
          {steps.map((step, index) => (
            <React.Fragment key={index}>
              <div
                className="flex-1 max-w-xs animate-scale-in"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-ink rounded-full mb-4 hover:shadow-lg transition group">
                    <div className="flex items-center justify-center w-full h-full rounded-full group-hover:bg-ok transition">
                      <step.icon className="w-8 h-8 text-accent group-hover:text-white transition" />
                    </div>
                  </div>
                  <div className="inline-flex items-center justify-center w-8 h-8 bg-accent rounded-full mb-4 text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-semibold text-ink mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-600" style={{ fontFamily: 'var(--font-body)' }}>{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden md:block flex-shrink-0 animate-fade-in" style={{ animationDelay: `${index * 0.2 + 0.1}s` }}>
                  <ArrowRight className="w-8 h-8 text-accent" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="mt-12 p-6 bg-ok/10 border border-ok/20 rounded-lg animate-slide-up">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-ok rounded-full flex items-center justify-center text-white font-bold text-xl">
              ✓
            </div>
            <div>
              <h4 className="font-semibold text-ink mb-2" style={{ fontFamily: 'var(--font-display)' }}>Perfect for Printing</h4>
              <p className="text-sm text-gray-700" style={{ fontFamily: 'var(--font-body)' }}>
                Split your documents into individual files to ensure each prints on the correct paper size—no
                wrestling with printer software settings or multiple trays. Works with any printer, any file.
                Just separate, select, and print. Simple, reliable document handling that works the way you need it to.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
