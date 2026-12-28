import React, { useState } from 'react';
import {
  Printer,
  Mail,
  Share2,
  Phone,
  Check,
  FileText,
  ArrowLeft,
  Plus,
  Sparkles,
  FileSearch,
  Copy,
  Download,
} from 'lucide-react';
import { OfficialDocument } from '../../types';
import { UniversalActionGroup } from '../UniversalActionGroup';
import { ActionableEmptyState } from '../ActionableEmptyState';
import { OfficialDocumentSheet } from './OfficialDocumentSheet';
import { DocumentA4PreviewModal } from './DocumentA4PreviewModal';
import { downloadExportableHtmlDocument, escapeHtml } from '../../utils/documentText';
import { CamouflageText } from '../../context/SecurityCamouflageContext';

interface DocumentPreviewProps {
  document: OfficialDocument | null;
  onOpenEdit: (doc: OfficialDocument) => void;
  onDuplicateDoc?: (doc: OfficialDocument) => void;
  onDeleteDoc: (id: string) => void;
  onOpenEmailModal: () => void;
  onPrint: () => void;
  onCopyKakao: () => void;
  onSendWhatsApp: () => void;
  onBackToList: () => void;
  onOpenCreate?: () => void;
  onOpenCreateFromTemplate?: () => void;
  copiedKakao: boolean;
  saveNotice: string | null;
  canEdit?: boolean;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document,
  onOpenEdit,
  onDuplicateDoc,
  onDeleteDoc,
  onOpenEmailModal,
  onPrint,
  onCopyKakao,
  onSendWhatsApp,
  onBackToList,
  onOpenCreate,
  onOpenCreateFromTemplate,
  copiedKakao,
  saveNotice,
  canEdit = true,
}) => {
  const [isA4PreviewOpen, setIsA4PreviewOpen] = useState(false);

  if (!document) {
    return (
      <div className="flex-1 w-full bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none">
        <ActionableEmptyState
          icon={<FileText className="w-6 h-6" />}
          title="선택된 공문이 없습니다"
          description={
            canEdit
              ? '좌측 목록에서 공문을 선택하거나 새 공문을 작성하여 인쇄·이메일 발송을 진행하세요.'
              : '좌측 목록에서 공문을 선택하여 내용을 열람하거나 인쇄할 수 있습니다.'
          }
          primaryAction={
            canEdit
              ? {
                  label: '새 공문 작성하기',
                  onClick: () => onOpenCreate?.(),
                  icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                }
              : undefined
          }
          secondaryAction={
            canEdit && onOpenCreateFromTemplate
              ? {
                  label: '표준 공문 템플릿 불러오기',
                  onClick: onOpenCreateFromTemplate,
                  icon: <Sparkles className="w-4 h-4" />,
                }
              : undefined
          }
        />
      </div>
    );
  }

  const handleDownloadHtml = () => {
    const bodyEl = window.document.querySelector('#printable-official-document .ProseMirror');
    const bodyHtml =
      bodyEl?.innerHTML ||
      `<p>${escapeHtml(document.content || '').replace(/\n/g, '<br>')}</p>`;
    downloadExportableHtmlDocument({
      title: document.title,
      docNumber: document.docNumber,
      dispatchDate: document.dispatchDate,
      senderName: document.senderName,
      senderContact: document.senderContact,
      senderAddress: document.senderAddress,
      recipientName: document.recipientName,
      recipientEmail: document.recipientEmail,
      via: document.via,
      bodyHtml,
      attachments: document.attachments,
      showSeal: document.showSeal,
      sealText: document.sealText,
      fontFamily: document.docFontFamily,
    });
  };

  return (
    <div className="flex-1 min-w-0 bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden">
      {/* Detail Action Header Bar */}
      <div className="p-4 sm:px-6 border-b border-line bg-elevated flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-2 rounded-[4px] text-ink bg-surface hover:bg-surface-hover-strong border border-line-strong dark:bg-elevated transition cursor-pointer shrink-0"
            title="목록으로 돌아가기"
            aria-label="목록으로 돌아가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[12px] font-mono font-extrabold px-2.5 py-0.5 rounded-[4px] bg-accent-soft text-accent border border-accent-soft-border shrink-0">
              {document.docNumber}
            </span>
            <CamouflageText
              original={document.title}
              className="text-[16px] font-extrabold text-ink truncate max-w-[260px] sm:max-w-md"
            />
          </div>
        </div>

        {/* Action Buttons: Pure Icon-Only Buttons with Accessibility Tooltips */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsA4PreviewOpen(true)}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-accent bg-surface hover:bg-surface-hover-strong border-line-strong dark:bg-elevated transition cursor-pointer flex items-center justify-center border"
            title="A4 용지 미리보기 (210×297mm)"
            aria-label="A4 용지 미리보기"
          >
            <FileSearch className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border-line-strong dark:bg-elevated transition cursor-pointer flex items-center justify-center border"
            title="인쇄용 HTML 다운로드"
            aria-label="인쇄용 HTML 다운로드"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border-line-strong dark:bg-elevated transition cursor-pointer flex items-center justify-center border"
            title="공문 정식 인쇄 / PDF 저장"
            aria-label="공문 정식 인쇄 / PDF 저장"
          >
            <Printer className="w-4 h-4" />
          </button>

          {canEdit && (
            <>
              <button
                type="button"
                onClick={onOpenEmailModal}
                className="w-8 h-8 rounded-[4px] text-accent-ink bg-accent hover:bg-accent-hover border-accent transition cursor-pointer flex items-center justify-center border dark:border-line-strong"
                title="공문 다이렉트 이메일 발송"
                aria-label="공문 다이렉트 이메일 발송"
              >
                <Mail className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onCopyKakao}
                className={`w-8 h-8 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
                  copiedKakao
                    ? 'bg-status-emerald-soft text-status-emerald border-status-emerald-border'
                    : 'text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border-line-strong dark:bg-elevated'
                }`}
                title={copiedKakao ? '카카오톡 공유 텍스트 복사됨!' : '카카오톡 공유 텍스트 복사'}
                aria-label="카카오톡 공유 텍스트 복사"
              >
                {copiedKakao ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Share2 className="w-4 h-4" />}
              </button>

              {document.recipientPhone && (
                <button
                  type="button"
                  onClick={onSendWhatsApp}
                  className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border-line-strong dark:bg-elevated transition cursor-pointer flex items-center justify-center border"
                  title={`WhatsApp으로 공문 전달 (${document.recipientPhone})`}
                  aria-label="WhatsApp으로 공문 전달"
                >
                  <Phone className="w-4 h-4" />
                </button>
              )}

              {onDuplicateDoc && (
                <button
                  type="button"
                  onClick={() => onDuplicateDoc(document)}
                  className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border-line-strong dark:bg-elevated transition cursor-pointer flex items-center justify-center border"
                  title="공문 사본 복제"
                  aria-label="공문 사본 복제"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}

              <UniversalActionGroup
                mode="view"
                onToggleMode={() => onOpenEdit(document)}
                editLabel="수정"
                onDelete={() => onDeleteDoc(document.id)}
                deleteLabel="삭제"
                deleteTitle="공문 삭제"
              />
            </>
          )}
        </div>
      </div>

      {/* Printable Sheet Canvas Area */}
      <div className="p-4 sm:p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-sub dark:bg-canvas flex-1">
        {saveNotice && (
          <div className="mb-4 px-4 py-3 bg-highlight-soft border border-highlight-border text-ink dark:bg-highlight-soft dark:border-accent dark:text-ink text-[14px] font-bold rounded-[4px] flex items-center gap-2">
            <Check className="w-4 h-4 text-highlight shrink-0 stroke-[2.5]" />
            <span>{saveNotice}</span>
          </div>
        )}

        <OfficialDocumentSheet
          document={document}
          isA4Paper={false}
          showAuditLog={true}
          sheetId="printable-official-document"
        />
      </div>

      <DocumentA4PreviewModal
        isOpen={isA4PreviewOpen}
        onClose={() => setIsA4PreviewOpen(false)}
        document={document}
      />
    </div>
  );
};
