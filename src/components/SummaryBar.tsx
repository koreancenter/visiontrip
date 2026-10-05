import { useState } from 'react';
import {
  CalendarDays,
  Users,
  Bed,
  Car,
  MapPin,
  Handshake,
  CheckSquare,
  FileText,
  FileSpreadsheet,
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
      <div className="bg-white/80 border-b border-slate-200/60 py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-4 animate-pulse">
          <div className="h-3.5 bg-slate-200 rounded w-20"></div>
          <div className="h-3.5 bg-slate-200 rounded w-32"></div>
          <div className="h-3.5 bg-slate-200 rounded w-28"></div>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <aside aria-label="사역 총괄 요약 지표" className="bg-white/80 backdrop-blur-xs border-b border-slate-200/60 text-xs text-slate-600 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Collapsed Bar / Clean Metric Strip */}
        <div className="flex items-center justify-between py-2 min-h-[38px]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span className="font-medium text-slate-900">사역 총괄</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-500">
              일정 <strong className="text-slate-800 font-semibold font-mono tabular-nums">{summary.totalEvents}건</strong>
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-500">
              팀원 <strong className="text-slate-800 font-semibold font-mono tabular-nums">{summary.confirmedAttendees} / {summary.totalAttendees}명</strong>
            </span>

            {typeof summary.currentBudgetBalance === 'number' && (
              <>
                <span className="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
                <span className="text-slate-500 hidden sm:inline">
                  집행 잔액{' '}
                  <strong className={`font-semibold font-mono tabular-nums ${summary.currentBudgetBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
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
            className="w-7 h-7 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer flex items-center justify-center"
            title={isExpanded ? '상세 지표 접기' : '사역 세부 지표 펼치기'}
            aria-label={isExpanded ? '상세 지표 접기' : '사역 세부 지표 펼치기'}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-slate-600" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>
        </div>

        {/* Expanded Details - Quiet Monotone Grid */}
        {isExpanded && (
          <div className="py-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400">사역 일정</span>
                <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                  {summary.totalEvents}건
                </strong>
              </div>
            </div>

            {typeof summary.totalDocuments === 'number' && (
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-slate-400">선교 문서</span>
                  <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                    {summary.sentDocuments} / {summary.totalDocuments}건
                  </strong>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400">참여 팀원</span>
                <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                  {summary.confirmedAttendees} / {summary.totalAttendees}명
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Bed className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400">숙소 배정</span>
                <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                  {summary.assignedGuestsCount} / {summary.totalLodgingCapacity}명
                </strong>
              </div>
            </div>

            {typeof summary.vehiclesCount === 'number' && (
              <div className="flex items-center gap-2">
                <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-slate-400">수송 차량</span>
                  <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                    {summary.vehiclesCount}대 ({summary.assignedPassengersCount || 0}/{summary.totalVehicleCapacity || 0}인)
                  </strong>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400">사역지/현지교회</span>
                <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                  {summary.venuesCount}개소
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Handshake className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400">동역 선교사</span>
                <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                  {summary.vendorsCount}개처
                </strong>
              </div>
            </div>

            {typeof summary.totalTasks === 'number' && (
              <div className="flex items-center gap-2">
                <CheckSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-slate-400">준비 과제</span>
                  <strong className="text-slate-800 font-semibold font-mono tabular-nums text-xs">
                    {summary.completedTasks} / {summary.totalTasks}건
                  </strong>
                </div>
              </div>
            )}

            {typeof summary.currentBudgetBalance === 'number' && (
              <div className="flex items-center gap-2 sm:col-span-2">
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-slate-400">재정 집행 잔액</span>
                  <strong className={`font-semibold font-mono tabular-nums text-xs ${summary.currentBudgetBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                    ₩{summary.currentBudgetBalance.toLocaleString('ko-KR')}
                  </strong>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
