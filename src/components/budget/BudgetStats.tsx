import { useState, useMemo } from 'react';
import { BudgetItem } from '../../types';
import { formatCurrency } from '../../utils/format';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  BarChart3,
  PieChart as PieChartIcon,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

interface BudgetStatsProps {
  budget: BudgetItem[];
  totals: {
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
  };
  allocatedTargetBudget?: number;
}

export function BudgetStats({ budget, totals, allocatedTargetBudget = 25000000 }: BudgetStatsProps) {
  // Mobile optimization: charts are collapsed by default to keep the screen clean and glanceable
  const [showCharts, setShowCharts] = useState(false);
  const [pieMode, setPieMode] = useState<'category' | 'ratio'>('category');

  const effectiveBudget = totals.totalIncome > 0 ? totals.totalIncome : allocatedTargetBudget;
  const rawExpenseRate = effectiveBudget > 0 ? (totals.totalExpense / effectiveBudget) * 100 : 0;
  const expenseRate = rawExpenseRate.toFixed(1);
  const clampedExpenseRate = Math.min(100, Math.max(0, rawExpenseRate));

  const healthStatus = useMemo(() => {
    if (totals.netBalance < 0) {
      return {
        label: '예산 초과',
        badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
      };
    }
    if (rawExpenseRate > 85) {
      return {
        label: '소진 주의',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      };
    }
    return {
      label: '정상 집행',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
  }, [totals.netBalance, rawExpenseRate]);

  // Timeline chart data
  const timelineChartData = useMemo(() => {
    const dateMap = new Map<string, { date: string; income: number; expense: number }>();
    const sorted = [...budget].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.createdAt || a.id).localeCompare(b.createdAt || b.id);
    });

    sorted.forEach((item) => {
      const d = item.date;
      const current = dateMap.get(d) || { date: d, income: 0, expense: 0 };
      current.income += Number(item.income) || 0;
      current.expense += Number(item.expense) || 0;
      dateMap.set(d, current);
    });

    let runningBal = 0;
    return Array.from(dateMap.values()).map((entry) => {
      runningBal += entry.income - entry.expense;
      const shortDate = entry.date.length >= 10 ? entry.date.slice(5) : entry.date;
      return {
        ...entry,
        shortDate,
        balance: runningBal,
      };
    });
  }, [budget]);

  // Category expense breakdown
  const categoryPieData = useMemo(() => {
    const catMap = new Map<string, number>();
    budget.forEach((item) => {
      const exp = Number(item.expense) || 0;
      if (exp > 0) {
        const cat = item.category || '기타';
        catMap.set(cat, (catMap.get(cat) || 0) + exp);
      }
    });
    const palette = ['#0d9488', '#0284c7', '#f59e0b', '#e11d48', '#8b5cf6', '#64748b'];
    return Array.from(catMap.entries()).map(([name, value], i) => ({
      name,
      value,
      color: palette[i % palette.length],
    }));
  }, [budget]);

  const ratioPieData = useMemo(() => [
    { name: '수입', value: totals.totalIncome, color: '#0d9488' },
    { name: '지출', value: totals.totalExpense, color: '#e11d48' },
  ], [totals]);

  return (
    <div className="border-b border-slate-200 bg-white">
      {/* 1. Ultra-Clean 3-Metric KPI Grid (Mobile Optimized) */}
      <div className="p-3 sm:p-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
          {/* Income Card */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-semibold text-emerald-800 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                <span>총 수입</span>
              </span>
            </div>
            <div className="mt-1 sm:mt-2">
              <p className="text-sm sm:text-lg font-bold font-mono text-emerald-700 truncate">
                +₩{formatCurrency(totals.totalIncome)}
              </p>
              <p className="text-[10px] text-emerald-600/80 hidden sm:block mt-0.5">후원금 및 참가회비</p>
            </div>
          </div>

          {/* Expense Card */}
          <div className="bg-rose-50/70 border border-rose-200/80 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-semibold text-rose-800 flex items-center gap-1">
                <TrendingDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-600 shrink-0" />
                <span>총 지출</span>
              </span>
              <span className="text-[10px] font-bold font-mono text-rose-700 hidden sm:inline">
                {expenseRate}%
              </span>
            </div>
            <div className="mt-1 sm:mt-2">
              <p className="text-sm sm:text-lg font-bold font-mono text-rose-600 truncate">
                -₩{formatCurrency(totals.totalExpense)}
              </p>
              <p className="text-[10px] text-rose-600/80 hidden sm:block mt-0.5">기집행 결제액</p>
            </div>
          </div>

          {/* Net Balance Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-800 flex items-center gap-1">
                <Wallet className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-600 shrink-0" />
                <span>현재 잔액</span>
              </span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold border ${healthStatus.badgeClass}`}>
                {healthStatus.label}
              </span>
            </div>
            <div className="mt-1 sm:mt-2">
              <p className={`text-sm sm:text-lg font-bold font-mono truncate ${totals.netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                ₩{formatCurrency(totals.netBalance)}
              </p>
              <p className="text-[10px] text-slate-500 hidden sm:block mt-0.5">실시간 가용 재정</p>
            </div>
          </div>
        </div>

        {/* 2. Slim Progress Bar with Chart Toggle */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
              <span className="font-medium">
                예산 집행률 <strong className="text-slate-900 font-bold">{expenseRate}%</strong>
              </span>
              <span className="text-slate-400 font-mono text-[10px]">
                잔액 ₩{formatCurrency(totals.netBalance)}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200 flex">
              <div
                style={{ width: `${clampedExpenseRate}%` }}
                className={`h-full transition-all duration-300 ${
                  clampedExpenseRate > 90 ? 'bg-rose-500' : clampedExpenseRate > 70 ? 'bg-amber-500' : 'bg-teal-500'
                }`}
                title={`지출 집행률: ${expenseRate}%`}
              />
            </div>
          </div>

          {/* Toggle Analytics Chart: Icon-Only Button */}
          <button
            type="button"
            onClick={() => setShowCharts((prev) => !prev)}
            className={`p-1.5 rounded-lg border transition cursor-pointer flex items-center justify-center shrink-0 ${
              showCharts
                ? 'bg-teal-50 text-teal-700 border-teal-300 shadow-2xs'
                : 'bg-white text-slate-500 hover:text-slate-800 border-slate-200'
            }`}
            title={showCharts ? '통계 차트 접기' : '통계 차트 보기'}
            aria-label={showCharts ? '통계 차트 접기' : '통계 차트 보기'}
          >
            {showCharts ? <ChevronUp className="w-4 h-4" /> : <BarChart3 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 3. Collapsible Analytics Section */}
      {showCharts && (
        <div className="p-3 sm:p-4 bg-slate-50/70 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs animate-in fade-in duration-150">
          {/* Category Breakdown Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <PieChartIcon className="w-3.5 h-3.5 text-teal-600" />
                지출 항목별(카테고리) 비중
              </span>
              <button
                type="button"
                onClick={() => setPieMode((prev) => (prev === 'category' ? 'ratio' : 'category'))}
                className="p-1 rounded text-slate-500 hover:text-teal-700 hover:bg-slate-100 transition cursor-pointer flex items-center justify-center"
                title={pieMode === 'category' ? '수입/지출 비율 보기' : '카테고리별 보기'}
                aria-label={pieMode === 'category' ? '수입/지출 비율 보기' : '카테고리별 보기'}
              >
                <PieChartIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieMode === 'category' ? categoryPieData : ratioPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={36}
                    outerRadius={60}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {(pieMode === 'category' ? categoryPieData : ratioPieData).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '금액']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] mt-1 pt-2 border-t border-slate-100">
              {(pieMode === 'category' ? categoryPieData : ratioPieData).slice(0, 5).map((entry) => (
                <span key={entry.name} className="flex items-center gap-1 text-slate-600">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Timeline Trend Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
            <div className="pb-2 border-b border-slate-100 mb-2 flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-teal-600" />
                기간별 입출금 및 잔액 추이
              </span>
              <span className="text-[10px] text-slate-400">일자별 흐름</span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={timelineChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="shortDate" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : `${v}`)}
                  />
                  <Tooltip
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '']}
                  />
                  <Bar dataKey="income" name="수입" fill="#0d9488" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="expense" name="지출" fill="#e11d48" radius={[2, 2, 0, 0]} />
                  <Line type="monotone" dataKey="balance" name="잔액" stroke="#0f172a" strokeWidth={2} dot={{ r: 2 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
