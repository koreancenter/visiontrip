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
  if (!isOpen) return null;

  const handleQuickFillEmail = (email: string) => {
    setEmailForm((prev) => ({
      ...prev,
      toEmail: email,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-[#FFFFFF] rounded-lg max-w-xl w-full p-6 border-2 border-[#111111]">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-[#5BC2E7] text-[#111111] border border-[#111111] flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[20px] font-extrabold text-[#111111]">공문 다이렉트 이메일 발송</h3>
              <p className="text-[13px] text-[#555555] font-medium mt-0.5">
                문서번호: <span className="font-mono font-bold text-[#111111]">{document.docNumber}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 text-[#111111] hover:bg-[#F8F9FA] rounded-md transition cursor-pointer flex items-center justify-center border border-[#CBD5E1]"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {successMessage ? (
          <div className="py-10 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#38A169] mx-auto" />
            <h4 className="text-[20px] font-extrabold text-[#111111]">발송 완료</h4>
            <p className="text-[15px] font-medium text-[#555555]">{successMessage}</p>
          </div>
        ) : (
          <div className="mt-5 space-y-5 text-[15px]">
            {/* To Email with quick selector */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="font-bold text-[14px] text-[#111111]">받는 사람 이메일 (To) *</label>
                <div className="flex items-center gap-1.5 text-[13px] text-[#555555]">
                  <Users className="w-3.5 h-3.5 text-[#555555]" />
                  <span className="font-medium">참석자 빠른 채우기:</span>
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleQuickFillEmail(e.target.value);
                    }}
                    className="bg-[#FFFFFF] text-[#111111] border border-[#CBD5E1] focus:border-[#111111] rounded-sm px-2.5 py-1 text-[13px] font-medium cursor-pointer"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      명단 선택
                    </option>
                    {attendees.map((a) => (
                      <option key={a.id} value={a.email}>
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
                className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md focus:outline-hidden focus:border-[#111111] text-[#111111] placeholder-[#718096] text-[15px] font-mono"
              />
            </div>

            {/* CC Email */}
            <div>
              <label className="font-bold text-[14px] text-[#111111] block mb-1.5">참조 이메일 (CC - 선택사항)</label>
              <input
                type="text"
                value={emailForm.ccEmail}
                onChange={(e) => setEmailForm({ ...emailForm, ccEmail: e.target.value })}
                placeholder="참조할 담당자 이메일 (쉼표 구분)"
                className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md focus:outline-hidden focus:border-[#111111] text-[#111111] placeholder-[#718096] text-[15px] font-mono"
              />
            </div>

            {/* Subject */}
            <div>
              <label className="font-bold text-[14px] text-[#111111] block mb-1.5">이메일 제목</label>
              <input
                type="text"
                value={emailForm.subject}
                onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md focus:outline-hidden focus:border-[#111111] text-[#111111] placeholder-[#718096] text-[15px] font-bold"
              />
            </div>

            {/* Custom Message / Body */}
            <div>
              <label className="font-bold text-[14px] text-[#111111] block mb-1.5">이메일 본문 전달 메시지</label>
              <textarea
                rows={4}
                value={emailForm.customMessage}
                onChange={(e) => setEmailForm({ ...emailForm, customMessage: e.target.value })}
                className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md focus:outline-hidden focus:border-[#111111] text-[#111111] placeholder-[#718096] text-[15px] leading-relaxed resize-none"
              />
            </div>

            {/* Attachment options */}
            <div className="p-5 bg-[#F8F9FA] rounded-md border border-[#E2E8F0] space-y-2.5">
              <span className="font-extrabold text-[#111111] block text-[13px]">시스템 자동 연계 첨부 파일:</span>
              <label className="flex items-center gap-2.5 cursor-pointer text-[#111111] font-medium text-[15px]">
                <input
                  type="checkbox"
                  checked={emailForm.attachSchedule}
                  onChange={(e) => setEmailForm({ ...emailForm, attachSchedule: e.target.checked })}
                  className="rounded-sm border-[#CBD5E1] text-[#111111] focus:ring-0"
                />
                <span>전체 세부 여정 타임테이블 1부 (총 {events.length}개 일정 자동 변환)</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[#111111] font-medium text-[15px]">
                <input
                  type="checkbox"
                  checked={emailForm.attachAttendees}
                  onChange={(e) => setEmailForm({ ...emailForm, attachAttendees: e.target.checked })}
                  className="rounded-sm border-[#CBD5E1] text-[#111111] focus:ring-0"
                />
                <span>공식 파견 대표단 명단 및 인적사항 1부 (총 {attendees.length}명)</span>
              </label>
            </div>

            {/* Modal Buttons (Pure Icon-Only Buttons with Accessibility Tooltips) */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              <a
                href={`mailto:${encodeURIComponent(emailForm.toEmail)}?subject=${encodeURIComponent(
                  mask(emailForm.subject)
                )}&body=${encodeURIComponent(
                  `${mask(emailForm.customMessage)}\n\n[공문 본문]\n${mask(document.content)}`
                )}`}
                className="w-9 h-9 border border-[#CBD5E1] text-[#111111] hover:bg-[#F8F9FA] hover:border-[#111111] rounded-md transition inline-flex items-center justify-center"
                title="기본 메일 앱으로 열기(mailto)"
                aria-label="기본 메일 앱으로 열기(mailto)"
              >
                <ExternalLink className="w-4 h-4" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 border border-[#CBD5E1] text-[#111111] hover:bg-[#F8F9FA] rounded-md transition cursor-pointer flex items-center justify-center"
                  title="취소"
                  aria-label="취소"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onSendSubmit}
                  disabled={isSending}
                  className="w-9 h-9 bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] rounded-md font-bold transition disabled:opacity-50 cursor-pointer flex items-center justify-center"
                  title="지금 다이렉트 발송"
                  aria-label="지금 다이렉트 발송"
                >
                  {isSending ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
