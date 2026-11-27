import React from 'react';
import {
  Mail,
  X,
  CheckCircle2,
  Users,
  ExternalLink,
  Send,
  RefreshCw,
} from 'lucide-react';
import { OfficialDocument, Attendee, ScheduleEvent } from '../../types';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from '../BaseModal';

export interface EmailFormState {
  toEmail: string;
  ccEmail: string;
  subject: string;
  customMessage: string;
  attachSchedule: boolean;
  attachAttendees: boolean;
}

interface DocumentEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: OfficialDocument;
  emailForm: EmailFormState;
  setEmailForm: React.Dispatch<React.SetStateAction<EmailFormState>>;
  onSendSubmit: () => Promise<void>;
  isSending: boolean;
  successMessage: string | null;
  attendees?: Attendee[];
  events?: ScheduleEvent[];
}

export const DocumentEmailModal: React.FC<DocumentEmailModalProps> = ({
  isOpen,
  onClose,
  document,
  emailForm,
  setEmailForm,
  onSendSubmit,
  isSending,
  successMessage,
  attendees = [],
  events = [],
}) => {
  const { mask } = useSecurityCamouflage();

  const handleQuickFillEmail = (email: string) => {
    setEmailForm((prev) => ({
      ...prev,
      toEmail: email,
    }));
  };

  const mailtoHref = `mailto:${encodeURIComponent(emailForm.toEmail)}?subject=${encodeURIComponent(
    mask(emailForm.subject)
  )}&body=${encodeURIComponent(
    `${mask(emailForm.customMessage)}\n\n[공문 본문]\n${mask(document.content)}`
  )}`;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      preventClose={isSending}
      icon={<Mail className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />}
      title="공문 다이렉트 이메일 발송"
      subtitle={
        <>
          문서번호: <span className="font-mono font-bold text-[#1B4332] dark:text-[#E2C38B]">{document.docNumber}</span>
        </>
      }
      footer={
        successMessage ? (
          <div className="flex items-center justify-end w-full">
            <ModalIconActionButton
              variant="primary"
              onClick={onClose}
              icon={<X className="w-4 h-4" />}
              label="닫기"
            />
          </div>
        ) : (
          <div className="flex items-center justify-between w-full gap-3">
            <a
              href={mailtoHref}
              className="w-9 h-9 bg-white hover:bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] border dark:border-[#F7F4ED]/20 rounded-lg transition inline-flex items-center justify-center shrink-0"
              title="기본 메일 앱으로 열기(mailto)"
              aria-label="기본 메일 앱으로 열기(mailto)"
            >
              <ExternalLink className="w-4 h-4" />
            </a>

            <div className="flex items-center gap-2 shrink-0">
              <ModalIconActionButton
                variant="secondary"
                onClick={onClose}
                disabled={isSending}
                icon={<X className="w-4 h-4" />}
                label="취소"
              />
              <ModalIconActionButton
                variant="primary"
                onClick={onSendSubmit}
                disabled={isSending}
                icon={
                  isSending ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )
                }
                label="지금 다이렉트 발송"
              />
            </div>
          </div>
        )
      }
    >
      {successMessage ? (
        <div className="py-10 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-[#15803D] dark:text-[#6EE7B7] mx-auto" />
          <h4 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">발송 완료</h4>
          <p className="text-sm font-medium text-[#475569] dark:text-[#C7C1B5]">{successMessage}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* To Email with quick selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-semibold text-[#334155] dark:text-[#C7C1B5]">
                받는 사람 이메일 (To) *
              </label>
              <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#948E82]">
                <Users className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" />
                <span className="font-medium">참석자 빠른 채우기:</span>
                <select
                  onChange={(e) => {
                    if (e.target.value) handleQuickFillEmail(e.target.value);
                  }}
                  className="h-8 bg-white text-[#0F172A] border-[#CBD5E1] focus:border-[#1B4332] dark:bg-[#302422] dark:text-[#F7F4ED] border dark:border-[#F7F4ED]/18 dark:focus:border-[#E2C38B] rounded-lg px-2 text-xs font-medium cursor-pointer focus:outline-none"
                  defaultValue=""
                >
                  <option value="" disabled className="bg-white text-[#64748B] dark:bg-[#261C1A] dark:text-[#948E82]">
                    명단 선택
                  </option>
                  {attendees.map((a) => (
                    <option key={a.id} value={a.email} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">
                      {a.name} ({mask(a.position)} - {a.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <input
              type="email"
              value={emailForm.toEmail}
              onChange={(e) => setEmailForm({ ...emailForm, toEmail: e.target.value })}
              placeholder="예: head-oia@ugm.ac.id, pastor@jktchurch.org"
              className="w-full h-10 px-3.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-xl focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-sm font-mono"
            />
          </div>

          {/* CC Email */}
          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">
              참조 이메일 (CC - 선택사항)
            </label>
            <input
              type="text"
              value={emailForm.ccEmail}
              onChange={(e) => setEmailForm({ ...emailForm, ccEmail: e.target.value })}
              placeholder="참조할 담당자 이메일 (쉼표 구분)"
              className="w-full h-10 px-3.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-xl focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-sm font-mono"
            />
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">이메일 제목</label>
            <input
              type="text"
              value={emailForm.subject}
              onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
              className="w-full h-10 px-3.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-xl focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-sm font-bold"
            />
          </div>

          {/* Custom Message / Body */}
          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">
              이메일 본문 전달 메시지
            </label>
            <textarea
              rows={4}
              value={emailForm.customMessage}
              onChange={(e) => setEmailForm({ ...emailForm, customMessage: e.target.value })}
              className="w-full p-3.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-xl focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-sm leading-relaxed resize-none"
            />
          </div>

          {/* Attachment options */}
          <div className="p-4 bg-[#F8FAFC] dark:bg-[#211715] rounded-xl border border-[#E2E8F0] dark:border-[#F7F4ED]/14 space-y-2">
            <span className="font-bold text-[#1B4332] dark:text-[#E2C38B] block text-xs">
              시스템 자동 연계 첨부 파일:
            </span>
            <label className="flex items-center gap-2.5 cursor-pointer text-[#0F172A] dark:text-[#F7F4ED] font-medium text-sm">
              <input
                type="checkbox"
                checked={emailForm.attachSchedule}
                onChange={(e) => setEmailForm({ ...emailForm, attachSchedule: e.target.checked })}
                className="w-4 h-4 accent-[#1B4332] dark:accent-[#E2C38B] rounded"
              />
              <span>전체 세부 여정 타임테이블 1부 (총 {events.length}개 일정 자동 변환)</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer text-[#0F172A] dark:text-[#F7F4ED] font-medium text-sm">
              <input
                type="checkbox"
                checked={emailForm.attachAttendees}
                onChange={(e) => setEmailForm({ ...emailForm, attachAttendees: e.target.checked })}
                className="w-4 h-4 accent-[#1B4332] dark:accent-[#E2C38B] rounded"
              />
              <span>공식 파견 대표단 명단 및 인적사항 1부 (총 {attendees.length}명)</span>
            </label>
          </div>
        </div>
      )}
    </BaseModal>
  );
};
