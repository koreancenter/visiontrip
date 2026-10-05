import { useState } from 'react';
import { CalendarDays, Users, Bed, Car, MapPin, Handshake, CheckSquare, FileText, FileSpreadsheet, ChevronUp, BarChart3 } from 'lucide-react';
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
      <div className="bg-white border-b border-slate-200 py-1.5 px-4 animate-pulse">
        <div className="max-w-7xl mx-auto flex gap-4">
          <div className="h-4 bg-slate-200 rounded w-24"></div>
          <div className="h-4 bg-slate-200 rounded w-24"></div>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="bg-slate-50/90 border-b border-slate-200/80 transition-all text-xs text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Collapsed Bar / Summary Header */}
        <div className="flex items-center justify-between py-1.5 min-h-[34px]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
            <span className="font-medium text-slate-700">비전트립 사역 총괄</span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-600">사역 일정 <strong className="text-slate-900 font-semibold">{summary.totalEvents}건</strong></span>
            {typeof summary.currentBudgetBalance === 'number' && (
              <>
                <span className="text-slate-400 hidden sm:inline">·</span>
                <span className="text-slate-600 hidden sm:inline">
                  선교 재정 잔액 <strong className={`font-semibold ${summary.currentBudgetBalance >= 0 ? 'text-teal-700' : 'text-rose-600'}`}>
                    ₩{formatCurrency(summary.currentBudgetBalance)}
                  </strong>
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            id="toggle-summary-bar-btn"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="p-1 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition cursor-pointer flex items-center justify-center"
            title={isExpanded ? '상세 요약 접기' : '전체 지표 펼쳐보기'}
            aria-label={isExpanded ? '상세 요약 접기' : '전체 지표 펼쳐보기'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <BarChart3 className="w-4 h-4 text-slate-500" />}
          </button>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="py-2 border-t border-slate-200/60 flex flex-wrap items-center gap-x-6 gap-y-2 pb-2.5">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-teal-600" />
              <span>사역 일정:</span>
              <strong className="text-slate-900 font-semibold">{summary.totalEvents}건</strong>
            </div>

            {typeof summary.totalDocuments === 'number' && (
              <div className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-600" />
                <span>선교 문서:</span>
                <strong className="text-slate-900 font-semibold">
                  {summary.sentDocuments} / {summary.totalDocuments}건
                </strong>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <span>선교 팀원:</span>
              <strong className="text-slate-900 font-semibold">
                {summary.confirmedAttendees} / {summary.totalAttendees}명
              </strong>
            </div>

            <div className="flex items-center gap-1.5">
              <Bed className="w-3.5 h-3.5 text-amber-600" />
              <span>숙소 배정:</span>
              <strong className="text-slate-900 font-semibold">
                {summary.assignedGuestsCount} / {summary.totalLodgingCapacity}명
              </strong>
            </div>

            {typeof summary.vehiclesCount === 'number' && (
              <div className="flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-blue-600" />
                <span>이동 차량:</span>
                <strong className="text-slate-900 font-semibold">
                  {summary.vehiclesCount}대 ({summary.assignedPassengersCount || 0} / {summary.totalVehicleCapacity || 0}명)
                </strong>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>선교지/사역지:</span>
              <strong className="text-slate-900 font-semibold">{summary.venuesCount}개소</strong>
            </div>

            <div className="flex items-center gap-1.5">
              <Handshake className="w-3.5 h-3.5 text-sky-600" />
              <span>협력 선교사:</span>
              <strong className="text-slate-900 font-semibold">{summary.vendorsCount}개소</strong>
            </div>

            {typeof summary.totalTasks === 'number' && (
              <div className="flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-purple-600" />
                <span>준비 과제:</span>
                <strong className="text-slate-900 font-semibold">
                  {summary.completedTasks} / {summary.totalTasks}건
                </strong>
              </div>
            )}

            {typeof summary.currentBudgetBalance === 'number' && (
              <div className="flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600" />
                <span>선교 재정 잔액:</span>
                <strong className={`font-semibold ${summary.currentBudgetBalance >= 0 ? 'text-teal-700' : 'text-rose-600'}`}>
                  ₩{summary.currentBudgetBalance.toLocaleString('ko-KR')}
                </strong>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
