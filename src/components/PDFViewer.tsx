'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { AnswerRegion } from '@/types';

interface ActiveHighlight {
  regions: AnswerRegion[];
  label: string;
  color?: 'orange' | 'green';
}

interface PDFViewerProps {
  base64Data: string;
  mimeType: string;
  activeHighlight: ActiveHighlight | null;
  allHighlights?: { regions: AnswerRegion[]; label: string }[];
  onPageCount?: (count: number) => void;
}

interface RenderedPage {
  pageNum: number;
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

export default function PDFViewer({
  base64Data,
  mimeType,
  activeHighlight,
  allHighlights = [],
  onPageCount,
}: PDFViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderedPages, setRenderedPages] = useState<RenderedPage[]>([]);
  const [zoom, setZoom] = useState(1.0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pdfDocRef = useRef<unknown>(null);

  // Load and render PDF
  const renderPDF = useCallback(async (scale: number) => {
    if (!base64Data) return;

    try {
      setIsLoading(true);
      setError(null);

      // Dynamically import pdfjs to avoid SSR issues
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

      let pdfDoc = pdfDocRef.current;

      if (!pdfDoc) {
        let pdfData: Uint8Array;

        if (mimeType === 'application/pdf') {
          // Decode base64 PDF
          const binaryString = atob(base64Data);
          pdfData = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            pdfData[i] = binaryString.charCodeAt(i);
          }
          const loadingTask = pdfjsLib.getDocument({ data: pdfData });
          pdfDoc = await loadingTask.promise;
        } else {
          // Image file - create a single-page canvas from image
          const img = new Image();
          img.src = `data:${mimeType};base64,${base64Data}`;
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });

          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0);

          setRenderedPages([{
            pageNum: 1,
            canvas,
            width: img.naturalWidth,
            height: img.naturalHeight,
          }]);
          setTotalPages(1);
          onPageCount?.(1);
          setIsLoading(false);
          return;
        }

        pdfDocRef.current = pdfDoc;
      }

      const pdf = pdfDoc as { numPages: number; getPage: (n: number) => Promise<unknown> };
      const numPages = pdf.numPages;
      setTotalPages(numPages);
      onPageCount?.(numPages);

      const pages: RenderedPage[] = [];

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum) as {
          getViewport: (opts: { scale: number }) => { width: number; height: number };
          render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<void> };
        };
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport }).promise;

        pages.push({
          pageNum,
          canvas,
          width: viewport.width,
          height: viewport.height,
        });
      }

      setRenderedPages(pages);
      setIsLoading(false);
    } catch (err) {
      console.error('PDF render error:', err);
      setError('Failed to render the document. Please try again.');
      setIsLoading(false);
    }
  }, [base64Data, mimeType, onPageCount]);

  useEffect(() => {
    pdfDocRef.current = null;
    renderPDF(zoom);
  }, [base64Data, mimeType]); 

  // Re-render on zoom change (debounced)
  useEffect(() => {
    pdfDocRef.current = null;
    const timer = setTimeout(() => renderPDF(zoom), 100);
    return () => clearTimeout(timer);
  }, [zoom, renderPDF]);

  // Scroll to active highlight's page
  useEffect(() => {
    if (!activeHighlight || activeHighlight.regions.length === 0) return;
    const firstRegion = activeHighlight.regions[0];
    const pageEl = pageRefs.current[firstRegion.page - 1];
    if (pageEl) {
      pageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setCurrentPage(firstRegion.page);
    }
  }, [activeHighlight]);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleZoomReset = () => setZoom(1);

  const goToPage = (page: number) => {
    const el = pageRefs.current[page - 1];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setCurrentPage(page);
    }
  };

  // Get highlights for a specific page
  const getPageHighlights = (pageNum: number) => {
    const highlights: { region: AnswerRegion; label: string; isActive: boolean }[] = [];

    // All highlights (inactive)
    allHighlights.forEach(({ regions, label }) => {
      regions
        .filter((r) => r.page === pageNum)
        .forEach((r) => highlights.push({ region: r, label, isActive: false }));
    });

    // Active highlight (override)
    if (activeHighlight) {
      activeHighlight.regions
        .filter((r) => r.page === pageNum)
        .forEach((r) => {
          const existing = highlights.findIndex(
            (h) => h.label === activeHighlight.label && h.region.page === r.page
          );
          if (existing >= 0) {
            highlights[existing].isActive = true;
          } else {
            highlights.push({ region: r, label: activeHighlight.label, isActive: true });
          }
        });
    }

    return highlights;
  };

  return (
    <div className="pdf-viewer-panel">
      {/* Toolbar */}
      <div className="pdf-toolbar">
        <span className="pdf-toolbar-title">Answer Sheet</span>

        <div className="pdf-toolbar-controls">
          {/* Zoom controls */}
          <button className="pdf-toolbar-btn" onClick={handleZoomOut} aria-label="Zoom out" title="Zoom out">−</button>
          <button className="pdf-zoom-display" onClick={handleZoomReset} title="Reset zoom">
            {Math.round(zoom * 100)}%
          </button>
          <button className="pdf-toolbar-btn" onClick={handleZoomIn} aria-label="Zoom in" title="Zoom in">+</button>

          <div className="pdf-divider" />

          {/* Page navigation */}
          <div className="pdf-page-info">
            <button
              className="pdf-page-btn"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Previous page"
            >‹</button>
            Page {currentPage} of {totalPages || '…'}
            <button
              className="pdf-page-btn"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
            >›</button>
          </div>
        </div>
      </div>

      {/* Canvas area */}
      <div className="pdf-canvas-container" ref={containerRef}>
        {isLoading && (
          <div className="empty-state">
            <div className="processing-icon-box" style={{ width: 60, height: 60, fontSize: 28 }}>✦</div>
            <div className="empty-state-title">Rendering document…</div>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <span className="error-banner-icon">⚠️</span>
            <span className="error-banner-text">{error}</span>
          </div>
        )}

        {!isLoading && !error && renderedPages.map((page, idx) => {
          const pageHighlights = getPageHighlights(page.pageNum);

          return (
            <div
              key={page.pageNum}
              className="pdf-page-wrapper"
              ref={(el) => { pageRefs.current[idx] = el; }}
              style={{ width: page.width, height: page.height }}
              data-page={page.pageNum}
            >
              {/* Render canvas */}
              <canvas
                ref={(canvasEl) => {
                  if (canvasEl && page.canvas) {
                    const ctx = canvasEl.getContext('2d');
                    if (ctx) {
                      canvasEl.width = page.canvas.width;
                      canvasEl.height = page.canvas.height;
                      ctx.drawImage(page.canvas, 0, 0);
                    }
                  }
                }}
              />

              {/* Highlight overlays */}
              {pageHighlights.map(({ region, label, isActive }, hIdx) => (
                <div
                  key={`${label}-${hIdx}`}
                  className={`highlight-overlay ${isActive ? 'active' : 'inactive'}`}
                  style={{
                    left: `${region.bbox.x * 100}%`,
                    top: `${region.bbox.y * 100}%`,
                    width: `${region.bbox.width * 100}%`,
                    height: `${region.bbox.height * 100}%`,
                  }}
                  aria-label={`Answer region for ${label}`}
                >
                  {isActive && (
                    <div className="highlight-label">{label}</div>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
