import { useState } from 'react';
import {
  X,
  CheckCheck,
  Archive,
  ArchiveRestore,
  CalendarCheck,
} from 'lucide-react';
import { ScheduleEvent } from '../../types';
import { BaseModal, ModalIconActionButton } from '../BaseModal';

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
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      fixedBodyHeight="h-[min(480px,64dvh)]"
      preventClose={isProcessingAction}
      icon={<CalendarCheck className="w-4 h-4 text-accent" />}
      title="지난 일정 자동 완료 및 보관 관리"
      subtitle="종료된 일정 일괄 상태 변경 및 캘린더 정리"
      footerHint="보관된 일정은 상단 툴바의 필터에서 언제든 다시 조회할 수 있습니다."
      footerActions={
        <ModalIconActionButton
          variant="secondary"
          icon={<X className="w-4 h-4" />}
          label="닫기"
          onClick={onClose}
          disabled={isProcessingAction}
        />
      }
    >
      <div className="space-y-5">
        {/* Summary Metric Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-elevated border border-line border-t-2 border-t-accent rounded-xl p-4 text-center">
            <span className="text-xs text-ink-secondary font-bold">지난 전체 일정</span>
            <div className="mt-1 text-xl font-extrabold font-mono tabular-nums text-ink">
              {pastEvents.length}건
            </div>
          </div>
          <div className="bg-[#FEF2F2]/60 dark:bg-elevated border border-[#FECACA] dark:border-line-strong border-t-2 border-t-[#B91C1C] dark:border-t-[#FCA5A5] rounded-xl p-4 text-center">
            <span className="text-xs text-ink-secondary font-bold">미완료 지난일정</span>
            <div className="mt-1 text-xl font-extrabold font-mono tabular-nums text-[#B91C1C] dark:text-[#FCA5A5]">
              {pastUncompletedEvents.length}건
            </div>
          </div>
          <div className="bg-[#EFF6FF]/60 dark:bg-elevated border border-[#BFDBFE] dark:border-line-strong border-t-2 border-t-[#1E3A8A] dark:border-t-[#93C5FD] rounded-xl p-4 text-center">
            <span className="text-xs text-ink-secondary font-bold">현재 보관된 일정</span>
            <div className="mt-1 text-xl font-extrabold font-mono tabular-nums text-[#1E3A8A] dark:text-[#93C5FD]">
              {archivedEvents.length}건
            </div>
          </div>
        </div>

        {/* Action 1: 일괄 완료 처리 */}
        <div className="border border-line rounded-xl p-5 bg-elevated">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h4 className="text-sm font-extrabold text-ink">
                지난 미완료 일정 일괄 완료 처리
              </h4>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                종료 시점이 지났으나 준비중/진행중인 일정을 일괄 <strong className="text-accent">'완료'</strong> 상태로 변경합니다.
              </p>
            </div>
            <ModalIconActionButton
              variant="primary"
              disabled={pastUncompletedEvents.length === 0 || isProcessingAction}
              onClick={handleAutoComplete}
              icon={<CheckCheck className="w-4 h-4" />}
              label={`${pastUncompletedEvents.length}건 일괄 완료`}
            />
          </div>
        </div>

        {/* Action 2: 보관 처리 */}
        <div className="border border-line rounded-xl p-5 bg-elevated space-y-4">
          <div>
            <h4 className="text-sm font-extrabold text-ink">
              지난 일정 보관 처리 (Archive)
            </h4>
            <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
              끝난 일정을 보관함으로 이동하여 주간/일간 캘린더를 정돈합니다.
            </p>
          </div>

          <div className="bg-surface dark:bg-elevated p-4 rounded-xl border border-line space-y-2.5">
            <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer select-none">
              <input
                type="radio"
                name="archiveScope"
                checked={archiveScopeOption === 'completed_only'}
                onChange={() => setArchiveScopeOption('completed_only')}
                className="accent-accent w-4 h-4"
              />
              <span>
                <strong>완료된 지난 일정만 보관</strong>{' '}
                <span className="text-ink-muted font-mono tabular-nums text-xs">
                  ({pastCompletedUnarchivedEvents.length}건 대상)
                </span>
              </span>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer select-none">
              <input
                type="radio"
                name="archiveScope"
                checked={archiveScopeOption === 'all_past'}
                onChange={() => setArchiveScopeOption('all_past')}
                className="accent-accent w-4 h-4"
              />
              <span>
                <strong>모든 지난 일정 보관</strong>{' '}
                <span className="text-ink-muted font-mono tabular-nums text-xs">
                  (미완료 포함 {pastEvents.filter((e) => !e.isArchived).length}건 대상)
                </span>
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            {archivedEvents.length > 0 ? (
              <ModalIconActionButton
                variant="secondary"
                disabled={isProcessingAction}
                onClick={handleRestore}
                icon={<ArchiveRestore className="w-4 h-4" />}
                label={`보관함 (${archivedEvents.length}건) 전체 복원`}
              />
            ) : (
              <div />
            )}

            <ModalIconActionButton
              variant="primary"
              disabled={
                isProcessingAction ||
                (archiveScopeOption === 'completed_only'
                  ? pastCompletedUnarchivedEvents.length === 0
                  : pastEvents.filter((e) => !e.isArchived).length === 0)
              }
              onClick={handleArchive}
              icon={<Archive className="w-4 h-4" />}
              label="선택 일정 보관하기"
            />
          </div>
        </div>

        {/* Action 3: 자동화 환경설정 */}
        <div className="border border-line rounded-xl p-5 bg-elevated space-y-3">
          <h4 className="text-sm font-extrabold text-ink">
            자동화 동작 설정 (앱 로드시 자동 실행)
          </h4>

          <div className="space-y-2.5">
            <label className="flex items-start gap-3 bg-surface dark:bg-elevated p-3.5 rounded-xl border border-line cursor-pointer hover:border-accent transition">
              <input
                type="checkbox"
                checked={autoCompleteOnLoad}
                onChange={(e) => onToggleAutoCompleteSetting(e.target.checked)}
                className="mt-0.5 accent-accent w-4 h-4"
              />
              <div>
                <div className="text-sm font-bold text-ink">
                  캘린더 접속 시 지난 일정 자동 완료 처리
                </div>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                  일정 관리 화면을 열람할 때 종료된 일정이 있으면 자동으로 상태를 '완료'로 변경합니다.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 bg-surface dark:bg-elevated p-3.5 rounded-xl border border-line cursor-pointer hover:border-accent transition">
              <input
                type="checkbox"
                checked={autoArchiveOnLoad}
                onChange={(e) => onToggleAutoArchiveSetting(e.target.checked)}
                className="mt-0.5 accent-accent w-4 h-4"
              />
              <div>
                <div className="text-sm font-bold text-ink">
                  캘린더 접속 시 완료된 지난 일정 자동 보관 처리
                </div>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                  일정 관리 화면을 열람할 때 이미 완료된 과거 일정을 자동으로 보관함으로 이동합니다.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}
