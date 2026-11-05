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
  if (!isOpen) return null;

  const handleQuickFillEmail = (email: string) => {
    setEmailForm((prev) => ({
      ...prev,
      toEmail: email,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="bg-[#16181D] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#23262F] animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-[#23262F]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#1C1E24] text-[#ECEEF2] border border-[#23262F] flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#ECEEF2]">공문 다이렉트 이메일 발송</h3>
              <p className="text-xs text-[#9BA1AE]">
                문서번호: <span className="font-mono font-semibold text-[#ECEEF2]">{document.docNumber}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#616773] hover:text-[#ECEEF2] p-1.5 rounded-lg hover:bg-[#1C1E24] transition cursor-pointer flex items-center justify-center border border-transparent hover:border-[#23262F]"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {successMessage ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#ECEEF2] mx-auto animate-bounce" />
            <h4 className="text-base font-bold text-[#ECEEF2]">발송 완료</h4>
            <p className="text-xs text-[#9BA1AE]">{successMessage}</p>
          </div>
        ) : (
          <div className="mt-4 space-y-4 text-xs">
            {/* To Email with quick selector */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-[#ECEEF2]">받는 사람 이메일 (To) *</label>
                <div className="flex items-center gap-1 text-[11px] text-[#9BA1AE]">
                  <Users className="w-3 h-3 text-[#616773]" />
                  <span>참석자 빠른 채우기:</span>
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleQuickFillEmail(e.target.value);
                    }}
                    className="bg-[#1C1E24] text-[#ECEEF2] border border-[#23262F] rounded px-1.5 py-0.5 text-[11px] [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      명단 선택
                    </option>
                    {attendees.map((a) => (
                      <option key={a.id} value={a.email}>
                        {a.name} ({a.position} - {a.email})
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
                className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2] text-[#ECEEF2] placeholder-[#616773] text-xs font-mono"
              />
            </div>

            {/* CC Email */}
            <div>
              <label className="font-bold text-[#ECEEF2] block mb-1">참조 이메일 (CC - 선택사항)</label>
              <input
                type="text"
                value={emailForm.ccEmail}
                onChange={(e) => setEmailForm({ ...emailForm, ccEmail: e.target.value })}
                placeholder="참조할 담당자 이메일 (쉼표 구분)"
                className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2] text-[#ECEEF2] placeholder-[#616773] text-xs font-mono"
              />
            </div>

            {/* Subject */}
            <div>
              <label className="font-bold text-[#ECEEF2] block mb-1">이메일 제목</label>
              <input
                type="text"
                value={emailForm.subject}
                onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2] text-[#ECEEF2] placeholder-[#616773] text-xs font-semibold"
              />
            </div>

            {/* Custom Message / Body */}
            <div>
              <label className="font-bold text-[#ECEEF2] block mb-1">이메일 본문 전달 메시지</label>
              <textarea
                rows={4}
                value={emailForm.customMessage}
                onChange={(e) => setEmailForm({ ...emailForm, customMessage: e.target.value })}
                className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2] text-[#ECEEF2] placeholder-[#616773] text-xs leading-relaxed resize-none"
              />
            </div>

            {/* Attachment options */}
            <div className="p-3 bg-[#111215] rounded-lg border border-[#23262F] space-y-2">
              <span className="font-bold text-[#ECEEF2] block">시스템 자동 연계 첨부 파일:</span>
              <label className="flex items-center gap-2 cursor-pointer text-[#9BA1AE]">
                <input
                  type="checkbox"
                  checked={emailForm.attachSchedule}
                  onChange={(e) => setEmailForm({ ...emailForm, attachSchedule: e.target.checked })}
                  className="rounded border-[#23262F] text-[#ECEEF2] focus:ring-[#ECEEF2]"
                />
                <span>전체 세부 여정 타임테이블 1부 (총 {events.length}개 일정 자동 변환)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[#9BA1AE]">
                <input
                  type="checkbox"
                  checked={emailForm.attachAttendees}
                  onChange={(e) => setEmailForm({ ...emailForm, attachAttendees: e.target.checked })}
                  className="rounded border-[#23262F] text-[#ECEEF2] focus:ring-[#ECEEF2]"
                />
                <span>공식 파견 대표단 명단 및 인적사항 1부 (총 {attendees.length}명)</span>
              </label>
            </div>

            {/* Modal Buttons (Pure Icon-Only Buttons with Accessibility Tooltips) */}
            <div className="flex items-center justify-between pt-3 border-t border-[#23262F]">
              <a
                href={`mailto:${encodeURIComponent(emailForm.toEmail)}?subject=${encodeURIComponent(
                  emailForm.subject
                )}&body=${encodeURIComponent(
                  `${emailForm.customMessage}\n\n[공문 본문]\n${document.content}`
                )}`}
                className="p-2 border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] rounded-lg transition inline-flex items-center justify-center"
                title="기본 메일 앱으로 열기(mailto)"
                aria-label="기본 메일 앱으로 열기(mailto)"
              >
                <ExternalLink className="w-4 h-4" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] rounded-lg transition cursor-pointer flex items-center justify-center"
                  title="취소"
                  aria-label="취소"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onSendSubmit}
                  disabled={isSending}
                  className="p-2 bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] rounded-lg font-bold shadow-md transition disabled:opacity-50 cursor-pointer flex items-center justify-center"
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
