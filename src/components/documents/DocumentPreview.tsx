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
      <div className="p-12 text-center text-[#555555] w-full bg-[#FFFFFF] rounded-lg border border-[#E2E8F0] border-t-2 border-t-[#111111]">
        <FileText className="w-12 h-12 mx-auto mb-3 text-[#CBD5E1]" />
        <p className="text-[15px] font-bold text-[#111111]">선택된 공문이 없습니다. 좌측에서 공문을 선택해 주세요.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-w-0 bg-[#FFFFFF] rounded-lg border border-[#E2E8F0] border-t-2 border-t-[#111111] flex flex-col overflow-hidden">
      {/* Detail Action Header Bar */}
      <div className="p-4 sm:px-6 border-b border-[#E2E8F0] bg-[#F8F9FA] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBackToList}
            className="lg:hidden p-2 rounded-md text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] transition cursor-pointer shrink-0"
            title="목록으로 돌아가기"
            aria-label="목록으로 돌아가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[13px] font-mono font-extrabold px-2.5 py-0.5 rounded-sm bg-[#5BC2E7] text-[#111111] shrink-0">
              {document.docNumber}
            </span>
            <CamouflageText
              original={document.title}
              className="text-[16px] font-extrabold text-[#111111] truncate max-w-[280px] sm:max-w-md"
            />
          </div>
        </div>

        {/* Action Buttons: Pure Icon-Only Buttons with Accessibility Tooltips */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="w-8 h-8 rounded-md text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] transition cursor-pointer flex items-center justify-center border border-[#CBD5E1] hover:border-[#111111]"
            title="공문 정식 인쇄 / PDF 저장"
            aria-label="공문 정식 인쇄 / PDF 저장"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenEmailModal}
            className="w-8 h-8 rounded-md text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] transition cursor-pointer flex items-center justify-center border border-[#111111]"
            title="공문 다이렉트 이메일 발송"
            aria-label="공문 다이렉트 이메일 발송"
          >
            <Mail className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onCopyKakao}
            className={`w-8 h-8 rounded-md transition cursor-pointer flex items-center justify-center border ${
              copiedKakao
                ? 'bg-[#38A169] text-[#FFFFFF] border-[#111111]'
                : 'text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border-[#CBD5E1] hover:border-[#111111]'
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
              className="w-8 h-8 rounded-md text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] transition cursor-pointer flex items-center justify-center border border-[#CBD5E1] hover:border-[#111111]"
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
      <div className="p-6 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar bg-[#F8F9FA] flex-1">
        {/* Notice feedback */}
        {saveNotice && (
          <div className="mb-4 px-4 py-3 bg-[#FFE600] border border-[#111111] text-[#111111] text-[14px] font-bold rounded-md flex items-center gap-2">
            <Check className="w-4 h-4 text-[#111111] shrink-0 stroke-[2.5]" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Paper Sheet Preview */}
        <div id="printable-official-document" className="bg-[#FFFFFF] rounded-sm border border-[#CBD5E1] border-t-4 border-t-[#111111] p-6 sm:p-10 relative">
          {/* Header: Organization Letterhead */}
          <div className="border-b-2 border-[#111111] pb-5 mb-6 text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-[#555555] text-[13px] tracking-wider uppercase font-bold">
              <Building2 className="w-4 h-4 text-[#111111]" />
              <span>Republic of Korea & Indonesia Global Delegation Operation Headquarters</span>
            </div>
            <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#111111] tracking-tight font-serif">
              {mask(document.senderName)}
            </h1>
            <p className="text-[13px] text-[#555555] mt-1 font-mono font-semibold">
              우편: 04000 대한민국 서울특별시 / 전화: {mask(document.senderContact)}
            </p>
          </div>

          {/* Metadata Table */}
          <div className="border-t-2 border-b-2 border-[#111111] py-4 text-[15px] text-[#333333] space-y-2.5 font-sans mb-6 bg-[#F8F9FA] px-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <span className="font-extrabold text-[#111111] w-24 inline-block">문서번호 :</span>
                <span className="font-mono tabular-nums font-bold text-[#111111]">{document.docNumber}</span>
              </div>
              <div>
                <span className="font-extrabold text-[#111111] w-24 inline-block">시행일자 :</span>
                <span className="font-mono tabular-nums font-semibold text-[#111111]">{document.dispatchDate}</span>
              </div>
            </div>
            <div>
              <span className="font-extrabold text-[#111111] w-24 inline-block">수 신 처 :</span>
              <span className="font-extrabold text-[#111111]">{mask(document.recipientName)}</span>
              {document.recipientEmail && (
                <span className="text-[#555555] ml-2 font-mono text-[14px]">({document.recipientEmail})</span>
              )}
            </div>
            <div>
              <span className="font-extrabold text-[#111111] w-24 inline-block">경 유 :</span>
              <span className="text-[#333333] font-medium">{mask('대외협력처 / 선교위원회 사무국')}</span>
            </div>
            <div className="pt-2.5 border-t border-[#CBD5E1]">
              <span className="font-extrabold text-[#111111] w-24 inline-block">제 목 :</span>
              <span className="font-extrabold text-[#111111] text-[16px]">{mask(document.title)}</span>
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
            <div className="mt-8 pt-5 border-t border-[#E2E8F0] text-[15px]">
              <div className="font-extrabold text-[#111111] mb-2.5 flex items-center gap-1.5">
                <Paperclip className="w-4 h-4 text-[#111111]" />
                <span>[붙임 서류]</span>
              </div>
              <ul className="space-y-1.5 text-[#333333] pl-5 list-disc leading-relaxed">
                {document.attachments.map((att, idx) => (
                  <li key={idx} className="font-medium">
                    {mask(att)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer Sign-off & Stamp Seal */}
          <div className="mt-12 pt-6 border-t-2 border-[#111111] flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-[#555555]">위와 같이 정식 공문을 발송합니다.</div>
              <div className="text-[20px] font-extrabold text-[#111111] mt-1.5">{mask(document.senderName)}</div>
            </div>

            {/* Crisp Editorial Korean Official Red Stamp Seal */}
            <div className="relative w-24 h-24 rounded-full border-2 border-[#E53E3E] text-[#E53E3E] flex flex-col items-center justify-center p-1.5 font-serif text-[13px] font-bold text-center leading-tight select-none rotate-[-6deg] bg-[#FFF5F5] shrink-0">
              <div className="text-[13px] tracking-wider">대한민국</div>
              <div className="border-t border-b border-[#E53E3E] my-0.5 py-0.5 w-full text-center font-extrabold text-[13px]">
                공 식
              </div>
              <div className="text-[13px] tracking-wider">직 인</div>
            </div>
          </div>

          {/* Email Dispatch Audit Log & Status History */}
          <div className="mt-8 pt-4 border-t border-dashed border-[#CBD5E1] text-[13px] text-[#555555] flex flex-wrap items-center justify-between gap-2 bg-[#F8F9FA] p-4 rounded-sm">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-[#111111]">발송 현황:</span>
              <span className="font-semibold text-[#333333]">
                {document.status === '발송완료'
                  ? `이메일 발송 완료 (${document.sentAt ? new Date(document.sentAt).toLocaleString('ko-KR') : ''})`
                  : '미발송 (초안 검토중)'}
              </span>
            </div>

            {document.lastEmailLogs && document.lastEmailLogs.length > 0 && (
              <div className="text-[13px] text-[#555555] font-mono font-semibold">
                최근 발송처: {document.lastEmailLogs[0].sentTo}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
