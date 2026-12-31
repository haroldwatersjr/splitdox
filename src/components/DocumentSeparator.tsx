import React, { useState, useRef } from 'react';
import { Upload, FileText, Scissors, Download, Loader2, AlertCircle } from 'lucide-react';
import { PDFThumbnailViewer } from './PDFThumbnailViewer';
import { DocumentFlagPanel } from './DocumentFlagPanel';
import { PDFDocument } from 'pdf-lib';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { checkGate, recordUse, type Gate } from '../lib/usage';

interface DocumentBoundary {
  id: string;
  name: string;
  startPage: number;
  endPage?: number;
  type: string;
  copiesNeeded: number;
  recipients: string[];
}

interface DocumentSeparatorProps {
  onBlocked: (gate: Exclude<Gate, 'ok'>) => void;
}

export function DocumentSeparator({ onBlocked }: DocumentSeparatorProps) {
  const [file, setFile] = useState<File | null>(null);
  const [pdfData, setPdfData] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [boundaries, setBoundaries] = useState<DocumentBoundary[]>([]);
  const [processing, setProcessing] = useState(false);
  const [extractedDocs, setExtractedDocs] = useState<any[]>([]);
  const [currentView, setCurrentView] = useState<'upload' | 'results'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, profile } = useAuth();

  const trackDownload = async (fileName: string, pageSize: string, pageCount: number) => {
    try {
      // Guests are counted too (user_id null). Only generic metadata is logged, never file names or contents.
      await supabase.from('downloads').insert({
        user_id: user?.id ?? null,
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

    const gate = profile?.tier === 'pro' ? 'ok' : checkGate(!!user);
    if (gate !== 'ok') {
      onBlocked(gate);
      return;
    }

    setFile(selectedFile);
    setProcessing(true);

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

      const baseName = fileName.replace(/\.pdf$/i, '').trim() || 'document';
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
          fileName: `${baseName} - ltr.pdf`,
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
          fileName: `${baseName} - lgl.pdf`,
          url: url,
          blob: blob,
          pageCount: legalPages.length,
          pageSize: 'Legal (8.5" x 14")',
        });
      }

      setExtractedDocs(extracted);
      setCurrentView('results');
      recordUse();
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
        <div className="bg-white rounded-lg shadow-lg border-2 border-accent overflow-hidden">
          <div className="p-6 bg-ink text-white">
            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)' }}>Step 1: Upload Your PDF</h2>
            <p className="text-sm text-gray-200" style={{ fontFamily: 'var(--font-body)' }}>
              Select a multi-document PDF file from your computer
            </p>
          </div>

          <div className="p-8">
            <label
              htmlFor="pdf-upload"
              className={`block border-2 border-dashed rounded-lg p-12 text-center transition cursor-pointer ${
                isDragging
                  ? 'border-ok bg-ok/10 scale-[1.02]'
                  : 'border-accent hover:border-ok hover:bg-ok/5'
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
              <Upload className={`w-16 h-16 mx-auto mb-4 transition ${isDragging ? 'text-ok' : 'text-accent'}`} />
              <p className="text-lg font-semibold text-ink mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                {isDragging ? 'Drop PDF Here' : 'Drag & Drop or Click to Upload'}
              </p>
              <p className="text-sm text-muted" style={{ fontFamily: 'var(--font-body)' }}>
                Works with closing packages, legal documents, and any multi-section PDF
              </p>
            </label>

            <div className="mt-6 p-4 bg-paper-2 border border-line">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-ink flex-shrink-0 mt-0.5" />
                <div className="text-sm text-ink" style={{ fontFamily: 'var(--font-body)' }}>
                  <p className="font-medium mb-1" style={{ fontFamily: 'var(--font-display)' }}>What happens after upload?</p>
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
        <div className="bg-white rounded-lg shadow-lg border-2 border-accent overflow-hidden">
          <div className="p-12 text-center">
            <Loader2 className="w-16 h-16 text-ink mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-semibold text-ink mb-2" style={{ fontFamily: 'var(--font-display)' }}>Processing Your PDF</h3>
            <p className="text-muted" style={{ fontFamily: 'var(--font-body)' }}>Analyzing page sizes and grouping documents from {file?.name}...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg border-2 border-ok overflow-hidden">
        <div className="p-6 bg-ink text-white flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-display)' }}>Step 2: Download Your Documents</h2>
            <p className="text-sm text-gray-200" style={{ fontFamily: 'var(--font-body)' }}>
              {extractedDocs.length} {extractedDocs.length === 1 ? 'document' : 'documents'} grouped by page size from {file?.name}
            </p>
          </div>
          <button
            onClick={reset}
            className="px-6 py-2 bg-accent text-accent-fg rounded-md hover:bg-accent-hover transition font-medium"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Process Another PDF
          </button>
        </div>

        <div className="divide-y divide-accent/20">
          {extractedDocs.map((doc, index) => (
            <div key={index} className="p-6 hover:bg-ink/5 transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-accent rounded flex items-center justify-center">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink text-lg" style={{ fontFamily: 'var(--font-display)' }}>{doc.name}</h3>
                      <p className="text-sm text-muted" style={{ fontFamily: 'var(--font-body)' }}>{doc.pageSize}</p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm text-ink-2 ml-13" style={{ fontFamily: 'var(--font-mono)' }}>
                    <span className="font-medium">{doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'}</span>
                  </div>
                </div>
                <a
                  href={doc.url}
                  download={doc.fileName}
                  onClick={() => trackDownload(doc.name, doc.pageSize, doc.pageCount)}
                  className="flex items-center gap-2 px-6 py-3 bg-accent text-accent-fg rounded-md hover:bg-accent-hover transition font-medium shadow-sm"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 bg-accent/10 border-t border-accent/20">
          <p className="text-sm text-ink text-center" style={{ fontFamily: 'var(--font-body)' }}>
            <strong style={{ fontFamily: 'var(--font-display)' }}>Success!</strong> Your pages have been grouped by size. Click the download buttons above to save each file.
          </p>
        </div>
      </div>
    </div>
  );
}
