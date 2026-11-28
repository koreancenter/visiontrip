import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DashboardSummary } from '../services/api';
import { formatCurrency } from '../utils/format';
import { useSecurityCamouflage, CamouflageText } from '../context/SecurityCamouflageContext';

interface SummaryBarProps {
  summary: DashboardSummary | null;
  loading: boolean;
}

export function SummaryBar({ summary, loading }: SummaryBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { mask } = useSecurityCamouflage();

  if (loading && !summary) {
    return (
      <div className="bg-sub border-b border-line py-2 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex items-center gap-4">
          <div className="h-3.5 bg-line dark:bg-elevated rounded-[3px] w-20 animate-pulse"></div>
          <div className="h-3.5 bg-line dark:bg-elevated rounded-[3px] w-32 animate-pulse"></div>
          <div className="h-3.5 bg-line dark:bg-elevated rounded-[3px] w-28 animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <aside aria-label={mask('사역 총괄 요약 지표')} className="bg-elevated border-b border-line text-[15px] text-ink-secondary transition-all">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Collapsed Bar */}
        <div className="flex items-center justify-between py-3 min-h-[48px]">
          <div className="flex items-center gap-3 flex-wrap">
            <CamouflageText original="사역 지표" camouflaged="활동 지표" className="font-bold text-accent" />
            <span className="text-[#CBD5E1] dark:text-ink" aria-hidden="true">·</span>
            <span className="text-ink-secondary">
              일정 <strong className="text-ink font-bold font-mono tabular-nums">{summary.totalEvents}건</strong>
            </span>
            <span className="text-[#CBD5E1] dark:text-ink" aria-hidden="true">·</span>
            <span className="text-ink-secondary">
              팀원 <strong className="text-ink font-bold font-mono tabular-nums">{summary.confirmedAttendees} / {summary.totalAttendees}명</strong>
            </span>

            {typeof summary.currentBudgetBalance === 'number' && (
              <>
                <span className="text-[#CBD5E1] dark:text-ink hidden sm:inline" aria-hidden="true">·</span>
                <span className="text-ink-secondary hidden sm:inline">
                  잔액{' '}
                  <strong className="font-bold font-mono tabular-nums text-ink">
                    ₩{formatCurrency(summary.currentBudgetBalance)}
                  </strong>
                </span>
              </>
            )}
          </div>

          {/* Toggle Button - Strictly Icon-Only */}
          <button
            type="button"
            id="toggle-summary-bar-btn"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="w-8 h-8 rounded-[4px] bg-white hover:bg-sub dark:hover:bg-surface-hover-strong border border-line-strong hover:border-accent/18 dark:hover:border-accent text-ink transition cursor-pointer flex items-center justify-center"
            title={isExpanded ? '상세 지표 접기' : mask('사역 세부 지표 펼치기')}
            aria-label={isExpanded ? '상세 지표 접기' : mask('사역 세부 지표 펼치기')}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-accent" />
            ) : (
              <ChevronDown className="w-4 h-4 text-accent" />
            )}
          </button>
        </div>

        {/* Expanded Details - High-Contrast Grid */}
        {isExpanded && (
          <div className="py-5 border-t border-line grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-ink-muted">{mask('사역 일정')}</span>
              <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                {summary.totalEvents}건
              </strong>
            </div>

            {typeof summary.totalDocuments === 'number' && (
              <div className="flex flex-col">
                <span className="text-[13px] font-medium text-ink-muted">{mask('선교 문서')}</span>
                <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                  {summary.sentDocuments} / {summary.totalDocuments}건
                </strong>
              </div>
            )}

            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-ink-muted">{mask('참여 팀원')}</span>
              <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                {summary.confirmedAttendees} / {summary.totalAttendees}명
              </strong>
            </div>

            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-ink-muted">숙소 배정</span>
              <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                {summary.assignedGuestsCount} / {summary.totalLodgingCapacity}명
              </strong>
            </div>

            {typeof summary.vehiclesCount === 'number' && (
              <div className="flex flex-col">
                <span className="text-[13px] font-medium text-ink-muted">수송 차량</span>
                <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                  {summary.vehiclesCount}대 ({summary.assignedPassengersCount || 0}/{summary.totalVehicleCapacity || 0}인)
                </strong>
              </div>
            )}

            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-ink-muted">{mask('사역지·현지교회')}</span>
              <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                {summary.venuesCount}개소
              </strong>
            </div>

            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-ink-muted">{mask('동역 선교사')}</span>
              <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                {summary.vendorsCount}개처
              </strong>
            </div>

            {typeof summary.totalTasks === 'number' && (
              <div className="flex flex-col">
                <span className="text-[13px] font-medium text-ink-muted">준비 과제</span>
                <strong className="text-ink font-bold font-mono tabular-nums text-[15px] mt-1">
                  {summary.completedTasks} / {summary.totalTasks}건
                </strong>
              </div>
            )}

            {typeof summary.currentBudgetBalance === 'number' && (
              <div className="flex flex-col sm:col-span-2">
                <span className="text-[13px] font-medium text-ink-muted">재정 집행 잔액</span>
                <strong className="font-bold font-mono tabular-nums text-[15px] mt-1 text-accent">
                  ₩{formatCurrency(summary.currentBudgetBalance)} (총예산 ₩{formatCurrency(summary.totalBudget)})
                </strong>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
