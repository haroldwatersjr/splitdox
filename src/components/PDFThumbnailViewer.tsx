import React, { useEffect, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Flag } from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface DocumentBoundary {
  id: string;
  name: string;
  startPage: number;
  endPage?: number;
}

interface PDFThumbnailViewerProps {
  pdfData: ArrayBuffer;
  totalPages: number;
  boundaries: DocumentBoundary[];
  onPageClick: (pageNumber: number) => void;
}

export function PDFThumbnailViewer({
  pdfData,
  totalPages,
  boundaries,
  onPageClick,
}: PDFThumbnailViewerProps) {
  const [loadedPages, setLoadedPages] = useState<Set<number>>(new Set());

  const isBoundaryStart = (pageNum: number) => {
    return boundaries.some(b => b.startPage === pageNum);
  };

  const getBoundaryForPage = (pageNum: number) => {
    return boundaries.find(b => b.startPage <= pageNum && (!b.endPage || b.endPage >= pageNum));
  };

  const handlePageClick = (pageNum: number) => {
    if (!isBoundaryStart(pageNum)) {
      onPageClick(pageNum);
    }
  };

  const onPageLoadSuccess = (pageNum: number) => {
    setLoadedPages(prev => new Set(prev).add(pageNum));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border-2 border-[#C6A451] p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-[#203167] mb-2">Document Pages</h3>
        <p className="text-sm text-gray-700">
          Click on a page to mark it as the start of a new document
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 max-h-[600px] overflow-y-auto pr-2">
        <Document
          file={pdfData}
          loading={
            <div className="col-span-full text-center py-8 text-gray-500">
              Loading PDF...
            </div>
          }
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
            const isStart = isBoundaryStart(pageNum);
            const boundary = getBoundaryForPage(pageNum);
            const colors = [
              'border-[#203167] bg-[#203167]/10',
              'border-[#11A851] bg-[#11A851]/10',
              'border-[#C6A451] bg-[#C6A451]/10',
              'border-blue-500 bg-blue-50',
              'border-orange-500 bg-orange-50',
              'border-teal-500 bg-teal-50',
            ];
            const colorIndex = boundary ? boundaries.indexOf(boundary) % colors.length : 0;
            const borderColor = boundary ? colors[colorIndex] : 'border-gray-200';

            return (
              <div key={pageNum} className="relative">
                <button
                  onClick={() => handlePageClick(pageNum)}
                  className={`relative w-full border-2 rounded-lg overflow-hidden transition-all hover:shadow-md ${
                    isStart
                      ? 'ring-2 ring-[#11A851] cursor-default'
                      : 'cursor-pointer hover:border-[#11A851]'
                  } ${borderColor}`}
                >
                  <Page
                    pageNumber={pageNum}
                    width={120}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    loading={
                      <div className="w-full aspect-[8.5/11] bg-gray-100 flex items-center justify-center">
                        <span className="text-xs text-gray-400">Loading...</span>
                      </div>
                    }
                    onLoadSuccess={() => onPageLoadSuccess(pageNum)}
                  />

                  {isStart && (
                    <div className="absolute top-1 left-1 bg-[#11A851] text-white p-1 rounded shadow-lg">
                      <Flag className="w-3 h-3" />
                    </div>
                  )}

                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                    <div className="text-white text-xs font-medium text-center">
                      {pageNum}
                    </div>
                  </div>
                </button>

                {isStart && boundary && (
                  <div className="mt-1 text-xs font-medium text-gray-700 truncate text-center">
                    {boundary.name}
                  </div>
                )}
              </div>
            );
          })}
        </Document>
      </div>

      <div className="mt-4 p-3 bg-[#11A851]/10 border border-[#11A851]/30 rounded-md">
        <p className="text-sm text-[#203167]">
          <strong>Tip:</strong> Click on the first page of each document to mark where it starts.
          The system will automatically determine where each document ends.
        </p>
      </div>
    </div>
  );
}
