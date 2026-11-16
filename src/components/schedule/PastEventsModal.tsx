import { useState } from 'react';
import {
  X,
  CheckCheck,
  Archive,
  ArchiveRestore,
} from 'lucide-react';
import { ScheduleEvent } from '../../types';

interface PastEventsModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: ScheduleEvent[];
  pastEvents: ScheduleEvent[];
  pastUncompletedEvents: ScheduleEvent[];
  pastCompletedUnarchivedEvents: ScheduleEvent[];
  archivedEvents: ScheduleEvent[];
  autoCompleteOnLoad: boolean;
  autoArchiveOnLoad: boolean;
  onToggleAutoCompleteSetting: (enabled: boolean) => void;
  onToggleAutoArchiveSetting: (enabled: boolean) => void;
  onAutoCompleteAllPast: (silent?: boolean) => Promise<void>;
  onArchivePast: (scope: 'completed_only' | 'all_past') => Promise<void>;
  onRestoreAllArchived: () => Promise<void>;
}

export function PastEventsModal({
  isOpen,
  onClose,
  pastEvents,
  pastUncompletedEvents,
  pastCompletedUnarchivedEvents,
  archivedEvents,
  autoCompleteOnLoad,
  autoArchiveOnLoad,
  onToggleAutoCompleteSetting,
  onToggleAutoArchiveSetting,
  onAutoCompleteAllPast,
  onArchivePast,
  onRestoreAllArchived,
}: PastEventsModalProps) {
  const [archiveScopeOption, setArchiveScopeOption] = useState<'completed_only' | 'all_past'>('completed_only');
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  if (!isOpen) return null;

  const handleAutoComplete = async () => {
    try {
      setIsProcessingAction(true);
      await onAutoCompleteAllPast(false);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleArchive = async () => {
    try {
      setIsProcessingAction(true);
      await onArchivePast(archiveScopeOption);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleRestore = async () => {
    try {
      setIsProcessingAction(true);
      await onRestoreAllArchived();
    } finally {
      setIsProcessingAction(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-[#FFFFFF] max-w-xl w-full border-2 border-[#111111] overflow-hidden flex flex-col max-h-[90vh] text-[#111111]">
        {/* Modal Header */}
        <div className="bg-[#F8F9FA] border-b border-[#E2E8F0] p-6 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#111111] tracking-tight leading-snug">지난 일정 자동 완료 및 보관 관리</h3>
            <p className="text-[13px] text-[#555555] mt-1 font-medium">종료된 일정 일괄 상태 변경 및 캘린더 정리</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 text-[#555555] hover:text-[#111111] hover:bg-[#FFE600] border border-transparent hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#F8F9FA] border-t-2 border-t-[#111111] border-x border-b border-[#E2E8F0] p-4 text-center">
              <span className="text-[13px] text-[#555555] font-bold">지난 전체 일정</span>
              <div className="mt-1.5 text-[22px] font-extrabold font-mono tabular-nums text-[#111111]">{pastEvents.length}건</div>
            </div>
            <div className="bg-[#F8F9FA] border-t-2 border-t-[#E53E3E] border-x border-b border-[#E2E8F0] p-4 text-center">
              <span className="text-[13px] text-[#555555] font-bold">미완료 지난일정</span>
              <div className="mt-1.5 text-[22px] font-extrabold font-mono tabular-nums text-[#E53E3E]">{pastUncompletedEvents.length}건</div>
            </div>
            <div className="bg-[#F8F9FA] border-t-2 border-t-[#3182CE] border-x border-b border-[#E2E8F0] p-4 text-center">
              <span className="text-[13px] text-[#555555] font-bold">현재 보관된 일정</span>
              <div className="mt-1.5 text-[22px] font-extrabold font-mono tabular-nums text-[#3182CE]">{archivedEvents.length}건</div>
            </div>
          </div>

          {/* Action 1: 일괄 완료 처리 */}
          <div className="border border-[#E2E8F0] p-6 bg-[#FFFFFF] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-[17px] font-extrabold text-[#111111]">
                  지난 미완료 일정 일괄 완료 처리
                </h4>
                <p className="text-[14px] text-[#555555] mt-1 leading-relaxed">
                  종료 시점이 지났으나 준비중/진행중인 일정을 일괄 <strong className="text-[#111111]">'완료'</strong> 상태로 변경합니다.
                </p>
              </div>
              <button
                type="button"
                disabled={pastUncompletedEvents.length === 0 || isProcessingAction}
                onClick={handleAutoComplete}
                className="w-9 h-9 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center justify-center shrink-0 cursor-pointer"
                title={`${pastUncompletedEvents.length}건 일괄 완료`}
                aria-label={`${pastUncompletedEvents.length}건 일괄 완료`}
              >
                <CheckCheck className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action 2: 보관 처리 */}
          <div className="border border-[#E2E8F0] p-6 bg-[#FFFFFF] space-y-4">
            <div>
              <h4 className="text-[17px] font-extrabold text-[#111111]">
                지난 일정 보관 처리 (Archive)
              </h4>
              <p className="text-[14px] text-[#555555] mt-1 leading-relaxed">
                끝난 일정을 보관함으로 이동하여 주간/일간 캘린더를 정돈합니다.
              </p>
            </div>

            <div className="bg-[#F8F9FA] p-4 border border-[#E2E8F0] space-y-3">
              <label className="flex items-center gap-2.5 text-[15px] text-[#111111] cursor-pointer select-none">
                <input
                  type="radio"
                  name="archiveScope"
                  checked={archiveScopeOption === 'completed_only'}
                  onChange={() => setArchiveScopeOption('completed_only')}
                  className="accent-[#111111] w-4 h-4"
                />
                <span>
                  <strong>완료된 지난 일정만 보관</strong> <span className="text-[#555555] font-mono tabular-nums">({pastCompletedUnarchivedEvents.length}건 대상)</span>
                </span>
              </label>

              <label className="flex items-center gap-2.5 text-[15px] text-[#111111] cursor-pointer select-none">
                <input
                  type="radio"
                  name="archiveScope"
                  checked={archiveScopeOption === 'all_past'}
                  onChange={() => setArchiveScopeOption('all_past')}
                  className="accent-[#111111] w-4 h-4"
                />
                <span>
                  <strong>모든 지난 일정 보관</strong> <span className="text-[#555555] font-mono tabular-nums">(미완료 포함 {pastEvents.filter((e) => !e.isArchived).length}건 대상)</span>
                </span>
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              {archivedEvents.length > 0 ? (
                <button
                  type="button"
                  disabled={isProcessingAction}
                  onClick={handleRestore}
                  className="w-9 h-9 border border-[#111111] bg-[#FFFFFF] hover:bg-[#5BC2E7] text-[#111111] flex items-center justify-center cursor-pointer disabled:opacity-30 transition"
                  title={`보관함 (${archivedEvents.length}건) 전체 복원`}
                  aria-label={`보관함 (${archivedEvents.length}건) 전체 복원`}
                >
                  <ArchiveRestore className="w-4 h-4" />
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                disabled={
                  isProcessingAction ||
                  (archiveScopeOption === 'completed_only'
                    ? pastCompletedUnarchivedEvents.length === 0
                    : pastEvents.filter((e) => !e.isArchived).length === 0)
                }
                onClick={handleArchive}
                className="w-9 h-9 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center justify-center shrink-0 cursor-pointer"
                title="선택 일정 보관하기"
                aria-label="선택 일정 보관하기"
              >
                <Archive className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action 3: 자동화 환경설정 */}
          <div className="border border-[#E2E8F0] p-6 bg-[#F8F9FA] space-y-3.5">
            <h4 className="text-[17px] font-extrabold text-[#111111]">
              자동화 동작 설정 (앱 로드시 자동 실행)
            </h4>

            <div className="space-y-3">
              <label className="flex items-start gap-3 bg-[#FFFFFF] p-4 border border-[#E2E8F0] cursor-pointer hover:border-[#111111] transition">
                <input
                  type="checkbox"
                  checked={autoCompleteOnLoad}
                  onChange={(e) => onToggleAutoCompleteSetting(e.target.checked)}
                  className="mt-1 accent-[#111111] w-4 h-4"
                />
                <div>
                  <div className="text-[15px] font-bold text-[#111111]">캘린더 접속 시 지난 일정 자동 완료 처리</div>
                  <p className="text-[13px] text-[#555555] mt-1 leading-relaxed">
                    일정 관리 화면을 열람할 때 종료된 일정이 있으면 자동으로 상태를 '완료'로 변경합니다.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 bg-[#FFFFFF] p-4 border border-[#E2E8F0] cursor-pointer hover:border-[#111111] transition">
                <input
                  type="checkbox"
                  checked={autoArchiveOnLoad}
                  onChange={(e) => onToggleAutoArchiveSetting(e.target.checked)}
                  className="mt-1 accent-[#111111] w-4 h-4"
                />
                <div>
                  <div className="text-[15px] font-bold text-[#111111]">캘린더 접속 시 완료된 지난 일정 자동 보관 처리</div>
                  <p className="text-[13px] text-[#555555] mt-1 leading-relaxed">
                    일정 관리 화면을 열람할 때 이미 완료된 과거 일정을 자동으로 보관함으로 이동합니다.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#F8F9FA] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[13px] text-[#555555] font-medium">
            보관된 일정은 상단 툴바의 필터에서 언제든 다시 조회할 수 있습니다.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 text-[#555555] hover:text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
