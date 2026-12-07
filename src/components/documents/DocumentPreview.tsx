import React from 'react';
import {
  Printer,
  Mail,
  Share2,
  Phone,
  Paperclip,
  Check,
  FileText,
  Building2,
  ArrowLeft,
  Plus,
  Sparkles,
} from 'lucide-react';
import { OfficialDocument } from '../../types';
import { UniversalRichEditor } from '../UniversalRichEditor';
import { UniversalActionGroup } from '../UniversalActionGroup';
import { ActionableEmptyState } from '../ActionableEmptyState';
import { useSecurityCamouflage, CamouflageText } from '../../context/SecurityCamouflageContext';

interface DocumentPreviewProps {
  document: OfficialDocument | null;
  onOpenEdit: (doc: OfficialDocument) => void;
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
  const { mask } = useSecurityCamouflage();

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

  return (
    <div className="flex-1 min-w-0 bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden">
      {/* Detail Action Header Bar */}
      <div className="p-4 sm:px-6 border-b border-line bg-elevated flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-2 rounded-[4px] text-ink bg-white hover:bg-[#F1F5F9] border border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer shrink-0"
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
              className="text-[16px] font-extrabold text-ink truncate max-w-[280px] sm:max-w-md"
            />
          </div>
        </div>

        {/* Action Buttons: Pure Icon-Only Buttons with Accessibility Tooltips */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-white hover:bg-[#F1F5F9] border-line-strong dark:text-ink-secondary dark:hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong transition cursor-pointer flex items-center justify-center border dark:border-line-strong"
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
                    ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-status-emerald-soft dark:text-[#6EE7B7] dark:border-[#6EE7B7]/40'
                    : 'text-ink-secondary hover:text-ink bg-white hover:bg-[#F1F5F9] border-line-strong dark:text-ink-secondary dark:hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong'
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
                  className="w-8 h-8 rounded-[4px] text-ink-secondary hover:text-ink bg-white hover:bg-[#F1F5F9] border-line-strong dark:text-ink-secondary dark:hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong transition cursor-pointer flex items-center justify-center border dark:border-line-strong"
                  title={`WhatsApp으로 공문 전달 (${document.recipientPhone})`}
                  aria-label="WhatsApp으로 공문 전달"
                >
                  <Phone className="w-4 h-4" />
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
      <div className="p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-[#F1F5F9] dark:bg-canvas flex-1">
        {/* Notice feedback */}
        {saveNotice && (
          <div className="mb-4 px-4 py-3 bg-highlight-soft border border-highlight-border text-ink dark:bg-highlight-soft dark:border-accent dark:text-ink text-[14px] font-bold rounded-[4px] flex items-center gap-2">
            <Check className="w-4 h-4 text-highlight shrink-0 stroke-[2.5]" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Paper Sheet Preview */}
        <div id="printable-official-document" className="bg-white dark:bg-sub rounded-[6px] border border-line-strong border-t-4 border-t-accent shadow-sm dark:shadow-none p-6 sm:p-10 relative">
          {/* Header: Organization Letterhead */}
          <div className="border-b-2 border-accent pb-5 mb-6 text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-ink-muted text-[13px] tracking-wider uppercase font-bold">
              <Building2 className="w-4 h-4 text-accent" />
              <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
            </div>
            <h1 className="text-[26px] sm:text-[32px] font-extrabold text-ink tracking-tight font-serif">
              {mask(document.senderName)}
            </h1>
            <p className="text-[13px] text-ink-muted mt-1 font-mono font-semibold">
              우편: 04000 대한민국 서울특별시 / 전화: {mask(document.senderContact)}
            </p>
          </div>

          {/* Metadata Table */}
          <div className="border-t-2 border-b-2 border-[#0F172A]/20 dark:border-line-strong py-4 text-[15px] text-ink-secondary space-y-2.5 font-sans mb-6 bg-elevated px-5 rounded-[4px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <span className="font-extrabold text-ink-secondary dark:text-ink-muted w-24 inline-block">문서번호 :</span>
                <span className="font-mono tabular-nums font-bold text-accent">{document.docNumber}</span>
              </div>
              <div>
                <span className="font-extrabold text-ink-secondary dark:text-ink-muted w-24 inline-block">시행일자 :</span>
                <span className="font-mono tabular-nums font-semibold text-ink">{document.dispatchDate}</span>
              </div>
            </div>
            <div>
              <span className="font-extrabold text-ink-secondary dark:text-ink-muted w-24 inline-block">수 신 처 :</span>
              <span className="font-extrabold text-ink">{mask(document.recipientName)}</span>
              {document.recipientEmail && (
                <span className="text-ink-muted ml-2 font-mono text-[14px]">({document.recipientEmail})</span>
              )}
            </div>
            <div>
              <span className="font-extrabold text-ink-secondary dark:text-ink-muted w-24 inline-block">경 유 :</span>
              <span className="text-ink-secondary font-medium">{mask('대외협력처 / 선교위원회 사무국')}</span>
            </div>
            <div className="pt-2.5 border-t border-line">
              <span className="font-extrabold text-ink-secondary dark:text-ink-muted w-24 inline-block">제 목 :</span>
              <span className="font-extrabold text-ink text-[16px]">{mask(document.title)}</span>
            </div>
          </div>

          {/* Main Content Body */}
          <div className="py-2 min-h-[220px]">
            <UniversalRichEditor
              content={document.content || ''}
              onChange={() => {}}
              editable={false}
              className="border-0 shadow-none bg-transparent"
              minHeight="220px"
            />
          </div>

          {/* Attachments Section */}
          {document.attachments && document.attachments.length > 0 && (
            <div className="mt-8 pt-5 border-t border-line text-[15px]">
              <div className="font-extrabold text-ink mb-2.5 flex items-center gap-1.5">
                <Paperclip className="w-4 h-4 text-accent" />
                <span>[붙임 서류]</span>
              </div>
              <ul className="space-y-1.5 text-ink-secondary pl-5 list-disc leading-relaxed">
                {document.attachments.map((att, idx) => (
                  <li key={idx} className="font-medium">
                    {mask(att)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer Sign-off & Stamp Seal */}
          <div className="mt-12 pt-6 border-t-2 border-[#0F172A]/20 dark:border-line-strong flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-ink-muted">위와 같이 정식 공문을 발송합니다.</div>
              <div className="text-[20px] font-extrabold text-ink mt-1.5">{mask(document.senderName)}</div>
            </div>

            {/* Crisp Editorial Korean Official Red Stamp Seal */}
            <div className="relative w-24 h-24 rounded-full border-2 border-[#B91C1C]/70 text-[#B91C1C] bg-[#FEF2F2]/70 dark:border-[#FCA5A5]/70 dark:text-[#FCA5A5] dark:bg-status-coral-soft flex flex-col items-center justify-center p-1.5 font-serif text-[13px] font-bold text-center leading-tight select-none rotate-[-6deg] shrink-0">
              <div className="text-[13px] tracking-wider">대한민국</div>
              <div className="border-t border-b border-[#B91C1C]/70 dark:border-[#FCA5A5]/70 my-0.5 py-0.5 w-full text-center font-extrabold text-[13px]">
                공 식
              </div>
              <div className="text-[13px] tracking-wider">직 인</div>
            </div>
          </div>

          {/* Email Dispatch Audit Log & Status History */}
          <div className="mt-8 pt-4 border-t border-dashed border-line-strong text-[13px] text-ink-muted flex flex-wrap items-center justify-between gap-2 bg-elevated p-4 rounded-[4px]">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-ink">발송 현황:</span>
              <span className="font-semibold text-ink-secondary">
                {document.status === '발송완료'
                  ? `이메일 발송 완료 (${document.sentAt ? new Date(document.sentAt).toLocaleString('ko-KR') : ''})`
                  : '미발송 (초안 검토중)'}
              </span>
            </div>

            {document.lastEmailLogs && document.lastEmailLogs.length > 0 && (
              <div className="text-[13px] text-ink-secondary font-mono font-semibold">
                최근 발송처: {document.lastEmailLogs[0].sentTo}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
