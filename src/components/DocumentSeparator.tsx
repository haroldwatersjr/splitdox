import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Download, AlertCircle } from 'lucide-react';
import { SortStage, type SortPage } from './SortStage';
import { renderThumbnails } from '../lib/thumbnails';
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
  usage?: React.ReactNode;
  // Goes up each time a button outside this card asks for the sample.
  sampleRequest?: number;
}

// Long enough to see the bar and let the browser paint between steps.
const paint = () => new Promise<void>(resolve => setTimeout(resolve, 30));

export function DocumentSeparator({ onBlocked, usage, sampleRequest = 0 }: DocumentSeparatorProps) {
  const [file, setFile] = useState<File | null>(null);
  const [pdfData, setPdfData] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [boundaries, setBoundaries] = useState<DocumentBoundary[]>([]);
  const [progress, setProgress] = useState({ pct: 0, label: '' });
  const [sortPages, setSortPages] = useState<SortPage[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [extractedDocs, setExtractedDocs] = useState<any[]>([]);
  const [currentView, setCurrentView] = useState<'upload' | 'processing' | 'results'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // The sample package is free: it doesn't use an allowance or count as a download.
  const isSample = useRef(false);
  const { user, profile } = useAuth();

  const trackDownload = async (fileName: string, pageSize: string, pageCount: number) => {
    if (isSample.current) return;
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

    const gate = isSample.current || profile?.tier === 'pro' ? 'ok' : checkGate(!!user);
    if (gate !== 'ok') {
      onBlocked(gate);
      return;
    }

    setFile(selectedFile);
    setProgress({ pct: 5, label: 'Opening your PDF' });
    setCurrentView('processing');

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
      reset();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      isSample.current = false;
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
      isSample.current = false;
      await processFile(files[0]);
    }
  };

  const trySample = async () => {
    try {
      const res = await fetch('/sample-closing-package.pdf');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      isSample.current = true;
      await processFile(new File([await res.blob()], 'Sample closing package.pdf', { type: 'application/pdf' }));
    } catch (error) {
      console.error('Error loading sample:', error);
      alert('Could not load the sample. Please try again.');
    }
  };

  const handledRequest = useRef(0);
  useEffect(() => {
    if (sampleRequest > handledRequest.current) {
      handledRequest.current = sampleRequest;
      trySample();
    }
  }, [sampleRequest]);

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
    const started = performance.now();
    try {
      await paint();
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

      setProgress({ pct: 35, label: `Sorting ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` });
      await paint();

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

      setProgress({ pct: 60, label: 'Building your files' });
      await paint();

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

      setSeconds((performance.now() - started) / 1000);
      setProgress({ pct: 80, label: 'Drawing page previews' });
      await paint();
      const legal = new Set(legalPages);
      const shown = Array.from({ length: Math.min(pageCount, 12) }, (_, i) => i);
      const images = await renderThumbnails(arrayBuffer, shown.length);
      setSortPages(shown.map(i => ({ number: i + 1, legal: legal.has(i), src: images[i] })));

      setExtractedDocs(extracted);
      setCurrentView('results');
      if (!isSample.current) recordUse();
    } catch (error) {
      console.error('Error extracting documents:', error);
      alert('Failed to extract documents. Please try again.');
      reset();
    }
  };

  const reset = () => {
    setFile(null);
    setPdfData(null);
    setTotalPages(0);
    setBoundaries([]);
    setExtractedDocs([]);
    setSortPages([]);
    setCurrentView('upload');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const card = 'max-w-4xl mx-auto bg-white border-2 border-ink overflow-hidden';
  const display = { fontFamily: 'var(--font-display)' };
  const header = (title: string, sub: React.ReactNode) => (
    <div className="p-5 sm:p-6 bg-ink text-white">
      <h2 className="text-xl sm:text-2xl font-bold mb-1" style={display}>{title}</h2>
      <p className="text-sm text-gray-200 break-words">{sub}</p>
      {usage}
    </div>
  );

  if (currentView === 'upload') {
    return (
      <div className={card}>
        {header('Upload your PDF', 'Select a multi-document PDF file from your computer')}
        <div className="p-4 sm:p-8">
          <div className="mb-5 flex flex-col sm:flex-row items-center gap-4 sm:gap-5 border-2 border-accent bg-accent/10 p-4 sm:p-5 text-center sm:text-left">
            <div className="flex items-end gap-1 shrink-0" aria-hidden="true">
              {[0, 1, 2, 3].map(i => <span key={i} className="block w-5 h-7 bg-white border-2 border-ink" />)}
              {[4, 5].map(i => <span key={i} className="block w-5 h-9 bg-white border-2 border-accent" />)}
            </div>
            <div className="flex-1">
              <p className="text-lg font-extrabold text-ink" style={display}>Not ready to use a client's file?</p>
              <p className="text-sm text-muted">Watch a made-up 6-page package split. Free, and it doesn't use a package.</p>
            </div>
            <button type="button" onClick={trySample} className="w-full sm:w-auto whitespace-nowrap px-5 py-3 bg-ink text-paper font-extrabold hover:bg-ink-2 transition" style={display}>
              Try the sample
            </button>
          </div>

          <label
            htmlFor="pdf-upload"
            className={`block border-2 border-dashed p-6 sm:p-12 text-center transition cursor-pointer focus-within:ring-2 focus-within:ring-accent ${
              isDragging ? 'border-ok bg-ok/10' : 'border-line hover:border-accent'
            }`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileSelect} className="sr-only" id="pdf-upload" />
            <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-ok' : 'text-ink'}`} />
            <span className="inline-block px-8 py-3 bg-accent text-accent-fg font-extrabold text-lg mb-3" style={display}>
              {isDragging ? 'Drop it here' : 'Choose a PDF'}
            </span>
            <span className="block text-sm text-muted">or drag it here. Closing packages and any multi-page PDF.</span>
          </label>

          <div className="mt-5 flex gap-3 text-sm text-muted">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>Letter pages (8.5" x 11") and legal pages (8.5" x 14") come back as two separate PDFs.</p>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'processing') {
    return (
      <div className={card}>
        {header('Splitting your PDF', file?.name ?? '')}
        <div className="p-4 sm:p-8" role="status">
          <div className="relative h-14 border-2 border-ink overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-accent transition-all duration-300" style={{ width: `${progress.pct}%` }} />
            <span className="relative flex h-full items-center justify-center px-3 font-extrabold text-ink text-center" style={display}>
              {progress.label}
            </span>
          </div>
          <div className="mt-6 space-y-3" aria-hidden="true">
            {[0, 1].map(i => (
              <div key={i} className="flex items-center gap-4 motion-safe:animate-pulse">
                <div className="w-10 h-10 bg-paper-2" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/2 bg-paper-2" />
                  <div className="h-3 w-1/3 bg-paper-2" />
                </div>
                <div className="h-10 w-28 bg-paper-2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={card}>
      {header('Download your documents', <>
        You split <strong className="text-accent text-base break-all">{file?.name}</strong> into {extractedDocs.length} {extractedDocs.length === 1 ? 'file' : 'files'} by page size.
      </>)}

      <div className="relative px-4 sm:px-8 pt-6 pb-2">
        <div className="finish-stamp" aria-hidden="true">
          <strong>SPLIT</strong>
          <span>in {Math.max(seconds, 0.1).toFixed(1)} s</span>
          <span>nothing uploaded</span>
        </div>
        <p className="sr-only" role="status">Split in {Math.max(seconds, 0.1).toFixed(1)} seconds. Nothing was uploaded.</p>
        <SortStage pages={sortPages} total={totalPages} />
      </div>

      <div className="divide-y divide-line border-t border-line">
        {extractedDocs.map((doc, index) => (
          <div key={index} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <FileText className="w-9 h-9 shrink-0 text-ink" />
              <div className="min-w-0">
                <h3 className="font-extrabold text-accent-strong text-lg break-all" style={display}>{doc.fileName}</h3>
                <p className="text-sm text-muted">{doc.name} · {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'}, {doc.pageSize}</p>
              </div>
            </div>
            <a
              href={doc.url}
              download={doc.fileName}
              onClick={() => trackDownload(doc.name, doc.pageSize, doc.pageCount)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-accent text-accent-fg hover:bg-accent-hover transition font-bold"
              style={display}
            >
              <Download className="w-4 h-4" />
              Download
            </a>
          </div>
        ))}
      </div>
      <div className="p-4 sm:p-6 border-t border-line text-center">
        <button onClick={reset} className="px-6 py-2.5 border-2 border-ink text-ink font-bold hover:bg-ink hover:text-paper transition" style={display}>
          Split another PDF
        </button>
      </div>
    </div>
  );
}
