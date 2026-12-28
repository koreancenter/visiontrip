import React from 'react';
import { Building2, Paperclip } from 'lucide-react';
import { OfficialDocument } from '../../types';
import { UniversalRichEditor } from '../UniversalRichEditor';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

export type MarginPreset = 'narrow' | 'normal' | 'wide';

export const MARGIN_MM_MAP: Record<MarginPreset, { pad: string; label: string }> = {
  narrow: { pad: '14mm', label: '14mm' },
  normal: { pad: '20mm', label: '20mm' },
  wide: { pad: '25mm', label: '25mm' },
};

export interface OfficialDocumentSheetProps {
  document: Partial<OfficialDocument>;
  isA4Paper?: boolean;
  marginOverride?: MarginPreset;
  showAuditLog?: boolean;
  sheetId?: string;
}

export const OfficialDocumentSheet: React.FC<OfficialDocumentSheetProps> = ({
  document,
  isA4Paper = false,
  marginOverride,
  showAuditLog = false,
  sheetId,
}) => {
  const { mask } = useSecurityCamouflage();

  const fontFamily = document.docFontFamily === 'serif' ? 'font-serif' : 'font-sans';
  const fontSizeClass =
    document.docFontSize === 'sm'
      ? 'text-[13px]'
      : document.docFontSize === 'lg'
      ? 'text-[15.5px]'
      : 'text-[14px]';
  const lineHeightClass =
    document.docLineHeight === 'compact'
      ? 'leading-[1.45]'
      : document.docLineHeight === 'relaxed'
      ? 'leading-[1.9]'
      : 'leading-[1.65]';

  const marginPreset: MarginPreset = marginOverride || document.docMarginPreset || 'normal';
  const marginPad = MARGIN_MM_MAP[marginPreset].pad;
  const showSeal = document.showSeal !== false;
  const showLetterhead = document.showLetterhead !== false;
  const sealText = (document.sealText || '공 식').trim();
  const viaText = document.via ?? '대외협력처 / 선교위원회 사무국';
  const addressText = document.senderAddress ?? '우편: 04000 대한민국 서울특별시';

  // In A4 Paper mode we always render crisp white paper with dark slate ink regardless of dark theme
  const paperSurfaceClasses = isA4Paper
    ? 'a4-paper-sheet bg-white text-[#0F172A] border border-[#CBD5E1] shadow-lg'
    : 'bg-white dark:bg-sub rounded-[6px] border border-line-strong border-t-4 border-t-accent shadow-sm dark:shadow-none';

  return (
    <div
      id={sheetId}
      className={`relative ${paperSurfaceClasses} ${fontFamily}`}
      style={
        isA4Paper
          ? {
              width: '210mm',
              minHeight: '297mm',
              padding: marginPad,
              boxSizing: 'border-box',
              color: '#0F172A',
              backgroundColor: '#FFFFFF',
            }
          : undefined
      }
    >
      <div className={isA4Paper ? '' : 'p-6 sm:p-10'}>
        {/* Header: Organization Letterhead */}
        <div
          className={`pb-4 mb-5 text-center space-y-1.5 border-b-2 ${
            isA4Paper ? 'border-[#1B4332]' : 'border-accent'
          }`}
        >
          {showLetterhead && (
            <div
              className={`flex items-center justify-center gap-1.5 text-[11px] tracking-wider uppercase font-bold ${
                isA4Paper ? 'text-[#64748B]' : 'text-ink-muted'
              }`}
            >
              <Building2 className={`w-3.5 h-3.5 ${isA4Paper ? 'text-[#1B4332]' : 'text-accent'}`} />
              <span>Republic of Korea &amp; Global Delegation Operation Headquarters</span>
            </div>
          )}
          <h1
            className={`font-extrabold tracking-tight font-serif ${
              isA4Paper ? 'text-[24px] text-[#0F172A]' : 'text-[24px] sm:text-[28px] text-ink'
            }`}
          >
            {mask(document.senderName || '발신 기관명')}
          </h1>
          <p
            className={`text-[12px] font-mono font-medium ${
              isA4Paper ? 'text-[#475569]' : 'text-ink-muted'
            }`}
          >
            {mask(addressText)} / {mask(document.senderContact || '')}
          </p>
        </div>

        {/* Metadata Table */}
        <div
          className={`border-t-2 border-b-2 py-3.5 px-4 text-[13px] space-y-1.5 font-sans mb-5 rounded-[4px] ${
            isA4Paper
              ? 'border-[#0F172A]/25 bg-[#F8FAFC] text-[#334155]'
              : 'border-[#0F172A]/20 dark:border-line-strong bg-elevated text-ink-secondary'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <div>
              <span
                className={`font-extrabold w-20 inline-block ${
                  isA4Paper ? 'text-[#334155]' : 'text-ink-secondary dark:text-ink-muted'
                }`}
              >
                문서번호 :
              </span>
              <span
                className={`font-mono tabular-nums font-bold ${
                  isA4Paper ? 'text-[#1B4332]' : 'text-accent'
                }`}
              >
                {document.docNumber || '-'}
              </span>
            </div>
            <div>
              <span
                className={`font-extrabold w-20 inline-block ${
                  isA4Paper ? 'text-[#334155]' : 'text-ink-secondary dark:text-ink-muted'
                }`}
              >
                시행일자 :
              </span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  isA4Paper ? 'text-[#0F172A]' : 'text-ink'
                }`}
              >
                {document.dispatchDate || '-'}
              </span>
            </div>
          </div>
          <div>
            <span
              className={`font-extrabold w-20 inline-block ${
                isA4Paper ? 'text-[#334155]' : 'text-ink-secondary dark:text-ink-muted'
              }`}
            >
              수 신 처 :
            </span>
            <span className={`font-extrabold ${isA4Paper ? 'text-[#0F172A]' : 'text-ink'}`}>
              {mask(document.recipientName || '-')}
            </span>
            {document.recipientEmail && (
              <span
                className={`ml-2 font-mono text-[12px] ${
                  isA4Paper ? 'text-[#64748B]' : 'text-ink-muted'
                }`}
              >
                ({document.recipientEmail})
              </span>
            )}
          </div>
          {viaText && (
            <div>
              <span
                className={`font-extrabold w-20 inline-block ${
                  isA4Paper ? 'text-[#334155]' : 'text-ink-secondary dark:text-ink-muted'
                }`}
              >
                경 유 :
              </span>
              <span className="font-medium">{mask(viaText)}</span>
            </div>
          )}
          <div
            className={`pt-2 mt-1 border-t ${isA4Paper ? 'border-[#CBD5E1]' : 'border-line'}`}
          >
            <span
              className={`font-extrabold w-20 inline-block ${
                isA4Paper ? 'text-[#334155]' : 'text-ink-secondary dark:text-ink-muted'
              }`}
            >
              제 목 :
            </span>
            <span
              className={`font-extrabold text-[15px] ${
                isA4Paper ? 'text-[#0F172A]' : 'text-ink'
              }`}
            >
              {mask(document.title || '(제목 없음)')}
            </span>
          </div>
        </div>

        {/* Main Content Body */}
        <div className="py-1 min-h-[160px]">
          <UniversalRichEditor
            content={document.content || ''}
            onChange={() => {}}
            editable={false}
            className={`border-0 shadow-none bg-transparent ${isA4Paper ? 'a4-editor-content' : ''}`}
            contentClassName={`!p-0 ${fontFamily} ${fontSizeClass} ${lineHeightClass} ${
              isA4Paper ? '!text-[#0F172A]' : ''
            }`}
            minHeight="160px"
          />
        </div>

        {/* Attachments Section */}
        {document.attachments && document.attachments.length > 0 && (
          <div
            className={`mt-6 pt-4 border-t text-[13px] ${
              isA4Paper ? 'border-[#CBD5E1]' : 'border-line'
            }`}
          >
            <div
              className={`font-extrabold mb-2 flex items-center gap-1.5 ${
                isA4Paper ? 'text-[#0F172A]' : 'text-ink'
              }`}
            >
              <Paperclip
                className={`w-3.5 h-3.5 ${isA4Paper ? 'text-[#1B4332]' : 'text-accent'}`}
              />
              <span>[붙임 서류]</span>
            </div>
            <ul
              className={`space-y-1 pl-5 list-disc leading-relaxed ${
                isA4Paper ? 'text-[#334155]' : 'text-ink-secondary'
              }`}
            >
              {document.attachments.map((att, idx) => (
                <li key={idx} className="font-medium">
                  {mask(att)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer Sign-off & Official Stamp Seal */}
        <div
          className={`mt-10 pt-5 border-t-2 flex items-center justify-between gap-4 break-inside-avoid ${
            isA4Paper ? 'border-[#0F172A]/25' : 'border-[#0F172A]/20 dark:border-line-strong'
          }`}
        >
          <div>
            <div
              className={`text-[12px] font-medium ${
                isA4Paper ? 'text-[#64748B]' : 'text-ink-muted'
              }`}
            >
              위와 같이 정식 공문을 발송합니다.
            </div>
            <div
              className={`text-[19px] font-extrabold mt-1 font-serif ${
                isA4Paper ? 'text-[#0F172A]' : 'text-ink'
              }`}
            >
              {mask(document.senderName || '발신 기관명')}
            </div>
          </div>

          {showSeal && (
            <div
              className={`relative w-[82px] h-[82px] rounded-full border-2 flex flex-col items-center justify-center p-1 font-serif text-[11px] font-bold text-center leading-tight select-none rotate-[-6deg] shrink-0 ${
                isA4Paper
                  ? 'border-[#B91C1C]/75 text-[#B91C1C] bg-[#FEF2F2]/70'
                  : 'border-[#B91C1C]/70 text-[#B91C1C] bg-[#FEF2F2]/70 dark:border-[#FCA5A5]/70 dark:text-[#FCA5A5] dark:bg-status-coral-soft'
              }`}
            >
              <div className="tracking-wider">대한민국</div>
              <div
                className={`border-t border-b my-0.5 py-0.5 w-full text-center font-extrabold ${
                  isA4Paper
                    ? 'border-[#B91C1C]/75'
                    : 'border-[#B91C1C]/70 dark:border-[#FCA5A5]/70'
                }`}
              >
                {sealText}
              </div>
              <div className="tracking-wider">직 인</div>
            </div>
          )}
        </div>

        {/* Email Dispatch Audit Log & Status History (hidden in A4 print preview) */}
        {showAuditLog && !isA4Paper && (
          <div className="no-print mt-8 pt-4 border-t border-dashed border-line-strong text-[13px] text-ink-muted flex flex-wrap items-center justify-between gap-2 bg-elevated p-4 rounded-[4px]">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-ink">발송 현황:</span>
              <span className="font-semibold text-ink-secondary">
                {document.status === '발송완료'
                  ? `이메일 발송 완료 (${
                      document.sentAt ? new Date(document.sentAt).toLocaleString('ko-KR') : ''
                    })`
                  : document.status || '초안'}
              </span>
            </div>

            {document.lastEmailLogs && document.lastEmailLogs.length > 0 && (
              <div className="text-[13px] text-ink-secondary font-mono font-semibold">
                최근 발송처: {document.lastEmailLogs[0].sentTo}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
