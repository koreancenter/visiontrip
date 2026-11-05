import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DashboardSummary } from '../services/api';
import { formatCurrency } from '../utils/format';

interface SummaryBarProps {
  summary: DashboardSummary | null;
  loading: boolean;
}

export function SummaryBar({ summary, loading }: SummaryBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (loading && !summary) {
    return (
      <div className="bg-[#09090B] border-b border-[#18181B] py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-4 animate-pulse">
          <div className="h-3.5 bg-white/[0.02] rounded w-20"></div>
          <div className="h-3.5 bg-white/[0.02] rounded w-32"></div>
          <div className="h-3.5 bg-white/[0.02] rounded w-28"></div>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <aside aria-label="사역 총괄 요약 지표" className="bg-[#09090B] border-b border-[#18181B] text-xs text-[#A1A1AA] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Collapsed Bar / Clean Metric Strip */}
        <div className="flex items-center justify-between py-2 min-h-[38px]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E4E4E7]"></span>
            <span className="font-semibold text-[#FAFAFA]">사역 총괄</span>
            <span className="text-[#27272A]" aria-hidden="true">·</span>
            <span className="text-[#A1A1AA]">
              일정 <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums">{summary.totalEvents}건</strong>
            </span>
            <span className="text-[#27272A]" aria-hidden="true">·</span>
            <span className="text-[#A1A1AA]">
              팀원 <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums">{summary.confirmedAttendees} / {summary.totalAttendees}명</strong>
            </span>

            {typeof summary.currentBudgetBalance === 'number' && (
              <>
                <span className="text-[#27272A] hidden sm:inline" aria-hidden="true">·</span>
                <span className="text-[#A1A1AA] hidden sm:inline">
                  집행 잔액{' '}
                  <strong className="font-semibold font-mono tabular-nums text-[#FAFAFA]">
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
            className="w-7 h-7 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
            title={isExpanded ? '상세 지표 접기' : '사역 세부 지표 펼치기'}
            aria-label={isExpanded ? '상세 지표 접기' : '사역 세부 지표 펼치기'}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-[#FAFAFA]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#A1A1AA]" />
            )}
          </button>
        </div>

        {/* Expanded Details - Quiet Monotone Pure Typography Grid */}
        {isExpanded && (
          <div className="py-3 border-t border-[#18181B] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pb-3">
            <div className="flex flex-col">
              <span className="text-[11px] text-[#52525B]">사역 일정</span>
              <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                {summary.totalEvents}건
              </strong>
            </div>

            {typeof summary.totalDocuments === 'number' && (
              <div className="flex flex-col">
                <span className="text-[11px] text-[#52525B]">선교 문서</span>
                <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                  {summary.sentDocuments} / {summary.totalDocuments}건
                </strong>
              </div>
            )}

            <div className="flex flex-col">
              <span className="text-[11px] text-[#52525B]">참여 팀원</span>
              <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                {summary.confirmedAttendees} / {summary.totalAttendees}명
              </strong>
            </div>

            <div className="flex flex-col">
              <span className="text-[11px] text-[#52525B]">숙소 배정</span>
              <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                {summary.assignedGuestsCount} / {summary.totalLodgingCapacity}명
              </strong>
            </div>

            {typeof summary.vehiclesCount === 'number' && (
              <div className="flex flex-col">
                <span className="text-[11px] text-[#52525B]">수송 차량</span>
                <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                  {summary.vehiclesCount}대 ({summary.assignedPassengersCount || 0}/{summary.totalVehicleCapacity || 0}인)
                </strong>
              </div>
            )}

            <div className="flex flex-col">
              <span className="text-[11px] text-[#52525B]">사역지·현지교회</span>
              <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                {summary.venuesCount}개소
              </strong>
            </div>

            <div className="flex flex-col">
              <span className="text-[11px] text-[#52525B]">동역 선교사</span>
              <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                {summary.vendorsCount}개처
              </strong>
            </div>

            {typeof summary.totalTasks === 'number' && (
              <div className="flex flex-col">
                <span className="text-[11px] text-[#52525B]">준비 과제</span>
                <strong className="text-[#FAFAFA] font-semibold font-mono tabular-nums text-xs mt-0.5">
                  {summary.completedTasks} / {summary.totalTasks}건
                </strong>
              </div>
            )}

            {typeof summary.currentBudgetBalance === 'number' && (
              <div className="flex flex-col sm:col-span-2">
                <span className="text-[11px] text-[#52525B]">재정 집행 잔액</span>
                <strong className="font-semibold font-mono tabular-nums text-xs mt-0.5 text-[#FAFAFA]">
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
