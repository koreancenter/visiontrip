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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#121215] rounded-2xl shadow-2xl max-w-xl w-full border border-[#26262C] overflow-hidden flex flex-col max-h-[90vh] text-[#F5F3ED]">
        {/* Modal Header */}
        <div className="bg-[#0E0E11] border-b border-[#26262C] px-5 py-4 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F3ED] tracking-tight">지난 일정 자동 완료 및 보관 관리</h3>
            <p className="text-[11px] text-[#A29E94] mt-0.5 font-normal">종료된 일정 일괄 상태 변경 및 캘린더 정리</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#18181D] border border-[#26262C] rounded-xl p-3 text-center">
              <span className="text-[11px] text-[#A29E94] font-medium">지난 전체 일정</span>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#F5F3ED]">{pastEvents.length}건</div>
            </div>
            <div className="bg-[#18181D] border border-[#26262C] rounded-xl p-3 text-center">
              <span className="text-[11px] text-[#A29E94] font-medium">미완료 지난일정</span>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#F5F3ED]">{pastUncompletedEvents.length}건</div>
            </div>
            <div className="bg-[#18181D] border border-[#26262C] rounded-xl p-3 text-center">
              <span className="text-[11px] text-[#A29E94] font-medium">현재 보관된 일정</span>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#F5F3ED]">{archivedEvents.length}건</div>
            </div>
          </div>

          {/* Action 1: 일괄 완료 처리 */}
          <div className="border border-[#26262C] rounded-xl p-4 bg-[#121215] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-[#F5F3ED]">
                  지난 미완료 일정 일괄 완료 처리
                </h4>
                <p className="text-xs text-[#A29E94] mt-1 leading-relaxed">
                  종료 시점이 지났으나 준비중/진행중인 일정을 일괄 <strong className="text-[#F5F3ED]">'완료'</strong> 상태로 변경합니다.
                </p>
              </div>
              <button
                type="button"
                disabled={pastUncompletedEvents.length === 0 || isProcessingAction}
                onClick={handleAutoComplete}
                className="w-9 h-9 rounded-lg bg-[#F5F3ED] hover:bg-white text-[#0A0A0B] disabled:opacity-20 disabled:cursor-not-allowed transition flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
                title={`${pastUncompletedEvents.length}건 일괄 완료`}
                aria-label={`${pastUncompletedEvents.length}건 일괄 완료`}
              >
                <CheckCheck className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action 2: 보관 처리 */}
          <div className="border border-[#26262C] rounded-xl p-4 bg-[#121215] space-y-3">
            <div>
              <h4 className="text-sm font-semibold text-[#F5F3ED]">
                지난 일정 보관 처리 (Archive)
              </h4>
              <p className="text-xs text-[#A29E94] mt-1 leading-relaxed">
                끝난 일정을 보관함으로 이동하여 주간/일간 캘린더를 정돈합니다.
              </p>
            </div>

            <div className="bg-[#18181D] p-3 rounded-lg border border-[#26262C] space-y-2">
              <label className="flex items-center gap-2 text-xs text-[#F5F3ED] cursor-pointer select-none">
                <input
                  type="radio"
                  name="archiveScope"
                  checked={archiveScopeOption === 'completed_only'}
                  onChange={() => setArchiveScopeOption('completed_only')}
                  className="accent-[#F5F3ED]"
                />
                <span>
                  <strong>완료된 지난 일정만 보관</strong> ({pastCompletedUnarchivedEvents.length}건 대상)
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[#F5F3ED] cursor-pointer select-none">
                <input
                  type="radio"
                  name="archiveScope"
                  checked={archiveScopeOption === 'all_past'}
                  onChange={() => setArchiveScopeOption('all_past')}
                  className="accent-[#F5F3ED]"
                />
                <span>
                  <strong>모든 지난 일정 보관</strong> (미완료 포함 {pastEvents.filter((e) => !e.isArchived).length}건 대상)
                </span>
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              {archivedEvents.length > 0 ? (
                <button
                  type="button"
                  disabled={isProcessingAction}
                  onClick={handleRestore}
                  className="w-8 h-8 rounded-lg border border-[#26262C] bg-[#18181D] hover:bg-[#202026] text-[#A29E94] hover:text-[#F5F3ED] flex items-center justify-center cursor-pointer disabled:opacity-20"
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
                className="w-9 h-9 rounded-lg bg-[#F5F3ED] hover:bg-white text-[#0A0A0B] disabled:opacity-20 disabled:cursor-not-allowed transition flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
                title="선택 일정 보관하기"
                aria-label="선택 일정 보관하기"
              >
                <Archive className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action 3: 자동화 환경설정 */}
          <div className="border border-[#26262C] rounded-xl p-4 bg-[#18181D] space-y-3">
            <h4 className="text-sm font-semibold text-[#F5F3ED]">
              자동화 동작 설정 (앱 로드시 자동 실행)
            </h4>

            <div className="space-y-2.5">
              <label className="flex items-start gap-3 bg-[#121215] p-3 rounded-lg border border-[#26262C] cursor-pointer hover:border-[#383842] transition">
                <input
                  type="checkbox"
                  checked={autoCompleteOnLoad}
                  onChange={(e) => onToggleAutoCompleteSetting(e.target.checked)}
                  className="mt-0.5 rounded accent-[#F5F3ED]"
                />
                <div>
                  <div className="text-xs font-semibold text-[#F5F3ED]">캘린더 접속 시 지난 일정 자동 완료 처리</div>
                  <p className="text-[11px] text-[#A29E94] mt-0.5 leading-relaxed">
                    일정 관리 화면을 열람할 때 종료된 일정이 있으면 자동으로 상태를 '완료'로 변경합니다.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 bg-[#121215] p-3 rounded-lg border border-[#26262C] cursor-pointer hover:border-[#383842] transition">
                <input
                  type="checkbox"
                  checked={autoArchiveOnLoad}
                  onChange={(e) => onToggleAutoArchiveSetting(e.target.checked)}
                  className="mt-0.5 rounded accent-[#F5F3ED]"
                />
                <div>
                  <div className="text-xs font-semibold text-[#F5F3ED]">캘린더 접속 시 완료된 지난 일정 자동 보관 처리</div>
                  <p className="text-[11px] text-[#A29E94] mt-0.5 leading-relaxed">
                    일정 관리 화면을 열람할 때 이미 완료된 과거 일정을 자동으로 보관함으로 이동합니다.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-[#0E0E11] border-t border-[#26262C] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#A29E94]">
            보관된 일정은 상단 툴바의 필터에서 언제든 다시 조회할 수 있습니다.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[#A29E94] hover:text-[#F5F3ED] bg-[#18181D] hover:bg-[#202026] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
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
