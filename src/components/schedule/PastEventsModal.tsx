import { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  AlertTriangle,
  Archive,
  ArchiveRestore,
  Sparkles,
  CheckCheck,
  X,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-indigo-400">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">지난 일정 자동 완료 및 보관 관리</h3>
              <p className="text-[11px] text-slate-300">종료된 일정 일괄 상태 변경 및 캘린더 정리</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
              <span className="text-[11px] text-slate-500 font-medium">지난 전체 일정</span>
              <div className="mt-1 text-xl font-bold font-mono text-slate-900">{pastEvents.length}건</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
              <span className="text-[11px] text-amber-700 font-medium flex items-center justify-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                <span>미완료 지난일정</span>
              </span>
              <div className="mt-1 text-xl font-bold font-mono text-amber-900">{pastUncompletedEvents.length}건</div>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-center">
              <span className="text-[11px] text-indigo-700 font-medium flex items-center justify-center gap-1">
                <Archive className="w-3 h-3" />
                <span>현재 보관된 일정</span>
              </span>
              <div className="mt-1 text-xl font-bold font-mono text-indigo-900">{archivedEvents.length}건</div>
            </div>
          </div>

          {/* Action 1: 일괄 완료 처리 */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCheck className="w-4 h-4 text-emerald-600" />
                  <span>지난 미완료 일정 일괄 완료 처리</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  종료 시점이 지났으나 준비중/진행중인 일정을 일괄 <strong className="text-emerald-700">'완료'</strong> 상태로 변경합니다.
                </p>
              </div>
              <button
                type="button"
                disabled={pastUncompletedEvents.length === 0 || isProcessingAction}
                onClick={handleAutoComplete}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{pastUncompletedEvents.length}건 일괄 완료</span>
              </button>
            </div>
          </div>

          {/* Action 2: 보관 처리 */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs space-y-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Archive className="w-4 h-4 text-indigo-600" />
                <span>지난 일정 보관 처리 (Archive)</span>
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                끝난 일정을 보관함으로 이동하여 주간/일간 캘린더를 정돈합니다.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
              <label className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer select-none">
                <input
                  type="radio"
                  name="archiveScope"
                  checked={archiveScopeOption === 'completed_only'}
                  onChange={() => setArchiveScopeOption('completed_only')}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  <strong>완료된 지난 일정만 보관</strong> ({pastCompletedUnarchivedEvents.length}건 대상)
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer select-none">
                <input
                  type="radio"
                  name="archiveScope"
                  checked={archiveScopeOption === 'all_past'}
                  onChange={() => setArchiveScopeOption('all_past')}
                  className="text-indigo-600 focus:ring-indigo-500"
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
                  className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <ArchiveRestore className="w-3.5 h-3.5" />
                  <span>보관함 ({archivedEvents.length}건) 전체 복원</span>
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
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Archive className="w-4 h-4" />
                <span>선택 일정 보관하기</span>
              </button>
            </div>
          </div>

          {/* Action 3: 자동화 환경설정 */}
          <div className="border border-indigo-100 rounded-xl p-4 bg-indigo-50/40 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h4 className="text-sm font-bold text-indigo-950">자동화 동작 설정 (앱 로드시 자동 실행)</h4>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-start gap-3 bg-white p-3 rounded-lg border border-indigo-100 cursor-pointer shadow-2xs hover:border-indigo-200 transition">
                <input
                  type="checkbox"
                  checked={autoCompleteOnLoad}
                  onChange={(e) => onToggleAutoCompleteSetting(e.target.checked)}
                  className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">캘린더 접속 시 지난 일정 자동 완료 처리</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    일정 관리 화면을 열람할 때 종료된 일정이 있으면 자동으로 상태를 '완료'로 변경합니다.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 bg-white p-3 rounded-lg border border-indigo-100 cursor-pointer shadow-2xs hover:border-indigo-200 transition">
                <input
                  type="checkbox"
                  checked={autoArchiveOnLoad}
                  onChange={(e) => onToggleAutoArchiveSetting(e.target.checked)}
                  className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">캘린더 접속 시 완료된 지난 일정 자동 보관 처리</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    일정 관리 화면을 열람할 때 이미 완료된 과거 일정을 자동으로 보관함으로 이동합니다.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500">
            보관된 일정은 상단 툴바의 필터에서 언제든 다시 조회할 수 있습니다.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-medium rounded-lg transition cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
