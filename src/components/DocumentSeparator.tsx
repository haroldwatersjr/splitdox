import React, { useState, useRef } from 'react';
import { Upload, FileText, Scissors, Download, Loader2, AlertCircle } from 'lucide-react';
import { PDFThumbnailViewer } from './PDFThumbnailViewer';
import { DocumentFlagPanel } from './DocumentFlagPanel';
import { PDFDocument } from 'pdf-lib';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { trackFileUpload, trackFileDownload } from '../lib/interactionTracking';

interface DocumentBoundary {
  id: string;
  name: string;
  startPage: number;
  endPage?: number;
  type: string;
  copiesNeeded: number;
  recipients: string[];
}

export function DocumentSeparator() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfData, setPdfData] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [boundaries, setBoundaries] = useState<DocumentBoundary[]>([]);
  const [processing, setProcessing] = useState(false);
  const [extractedDocs, setExtractedDocs] = useState<any[]>([]);
  const [currentView, setCurrentView] = useState<'upload' | 'results'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const trackDownload = async (fileName: string, pageSize: string, pageCount: number) => {
    trackFileDownload();

    if (!user) return;

    try {
      await supabase.from('downloads').insert({
        user_id: user.id,
        file_name: fileName,
        page_size: pageSize,
        page_count: pageCount,
      });
    } catch (error) {
      console.error('Error tracking download:', error);
    }
  };

  const processFile = async (selectedFile: File) => {
    if (!selectedFile || selectedFile.type !== 'application/pdf') {
      alert('Please select a PDF file');
      return;
    }

    setFile(selectedFile);
    setProcessing(true);
    trackFileUpload();

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      setPdfData(arrayBuffer);

      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();
      setTotalPages(pageCount);

      await autoDetectAndExtract(arrayBuffer, pageCount, selectedFile.name);
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Failed to process PDF. Please try again.');
      setProcessing(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      await processFile(selectedFile);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x <= rect.left || x >= rect.right || y <= rect.top || y >= rect.bottom) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  const addBoundary = (pageNumber: number) => {
    const newBoundary: DocumentBoundary = {
      id: Math.random().toString(36).substr(2, 9),
      name: `Document ${boundaries.length + 1}`,
      startPage: pageNumber,
      type: 'legal',
      copiesNeeded: 1,
      recipients: ['attorney'],
    };

    const updatedBoundaries = [...boundaries, newBoundary];

    updatedBoundaries.sort((a, b) => a.startPage - b.startPage);

    for (let i = 0; i < updatedBoundaries.length; i++) {
      if (i < updatedBoundaries.length - 1) {
        updatedBoundaries[i].endPage = updatedBoundaries[i + 1].startPage - 1;
      } else {
        updatedBoundaries[i].endPage = totalPages;
      }
    }

    setBoundaries(updatedBoundaries);
  };

  const removeBoundary = (id: string) => {
    const filtered = boundaries.filter(b => b.id !== id);

    for (let i = 0; i < filtered.length; i++) {
      if (i < filtered.length - 1) {
        filtered[i].endPage = filtered[i + 1].startPage - 1;
      } else {
        filtered[i].endPage = totalPages;
      }
    }

    setBoundaries(filtered);
  };

  const updateBoundary = (id: string, updates: Partial<DocumentBoundary>) => {
    setBoundaries(boundaries.map(b =>
      b.id === id ? { ...b, ...updates } : b
    ));
  };

  const autoDetectAndExtract = async (arrayBuffer: ArrayBuffer, pageCount: number, fileName: string) => {
    try {
      const originalPdf = await PDFDocument.load(arrayBuffer);
      const letterPages: number[] = [];
      const legalPages: number[] = [];

      for (let i = 0; i < pageCount; i++) {
        const page = originalPdf.getPage(i);
        const { height } = page.getSize();

        if (height > 800) {
          legalPages.push(i);
        } else {
          letterPages.push(i);
        }
      }

      const extracted = [];

      if (letterPages.length > 0) {
        const letterPdf = await PDFDocument.create();
        const copiedPages = await letterPdf.copyPages(originalPdf, letterPages);
        copiedPages.forEach(page => letterPdf.addPage(page));

        const pdfBytes = await letterPdf.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        extracted.push({
          name: 'Letter-Sized Pages',
          fileName: 'ltr.pdf',
          url: url,
          blob: blob,
          pageCount: letterPages.length,
          pageSize: 'Letter (8.5" x 11")',
        });
      }

      if (legalPages.length > 0) {
        const legalPdf = await PDFDocument.create();
        const copiedPages = await legalPdf.copyPages(originalPdf, legalPages);
        copiedPages.forEach(page => legalPdf.addPage(page));

        const pdfBytes = await legalPdf.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        extracted.push({
          name: 'Legal-Sized Pages',
          fileName: 'lgl.pdf',
          url: url,
          blob: blob,
          pageCount: legalPages.length,
          pageSize: 'Legal (8.5" x 14")',
        });
      }

      setExtractedDocs(extracted);
      setCurrentView('results');
    } catch (error) {
      console.error('Error extracting documents:', error);
      alert('Failed to extract documents. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPdfData(null);
    setTotalPages(0);
    setBoundaries([]);
    setExtractedDocs([]);
    setCurrentView('upload');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (currentView === 'upload') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg border-2 border-[#C6A451] overflow-hidden">
          <div className="p-6 bg-[#203167] text-white">
            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Step 1: Upload Your PDF</h2>
            <p className="text-sm text-gray-200" style={{ fontFamily: "'Lora', serif" }}>
              Select a multi-document PDF file from your computer
            </p>
          </div>

          <div className="p-8">
            <label
              htmlFor="pdf-upload"
              className={`block border-2 border-dashed rounded-lg p-12 text-center transition cursor-pointer ${
                isDragging
                  ? 'border-[#11A851] bg-[#11A851]/10 scale-[1.02]'
                  : 'border-[#C6A451] hover:border-[#11A851] hover:bg-[#11A851]/5'
              }`}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
                id="pdf-upload"
              />
              <Upload className={`w-16 h-16 mx-auto mb-4 transition ${isDragging ? 'text-[#11A851]' : 'text-[#C6A451]'}`} />
              <p className="text-lg font-semibold text-[#203167] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                {isDragging ? 'Drop PDF Here' : 'Drag & Drop or Click to Upload'}
              </p>
              <p className="text-sm text-gray-600" style={{ fontFamily: "'Lora', serif" }}>
                Works with closing packages, legal documents, and any multi-section PDF
              </p>
            </label>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900" style={{ fontFamily: "'Lora', serif" }}>
                  <p className="font-medium mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>What happens after upload?</p>
                  <p>Your PDF will be automatically analyzed and pages will be grouped by size. Letter-sized pages (8.5" x 11") and Legal-sized pages (8.5" x 14") will each be combined into separate downloadable PDFs.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (processing) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg border-2 border-[#C6A451] overflow-hidden">
          <div className="p-12 text-center">
            <Loader2 className="w-16 h-16 text-[#203167] mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-semibold text-[#203167] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Processing Your PDF</h3>
            <p className="text-gray-600" style={{ fontFamily: "'Lora', serif" }}>Analyzing page sizes and grouping documents from {file?.name}...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg border-2 border-[#11A851] overflow-hidden">
        <div className="p-6 bg-[#203167] text-white flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>Step 2: Download Your Documents</h2>
            <p className="text-sm text-gray-200" style={{ fontFamily: "'Lora', serif" }}>
              {extractedDocs.length} {extractedDocs.length === 1 ? 'document' : 'documents'} grouped by page size from {file?.name}
            </p>
          </div>
          <button
            onClick={reset}
            className="px-6 py-2 bg-[#C6A451] text-[#203167] rounded-md hover:bg-[#d4b567] transition font-medium"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Process Another PDF
          </button>
        </div>

        <div className="divide-y divide-[#C6A451]/20">
          {extractedDocs.map((doc, index) => (
            <div key={index} className="p-6 hover:bg-[#203167]/5 transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-[#C6A451] rounded flex items-center justify-center">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#203167] text-lg" style={{ fontFamily: "'Playfair Display', serif" }}>{doc.name}</h3>
                      <p className="text-sm text-gray-600" style={{ fontFamily: "'Lora', serif" }}>{doc.pageSize}</p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm text-gray-700 ml-13" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                    <span className="font-medium">{doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'}</span>
                  </div>
                </div>
                <a
                  href={doc.url}
                  download={doc.fileName}
                  onClick={() => trackDownload(doc.fileName, doc.pageSize, doc.pageCount)}
                  className="flex items-center gap-2 px-6 py-3 bg-[#C6A451] text-[#203167] rounded-md hover:bg-[#d4b567] transition font-medium shadow-sm"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 bg-[#C6A451]/10 border-t border-[#C6A451]/20">
          <p className="text-sm text-[#203167] text-center" style={{ fontFamily: "'Lora', serif" }}>
            <strong style={{ fontFamily: "'Playfair Display', serif" }}>Success!</strong> Your pages have been grouped by size. Click the download buttons above to save each file.
          </p>
        </div>
      </div>
    </div>
  );
}
