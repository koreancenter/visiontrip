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
} from 'lucide-react';
import { OfficialDocument } from '../../types';
import { UniversalRichEditor } from '../UniversalRichEditor';
import { UniversalActionGroup } from '../UniversalActionGroup';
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
  copiedKakao: boolean;
  saveNotice: string | null;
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
  copiedKakao,
  saveNotice,
}) => {
  const { mask } = useSecurityCamouflage();

  if (!document) {
    return (
      <div className="p-12 text-center text-[#64748B] dark:text-[#948E82] w-full bg-white dark:bg-[#261C1A] rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 shadow-xs dark:shadow-none">
        <FileText className="w-12 h-12 mx-auto mb-3 text-[#948E82]/60 dark:text-[#948E82]/50" />
        <p className="text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">선택된 공문이 없습니다. 좌측에서 공문을 선택해 주세요.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-w-0 bg-white dark:bg-[#261C1A] rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 shadow-xs dark:shadow-none flex flex-col overflow-hidden">
      {/* Detail Action Header Bar */}
      <div className="p-4 sm:px-6 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-2 rounded-[4px] text-[#0F172A] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 transition cursor-pointer shrink-0"
            title="목록으로 돌아가기"
            aria-label="목록으로 돌아가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[12px] font-mono font-extrabold px-2.5 py-0.5 rounded-[4px] bg-[#ECFDF5] text-[#1B4332] border border-[#A7F3D0] dark:bg-[#E2C38B]/15 dark:text-[#E2C38B] dark:border-[#E2C38B]/40 shrink-0">
              {document.docNumber}
            </span>
            <CamouflageText
              original={document.title}
              className="text-[16px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] truncate max-w-[280px] sm:max-w-md"
            />
          </div>
        </div>

        {/* Action Buttons: Pure Icon-Only Buttons with Accessibility Tooltips */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="w-8 h-8 rounded-[4px] text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] transition cursor-pointer flex items-center justify-center border dark:border-[#F7F4ED]/18"
            title="공문 정식 인쇄 / PDF 저장"
            aria-label="공문 정식 인쇄 / PDF 저장"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenEmailModal}
            className="w-8 h-8 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] border-[#1B4332] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center border dark:border-[#F7F4ED]"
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
                ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-[#172720] dark:text-[#6EE7B7] dark:border-[#6EE7B7]/40'
                : 'text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18'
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
              className="w-8 h-8 rounded-[4px] text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] transition cursor-pointer flex items-center justify-center border dark:border-[#F7F4ED]/18"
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
        </div>
      </div>

      {/* Printable Sheet Canvas Area */}
      <div className="p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-[#F1F5F9] dark:bg-[#1A1110] flex-1">
        {/* Notice feedback */}
        {saveNotice && (
          <div className="mb-4 px-4 py-3 bg-[#FFFBEB] border border-[#FDE68A] text-[#0F172A] dark:bg-[#2B2519] dark:border-[#E2C38B]/60 dark:text-[#F7F4ED] text-[14px] font-bold rounded-[4px] flex items-center gap-2">
            <Check className="w-4 h-4 text-[#B45309] dark:text-[#E2C38B] shrink-0 stroke-[2.5]" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Paper Sheet Preview */}
        <div id="printable-official-document" className="bg-white dark:bg-[#211715] rounded-[6px] border border-[#CBD5E1] dark:border-[#F7F4ED]/16 border-t-4 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 shadow-sm dark:shadow-none p-6 sm:p-10 relative">
          {/* Header: Organization Letterhead */}
          <div className="border-b-2 border-[#1B4332]/30 dark:border-[#E2C38B]/50 pb-5 mb-6 text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-[#64748B] dark:text-[#948E82] text-[13px] tracking-wider uppercase font-bold">
              <Building2 className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
              <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
            </div>
            <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight font-serif">
              {mask(document.senderName)}
            </h1>
            <p className="text-[13px] text-[#64748B] dark:text-[#948E82] mt-1 font-mono font-semibold">
              우편: 04000 대한민국 서울특별시 / 전화: {mask(document.senderContact)}
            </p>
          </div>

          {/* Metadata Table */}
          <div className="border-t-2 border-b-2 border-[#0F172A]/20 dark:border-[#F7F4ED]/25 py-4 text-[15px] text-[#334155] dark:text-[#C7C1B5] space-y-2.5 font-sans mb-6 bg-[#F8FAFC] dark:bg-[#302422]/60 px-5 rounded-[4px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <span className="font-extrabold text-[#475569] dark:text-[#948E82] w-24 inline-block">문서번호 :</span>
                <span className="font-mono tabular-nums font-bold text-[#1B4332] dark:text-[#E2C38B]">{document.docNumber}</span>
              </div>
              <div>
                <span className="font-extrabold text-[#475569] dark:text-[#948E82] w-24 inline-block">시행일자 :</span>
                <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F7F4ED]">{document.dispatchDate}</span>
              </div>
            </div>
            <div>
              <span className="font-extrabold text-[#475569] dark:text-[#948E82] w-24 inline-block">수 신 처 :</span>
              <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">{mask(document.recipientName)}</span>
              {document.recipientEmail && (
                <span className="text-[#64748B] dark:text-[#948E82] ml-2 font-mono text-[14px]">({document.recipientEmail})</span>
              )}
            </div>
            <div>
              <span className="font-extrabold text-[#475569] dark:text-[#948E82] w-24 inline-block">경 유 :</span>
              <span className="text-[#334155] dark:text-[#C7C1B5] font-medium">{mask('대외협력처 / 선교위원회 사무국')}</span>
            </div>
            <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
              <span className="font-extrabold text-[#475569] dark:text-[#948E82] w-24 inline-block">제 목 :</span>
              <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] text-[16px]">{mask(document.title)}</span>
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
            <div className="mt-8 pt-5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 text-[15px]">
              <div className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mb-2.5 flex items-center gap-1.5">
                <Paperclip className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                <span>[붙임 서류]</span>
              </div>
              <ul className="space-y-1.5 text-[#334155] dark:text-[#C7C1B5] pl-5 list-disc leading-relaxed">
                {document.attachments.map((att, idx) => (
                  <li key={idx} className="font-medium">
                    {mask(att)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer Sign-off & Stamp Seal */}
          <div className="mt-12 pt-6 border-t-2 border-[#0F172A]/20 dark:border-[#F7F4ED]/25 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-[#64748B] dark:text-[#948E82]">위와 같이 정식 공문을 발송합니다.</div>
              <div className="text-[20px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5">{mask(document.senderName)}</div>
            </div>

            {/* Crisp Editorial Korean Official Red Stamp Seal */}
            <div className="relative w-24 h-24 rounded-full border-2 border-[#B91C1C]/70 text-[#B91C1C] bg-[#FEF2F2]/70 dark:border-[#FCA5A5]/70 dark:text-[#FCA5A5] dark:bg-[#2D1919]/60 flex flex-col items-center justify-center p-1.5 font-serif text-[13px] font-bold text-center leading-tight select-none rotate-[-6deg] shrink-0">
              <div className="text-[13px] tracking-wider">대한민국</div>
              <div className="border-t border-b border-[#B91C1C]/70 dark:border-[#FCA5A5]/70 my-0.5 py-0.5 w-full text-center font-extrabold text-[13px]">
                공 식
              </div>
              <div className="text-[13px] tracking-wider">직 인</div>
            </div>
          </div>

          {/* Email Dispatch Audit Log & Status History */}
          <div className="mt-8 pt-4 border-t border-dashed border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[13px] text-[#64748B] dark:text-[#948E82] flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC] dark:bg-[#302422]/60 p-4 rounded-[4px]">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">발송 현황:</span>
              <span className="font-semibold text-[#334155] dark:text-[#C7C1B5]">
                {document.status === '발송완료'
                  ? `이메일 발송 완료 (${document.sentAt ? new Date(document.sentAt).toLocaleString('ko-KR') : ''})`
                  : '미발송 (초안 검토중)'}
              </span>
            </div>

            {document.lastEmailLogs && document.lastEmailLogs.length > 0 && (
              <div className="text-[13px] text-[#334155] dark:text-[#C7C1B5] font-mono font-semibold">
                최근 발송처: {document.lastEmailLogs[0].sentTo}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
