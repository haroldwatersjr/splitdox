import React from 'react';
import {
  Shield,
  FileText,
  Scissors,
  QrCode,
  FileType,
  FolderTree,
  FileStack,
  MessageSquare,
  Image,
  Combine,
  FileSignature,
  ArrowUpDown,
  Sparkles
} from 'lucide-react';

interface ProFeaturesSectionProps {
  onGetStarted: () => void;
}

export function ProFeaturesSection({ onGetStarted }: ProFeaturesSectionProps) {
  const proFeatures = [
    {
      icon: Shield,
      title: 'Redact',
      description: 'Securely redact sensitive information from your documents',
    },
    {
      icon: FileText,
      title: 'Customized Table of Contents',
      description: 'Create professional, custom tables of contents for any document package',
    },
    {
      icon: Scissors,
      title: 'Page Separators',
      description: 'Add visual separators between document sections',
    },
    {
      icon: QrCode,
      title: 'Barcode & QR Codes',
      description: 'Add barcodes and QR codes to pages—perfect for packaging and tracking in notary, mortgage lending, and title company workflows',
      highlight: true,
    },
    {
      icon: FileType,
      title: 'Custom Headers & Footers',
      description: 'Add professional headers and footers with your branding',
    },
    {
      icon: FolderTree,
      title: 'Auto-Organize Downloads',
      description: 'Automatically organize separated documents into letter and legal folders for streamlined file management',
    },
    {
      icon: FileStack,
      title: 'Document Summaries',
      description: 'Generate AI-powered summaries of your documents',
    },
    {
      icon: MessageSquare,
      title: 'Content Recognition',
      description: 'Intelligent system identifies document types based on keywords and content',
    },
    {
      icon: MessageSquare,
      title: 'Add Comments',
      description: 'Annotate pages and entire documents with comments and notes',
    },
    {
      icon: Image,
      title: 'Export as Images',
      description: 'Export individual pages as high-quality images',
    },
    {
      icon: Combine,
      title: 'Combine Documents',
      description: 'Merge multiple documents together into a single file',
    },
    {
      icon: FileSignature,
      title: 'Send for Signature',
      description: 'Send documents directly for electronic signature',
    },
    {
      icon: ArrowUpDown,
      title: 'Reorganize Pages',
      description: 'Drag and drop to reorder pages within your documents',
    },
  ];

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#C6A451]/10 border border-[#C6A451]/20 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#C6A451]" />
            <span className="text-sm font-semibold text-[#C6A451]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              COMING SOON
            </span>
          </div>
          <h2 className="text-4xl font-bold text-[#203167] mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            When SplitDox™ Pro Launches
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto" style={{ fontFamily: "'Lora', serif" }}>
            We're building a comprehensive document processing suite for professionals. Sign up now to be notified when SplitDox™ Pro launches.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {proFeatures.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition border-2 border-gray-100 hover:border-[#C6A451]/30 animate-scale-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-[#203167] rounded-lg flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-[#C6A451]" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#203167] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600" style={{ fontFamily: "'Lora', serif" }}>
                    {feature.description}
                  </p>
                  {feature.highlight && (
                    <p className="text-xs text-[#C6A451] mt-2 italic" style={{ fontFamily: "'Lora', serif" }}>
                      Essential for notaries, mortgage lenders, and title companies
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#203167] rounded-2xl p-8 text-center text-white shadow-xl border-2 border-[#C6A451]">
          <h3 className="text-3xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Be First to Access Pro Features
          </h3>
          <p className="text-lg mb-6 text-gray-300" style={{ fontFamily: "'Lora', serif" }}>
            Sign up today for free Beta access and we'll notify you when SplitDox™ Pro launches with exclusive early-bird pricing.
          </p>
          <button
            onClick={onGetStarted}
            className="px-8 py-4 bg-[#C6A451] text-[#203167] rounded-lg hover:bg-[#d4b567] transition font-bold shadow-lg"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Get Early Access
          </button>
        </div>
      </div>
    </div>
  );
}
