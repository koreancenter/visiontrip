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
  if (!document) {
    return (
      <div className="p-12 text-center text-[#616773] w-full bg-[#16181D] rounded-xl border border-[#23262F]">
        <FileText className="w-12 h-12 mx-auto mb-3 text-[#353A47]" />
        <p className="text-sm font-medium text-[#9BA1AE]">선택된 공문이 없습니다. 좌측에서 공문을 선택해 주세요.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-w-0 bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden">
      {/* Detail Action Header Bar */}
      <div className="p-3 border-b border-[#23262F] bg-[#111215] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-1.5 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer shrink-0"
            title="목록으로 돌아가기"
            aria-label="목록으로 돌아가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#1C1E24] text-[#9BA1AE] border border-[#23262F] mr-2">
              {document.docNumber}
            </span>
            <span className="text-xs font-bold text-[#ECEEF2] truncate inline-block max-w-[280px] sm:max-w-md align-middle">
              {document.title}
            </span>
          </div>
        </div>

        {/* Action Buttons: Pure Icon-Only Buttons with Accessibility Tooltips */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer flex items-center justify-center border border-[#23262F]"
            title="공문 정식 인쇄 / PDF 저장"
            aria-label="공문 정식 인쇄 / PDF 저장"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenEmailModal}
            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer flex items-center justify-center border border-[#23262F]"
            title="공문 다이렉트 이메일 발송"
            aria-label="공문 다이렉트 이메일 발송"
          >
            <Mail className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onCopyKakao}
            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer flex items-center justify-center border border-[#23262F]"
            title={copiedKakao ? '카카오톡 공유 텍스트 복사됨!' : '카카오톡 공유 텍스트 복사'}
            aria-label="카카오톡 공유 텍스트 복사"
          >
            {copiedKakao ? <Check className="w-4 h-4 text-[#ECEEF2]" /> : <Share2 className="w-4 h-4" />}
          </button>

          {document.recipientPhone && (
            <button
              type="button"
              onClick={onSendWhatsApp}
              className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer flex items-center justify-center border border-[#23262F]"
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
      <div className="p-4 sm:p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-[#111215] flex-1">
        {/* Notice feedback */}
        {saveNotice && (
          <div className="mb-4 px-3.5 py-2 bg-[#1C1E24] border border-[#23262F] text-[#ECEEF2] text-xs font-medium rounded-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-[#ECEEF2] shrink-0" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Paper Sheet Preview */}
        <div id="printable-official-document" className="bg-[#16181D] rounded-xl border border-[#23262F] p-6 sm:p-10 relative">
          {/* Header: Organization Letterhead */}
          <div className="border-b-2 border-[#23262F] pb-4 mb-6 text-center space-y-1.5">
            <div className="flex items-center justify-center gap-1.5 text-[#616773] text-[11px] tracking-wider uppercase font-semibold">
              <Building2 className="w-3.5 h-3.5 text-[#9BA1AE]" />
              <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#ECEEF2] tracking-tight font-serif">
              {document.senderName}
            </h1>
            <p className="text-xs text-[#9BA1AE] mt-1 font-mono">
              우편: 04000 대한민국 서울특별시 / 전화: {document.senderContact}
            </p>
          </div>

          {/* Metadata Table */}
          <div className="border-t border-b border-[#23262F] py-3 text-xs text-[#9BA1AE] space-y-1.5 font-sans mb-6 bg-[#111215] px-4 rounded-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="font-bold text-[#ECEEF2] w-20 inline-block">문서번호 :</span>
                <span className="font-mono font-semibold text-[#ECEEF2]">{document.docNumber}</span>
              </div>
              <div>
                <span className="font-bold text-[#ECEEF2] w-20 inline-block">시행일자 :</span>
                <span>{document.dispatchDate}</span>
              </div>
            </div>
            <div>
              <span className="font-bold text-[#ECEEF2] w-20 inline-block">수 신 처 :</span>
              <span className="font-bold text-[#ECEEF2]">{document.recipientName}</span>
              {document.recipientEmail && (
                <span className="text-[#616773] ml-2 font-mono">({document.recipientEmail})</span>
              )}
            </div>
            <div>
              <span className="font-bold text-[#ECEEF2] w-20 inline-block">경 유 :</span>
              <span className="text-[#9BA1AE]">대외협력처 / 선교위원회 사무국</span>
            </div>
            <div className="pt-1 border-t border-[#23262F]">
              <span className="font-bold text-[#ECEEF2] w-20 inline-block">제 목 :</span>
              <span className="font-extrabold text-[#ECEEF2] text-sm">{document.title}</span>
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
            <div className="mt-8 pt-4 border-t border-[#23262F] text-xs">
              <div className="font-bold text-[#ECEEF2] mb-1.5 flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-[#9BA1AE]" />
                <span>[붙임 서류]</span>
              </div>
              <ul className="space-y-1 text-[#9BA1AE] pl-5 list-disc">
                {document.attachments.map((att, idx) => (
                  <li key={idx} className="font-medium">
                    {att}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer Sign-off & Stamp Seal */}
          <div className="mt-12 pt-6 border-t-2 border-[#23262F] flex items-center justify-between">
            <div>
              <div className="text-xs text-[#616773]">위와 같이 정식 공문을 발송합니다.</div>
              <div className="text-lg font-bold text-[#ECEEF2] mt-1">{document.senderName}</div>
            </div>

            {/* Minimalist Monochrome Korean Church Mission Seal */}
            <div className="relative w-20 h-20 rounded-full border-2 border-[#ECEEF2] text-[#ECEEF2] flex flex-col items-center justify-center p-1 font-serif text-[11px] font-bold text-center leading-tight shadow-sm select-none rotate-[-6deg] bg-[#1C1E24]">
              <div className="text-[10px] tracking-wider">대한민국</div>
              <div className="border-t border-b border-[#ECEEF2] my-0.5 py-0.5 w-full text-center font-extrabold text-xs">
                공 식
              </div>
              <div className="text-[10px] tracking-wider">직 인</div>
            </div>
          </div>

          {/* Email Dispatch Audit Log & Status History */}
          <div className="mt-8 pt-4 border-t border-dashed border-[#23262F] text-xs text-[#616773] flex flex-wrap items-center justify-between gap-2 bg-[#111215] p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#ECEEF2]">발송 현황:</span>
              <span className="font-medium text-[#9BA1AE]">
                {document.status === '발송완료'
                  ? `이메일 발송 완료 (${document.sentAt ? new Date(document.sentAt).toLocaleString('ko-KR') : ''})`
                  : '미발송 (초안 검토중)'}
              </span>
            </div>

            {document.lastEmailLogs && document.lastEmailLogs.length > 0 && (
              <div className="text-[11px] text-[#9BA1AE] font-mono">
                최근 발송처: {document.lastEmailLogs[0].sentTo}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
