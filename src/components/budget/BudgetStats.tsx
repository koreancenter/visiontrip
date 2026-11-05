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
        badgeClass: 'bg-[#18181D] text-[#F5F3ED] border-[#3E3E48]',
      };
    }
    if (rawExpenseRate > 85) {
      return {
        label: '소진 주의',
        badgeClass: 'bg-[#18181D] text-[#A29E94] border-[#26262C]',
      };
    }
    return {
      label: '정상 집행',
      badgeClass: 'bg-[#18181D] text-[#F5F3ED] border-[#26262C]',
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

  // Category expense breakdown in pure monochromatic Hanji White and ink shades
  const categoryPieData = useMemo(() => {
    const catMap = new Map<string, number>();
    budget.forEach((item) => {
      const exp = Number(item.expense) || 0;
      if (exp > 0) {
        const cat = item.category || '기타';
        catMap.set(cat, (catMap.get(cat) || 0) + exp);
      }
    });
    const palette = ['#F5F3ED', '#D8D4CA', '#A29E94', '#7A766E', '#524F48', '#383632'];
    return Array.from(catMap.entries()).map(([name, value], i) => ({
      name,
      value,
      color: palette[i % palette.length],
    }));
  }, [budget]);

  const ratioPieData = useMemo(() => [
    { name: '수입', value: totals.totalIncome, color: '#F5F3ED' },
    { name: '지출', value: totals.totalExpense, color: '#6E6A62' },
  ], [totals]);

  return (
    <div className="border-b border-[#26262C] bg-[#121215]">
      {/* 1. Ultra-Clean 3-Metric KPI Grid (Luxury Minimalism) */}
      <div className="p-3.5 sm:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Income Card */}
          <div className="bg-[#1C1E24] border border-[#23262F] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#9BA1AE] flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#ECEEF2] shrink-0" />
                <span>총 수입</span>
              </span>
              <span className="text-[11px] text-[#616773] font-normal hidden sm:inline">후원·회비</span>
            </div>
            <div className="mt-2">
              <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-[#ECEEF2] truncate">
                +₩{formatCurrency(totals.totalIncome)}
              </p>
            </div>
          </div>

          {/* Expense Card */}
          <div className="bg-[#1C1E24] border border-[#23262F] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#9BA1AE] flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-[#9BA1AE] shrink-0" />
                <span>총 지출</span>
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[#616773]">
                {expenseRate}% 집행
              </span>
            </div>
            <div className="mt-2">
              <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-[#9BA1AE] truncate">
                -₩{formatCurrency(totals.totalExpense)}
              </p>
            </div>
          </div>

          {/* Net Balance Card */}
          <div className="bg-[#1C1E24] border border-[#23262F] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#9BA1AE] flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#ECEEF2] shrink-0" />
                <span>현재 잔액</span>
              </span>
              <span className="text-[11px] font-medium text-[#9BA1AE]">
                · {healthStatus.label}
              </span>
            </div>
            <div className="mt-2">
              <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums truncate text-[#ECEEF2]">
                ₩{formatCurrency(totals.netBalance)}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Slim Progress Bar with Chart Toggle */}
        <div className="mt-3.5 pt-3 border-t border-[#23262F] flex items-center gap-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs text-[#9BA1AE] mb-1.5">
              <span>
                예산 집행률 <strong className="text-[#ECEEF2] font-semibold font-mono tabular-nums">{expenseRate}%</strong>
              </span>
              <span className="font-mono tabular-nums text-[11px] text-[#616773]">
                가용 잔액 ₩{formatCurrency(totals.netBalance)}
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#111215] border border-[#23262F] rounded-full overflow-hidden flex">
              <div
                style={{ width: `${clampedExpenseRate}%` }}
                className="h-full bg-[#525B6E] transition-all duration-300"
                title={`지출 집행률: ${expenseRate}%`}
              />
            </div>
          </div>

          {/* Toggle Analytics Chart: Icon-Only Button per RULE[AGENTS_md] */}
          <button
            type="button"
            onClick={() => setShowCharts((prev) => !prev)}
            className={`w-8 h-8 rounded-lg border transition cursor-pointer flex items-center justify-center shrink-0 ${
              showCharts
                ? 'bg-[#2D3342] text-[#ECEEF2] border-[#444C5F] shadow-2xs'
                : 'bg-[#1C1E24] text-[#9BA1AE] hover:text-[#ECEEF2] border-[#23262F] hover:bg-[#252831]'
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
        <div className="p-3 sm:p-4 bg-[#111215] border-t border-[#23262F] grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs animate-in fade-in duration-150">
          {/* Category Breakdown Chart */}
          <div className="bg-[#1C1E24] border border-[#23262F] rounded-xl p-3 shadow-2xs">
            <div className="flex items-center justify-between pb-2 border-b border-[#23262F] mb-2">
              <span className="font-semibold text-[#ECEEF2] flex items-center gap-1.5">
                <PieChartIcon className="w-3.5 h-3.5 text-[#ECEEF2]" />
                지출 항목별(카테고리) 비중
              </span>
              <button
                type="button"
                onClick={() => setPieMode((prev) => (prev === 'category' ? 'ratio' : 'category'))}
                className="p-1 rounded text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#252831] transition cursor-pointer flex items-center justify-center"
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
                    contentStyle={{ backgroundColor: '#18181D', borderColor: '#26262C', color: '#F5F3ED' }}
                    itemStyle={{ color: '#F5F3ED' }}
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '금액']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] mt-1 pt-2 border-t border-[#26262C]">
              {(pieMode === 'category' ? categoryPieData : ratioPieData).slice(0, 5).map((entry) => (
                <span key={entry.name} className="flex items-center gap-1 text-[#A29E94]">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Timeline Trend Chart */}
          <div className="bg-[#18181D] border border-[#26262C] rounded-xl p-3 shadow-2xs">
            <div className="pb-2 border-b border-[#26262C] mb-2 flex items-center justify-between">
              <span className="font-bold text-[#F5F3ED] flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-[#F5F3ED]" />
                기간별 입출금 및 잔액 추이
              </span>
              <span className="text-[10px] text-[#6E6A62]">일자별 흐름</span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={timelineChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#26262C" />
                  <XAxis dataKey="shortDate" tick={{ fontSize: 10, fill: '#6E6A62' }} stroke="#26262C" />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#6E6A62' }}
                    stroke="#26262C"
                    tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : `${v}`)}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181D', borderColor: '#26262C', color: '#F5F3ED' }}
                    itemStyle={{ color: '#F5F3ED' }}
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '']}
                  />
                  <Bar dataKey="income" name="수입" fill="#F5F3ED" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="expense" name="지출" fill="#6E6A62" radius={[2, 2, 0, 0]} />
                  <Line type="monotone" dataKey="balance" name="잔액" stroke="#A29E94" strokeWidth={2} dot={{ r: 2 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
