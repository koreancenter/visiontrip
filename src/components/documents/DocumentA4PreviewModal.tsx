import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Printer,
  X,
  ZoomIn,
  ZoomOut,
  Minimize2,
  SeparatorHorizontal,
  Download,
  FileText,
} from 'lucide-react';
import { OfficialDocument } from '../../types';
import { OfficialDocumentSheet, MarginPreset, MARGIN_MM_MAP } from './OfficialDocumentSheet';
import { downloadExportableHtmlDocument, escapeHtml } from '../../utils/documentText';

interface DocumentA4PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: Partial<OfficialDocument>;
}

const A4_HEIGHT_PX_AT_96DPI = 1122.52; // 297mm * 96 / 25.4
const ZOOM_STEPS = [0.6, 0.75, 0.85, 1, 1.15, 1.25];

export const DocumentA4PreviewModal: React.FC<DocumentA4PreviewModalProps> = ({
  isOpen,
  onClose,
  document,
}) => {
  const [zoom, setZoom] = useState<number>(0.9);
  const [marginPreset, setMarginPreset] = useState<MarginPreset>(
    document.docMarginPreset || 'normal'
  );
  const [showPageBreaks, setShowPageBreaks] = useState(true);
  const [pageCount, setPageCount] = useState(1);
  const sheetMeasureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMarginPreset(document.docMarginPreset || 'normal');
      // Auto fit on smaller screens
      if (window.innerWidth < 900) {
        setZoom(0.6);
      } else {
        setZoom(0.85);
      }
    }
  }, [isOpen, document.docMarginPreset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !sheetMeasureRef.current) return;
    const el = sheetMeasureRef.current;
    const updatePages = () => {
      const h = el.scrollHeight || A4_HEIGHT_PX_AT_96DPI;
      setPageCount(Math.max(1, Math.ceil((h - 4) / A4_HEIGHT_PX_AT_96DPI)));
    };
    updatePages();
    const ro = new ResizeObserver(updatePages);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, document.content, document.attachments, marginPreset, document.docFontSize, document.docLineHeight]);

  if (!isOpen) return null;

  const handlePrintA4 = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const sheetEl = sheetMeasureRef.current?.querySelector('.ProseMirror');
    const bodyHtml =
      sheetEl?.innerHTML ||
      `<p>${escapeHtml(document.content || '').replace(/\n/g, '<br>')}</p>`;
    downloadExportableHtmlDocument({
      title: document.title || '공문',
      docNumber: document.docNumber || 'DRAFT',
      dispatchDate: document.dispatchDate || '',
      senderName: document.senderName || '',
      senderContact: document.senderContact || '',
      senderAddress: document.senderAddress,
      recipientName: document.recipientName || '',
      recipientEmail: document.recipientEmail,
      via: document.via,
      bodyHtml,
      attachments: document.attachments,
      showSeal: document.showSeal,
      sealText: document.sealText,
      fontFamily: document.docFontFamily,
    });
  };

  const cycleMargin = () => {
    const order: MarginPreset[] = ['narrow', 'normal', 'wide'];
    const idx = order.indexOf(marginPreset);
    setMarginPreset(order[(idx + 1) % order.length]);
  };

  const handleZoomOut = () => {
    const prev = [...ZOOM_STEPS].reverse().find((z) => z < zoom - 0.01);
    setZoom(prev ?? ZOOM_STEPS[0]);
  };

  const handleZoomIn = () => {
    const next = ZOOM_STEPS.find((z) => z > zoom + 0.01);
    setZoom(next ?? ZOOM_STEPS[ZOOM_STEPS.length - 1]);
  };

  const handleFit = () => {
    const available = Math.max(320, window.innerWidth - 64);
    const fitScale = Math.min(1, Number((available / 794).toFixed(2)));
    setZoom(Math.max(0.45, fitScale));
  };

  return createPortal(
    <div
      id="a4-preview-modal"
      className="fixed inset-0 z-[100] bg-[#0F172A]/80 backdrop-blur-xs flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="A4 용지 미리보기"
    >
      {/* Top Toolbar */}
      <div className="no-print px-4 py-2.5 bg-surface border-b border-line flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="w-4 h-4 text-accent shrink-0" />
          <span className="text-[14px] font-extrabold text-ink truncate">
            A4 미리보기
          </span>
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-[4px] bg-elevated border border-line text-ink-secondary shrink-0 tabular-nums">
            210×297mm · {pageCount}p
          </span>
          <span className="hidden sm:inline text-[11px] font-mono text-ink-muted shrink-0">
            여백 {MARGIN_MM_MAP[marginPreset].label}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleZoomOut}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink hover:bg-surface-hover-strong border border-transparent hover:border-line transition cursor-pointer flex items-center justify-center"
            title="축소"
            aria-label="축소"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="w-11 text-center text-[12px] font-mono font-bold text-ink tabular-nums select-none">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink hover:bg-surface-hover-strong border border-transparent hover:border-line transition cursor-pointer flex items-center justify-center"
            title="확대"
            aria-label="확대"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleFit}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink hover:bg-surface-hover-strong border border-transparent hover:border-line transition cursor-pointer flex items-center justify-center"
            title="너비에 맞추기"
            aria-label="너비에 맞추기"
          >
            <Minimize2 className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-line-strong mx-1" />

          <button
            type="button"
            onClick={cycleMargin}
            className="h-8 px-2 rounded-[4px] text-[11px] font-mono font-bold text-ink-secondary hover:text-ink bg-elevated hover:bg-surface-hover-strong border border-line transition cursor-pointer flex items-center justify-center"
            title="여백 전환 (14mm / 20mm / 25mm)"
            aria-label="여백 전환"
          >
            {MARGIN_MM_MAP[marginPreset].label}
          </button>

          <button
            type="button"
            onClick={() => setShowPageBreaks((prev) => !prev)}
            className={`w-8 h-8 rounded-[4px] border transition cursor-pointer flex items-center justify-center ${
              showPageBreaks
                ? 'bg-accent-soft text-accent border-accent-soft-border'
                : 'text-ink-secondary border-transparent hover:text-ink hover:bg-surface-hover-strong'
            }`}
            title="페이지 구분선 표시/숨김"
            aria-label="페이지 구분선 표시/숨김"
          >
            <SeparatorHorizontal className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-line-strong mx-1" />

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-elevated hover:bg-surface-hover-strong border border-line transition cursor-pointer flex items-center justify-center"
            title="인쇄용 HTML 문서 다운로드"
            aria-label="인쇄용 HTML 문서 다운로드"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handlePrintA4}
            className="w-8 h-8 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink border border-accent transition cursor-pointer flex items-center justify-center"
            title="A4 인쇄 / PDF 저장"
            aria-label="A4 인쇄 / PDF 저장"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink hover:bg-surface-hover-strong border border-transparent hover:border-line transition cursor-pointer flex items-center justify-center ml-1"
            title="미리보기 닫기 (Esc)"
            aria-label="미리보기 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable A4 Desk Canvas */}
      <div className="a4-preview-scroll flex-1 overflow-auto p-6 sm:p-10 flex justify-center items-start bg-[#CBD5E1] dark:bg-[#09090B]">
        <div
          className="origin-top transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            marginBottom: `${Math.max(0, (pageCount * A4_HEIGHT_PX_AT_96DPI * (zoom - 1)))}px`,
          }}
        >
          <div ref={sheetMeasureRef} className="relative">
            <OfficialDocumentSheet
              document={document}
              isA4Paper={true}
              marginOverride={marginPreset}
              sheetId="printable-a4-sheet"
            />

            {/* Dashed A4 Page Break Guides (screen only) */}
            {showPageBreaks && pageCount > 1 && (
              <div className="no-print pointer-events-none absolute inset-0">
                {Array.from({ length: pageCount - 1 }).map((_, idx) => {
                  const topMm = (idx + 1) * 297;
                  return (
                    <div
                      key={idx}
                      style={{ top: `${topMm}mm` }}
                      className="absolute left-0 right-0 border-t-2 border-dashed border-[#B91C1C]/60 flex justify-end"
                    >
                      <span className="bg-[#B91C1C] text-white text-[10px] font-mono font-bold px-1.5 py-0.5 -mt-2.5 mr-2 rounded-[2px]">
                        {idx + 2}페이지 시작
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    window.document.body
  );
};
