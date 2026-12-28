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
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { useTheme } from '../../context/ThemeContext';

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
  const { mask } = useSecurityCamouflage();
  const { theme, isDark } = useTheme();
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
        textClass: 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold',
      };
    }
    if (rawExpenseRate > 85) {
      return {
        label: '소진 주의',
        textClass: 'text-highlight font-bold',
      };
    }
    return {
      label: '정상 집행',
      textClass: 'text-[#15803D] dark:text-[#6EE7B7] font-bold',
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

  // Category expense breakdown (6-theme contrast palette)
  const categoryPieData = useMemo(() => {
    const catMap = new Map<string, number>();
    budget.forEach((item) => {
      const exp = Number(item.expense) || 0;
      if (exp > 0) {
        const cat = item.category || '기타';
        catMap.set(cat, (catMap.get(cat) || 0) + exp);
      }
    });
    const paletteByTheme = {
      light: ['#1B4332', '#1E3A8A', '#B45309', '#15803D', '#B91C1C', '#6D28D9'],
      dark: ['#FAFAFA', '#A1A1AA', '#71717A', '#D4D4D8', '#52525B', '#E4E4E7'],
      spring: ['#BE185D', '#4D7C0F', '#9D174D', '#15803D', '#0369A1', '#6D28D9'],
      summer: ['#0369A1', '#0F766E', '#1D4ED8', '#15803D', '#334155', '#6D28D9'],
      autumn: ['#B45309', '#9A3412', '#15803D', '#B91C1C', '#78350F', '#1E3A8A'],
      winter: ['#1E293B', '#BE123C', '#0369A1', '#475569', '#15803D', '#6D28D9'],
    };
    const palette = paletteByTheme[theme] || paletteByTheme.light;
    return Array.from(catMap.entries()).map(([name, value], i) => ({
      name: mask(name),
      value,
      color: palette[i % palette.length],
    }));
  }, [budget, mask, theme]);

  const ratioPieData = useMemo(
    () => [
      { name: '수입', value: totals.totalIncome, color: isDark ? '#FAFAFA' : '#15803D' },
      { name: '지출', value: totals.totalExpense, color: isDark ? '#71717A' : '#B91C1C' },
    ],
    [totals, isDark]
  );

  const chartColors = {
    pieStroke: 'var(--bg-surface)',
    tooltipBg: 'var(--bg-elevated)',
    tooltipBorder: 'var(--border-strong)',
    tooltipInk: 'var(--text-primary)',
    tooltipLabel: 'var(--accent-primary)',
    gridStroke: 'var(--border-subtle)',
    axisTick: 'var(--text-muted)',
    axisStroke: 'var(--border-strong)',
    incomeFill: isDark ? '#FAFAFA' : '#15803D',
    expenseFill: isDark ? '#71717A' : '#B91C1C',
    balanceStroke: 'var(--accent-primary)',
  };

  return (
    <div className="border-b border-line bg-surface">
      {/* 1. Compact Single-Strip Financial Summary & Execution Meter */}
      <div className="px-4 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 lg:gap-4">
        {/* Inline 3-Metric Summary */}
        <div className="grid grid-cols-3 lg:flex lg:items-center gap-2 sm:gap-3 lg:gap-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5 min-w-0">
            <span className="text-[11.5px] font-semibold text-ink-muted flex items-center gap-1 shrink-0">
              <TrendingUp className="w-3.5 h-3.5 text-[#15803D] dark:text-[#6EE7B7] shrink-0" />
              <span>수입</span>
            </span>
            <strong className="text-[13.5px] sm:text-[15px] font-extrabold font-mono tabular-nums text-[#15803D] dark:text-[#6EE7B7] truncate">
              +₩{formatCurrency(totals.totalIncome)}
            </strong>
          </div>

          <span className="hidden lg:inline-block w-px h-4 bg-line shrink-0" aria-hidden="true" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5 min-w-0">
            <span className="text-[11.5px] font-semibold text-ink-muted flex items-center gap-1 shrink-0">
              <TrendingDown className="w-3.5 h-3.5 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
              <span>지출</span>
            </span>
            <strong className="text-[13.5px] sm:text-[15px] font-extrabold font-mono tabular-nums text-[#B91C1C] dark:text-[#FCA5A5] truncate">
              -₩{formatCurrency(totals.totalExpense)}
            </strong>
          </div>

          <span className="hidden lg:inline-block w-px h-4 bg-line shrink-0" aria-hidden="true" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5 min-w-0">
            <span className="text-[11.5px] font-semibold text-ink-muted flex items-center gap-1 shrink-0">
              <Wallet className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>잔액</span>
            </span>
            <strong
              className={`text-[13.5px] sm:text-[15px] font-extrabold font-mono tabular-nums truncate ${
                totals.netBalance < 0 ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : 'text-ink'
              }`}
            >
              ₩{formatCurrency(totals.netBalance)}
            </strong>
            <span className={`hidden xl:inline text-[11.5px] shrink-0 ${healthStatus.textClass}`}>
              · {healthStatus.label}
            </span>
          </div>
        </div>

        {/* Inline Execution Rate Meter + Chart Toggle */}
        <div className="flex items-center gap-2.5 lg:gap-3 shrink-0 pt-2 border-t border-line/60 lg:pt-0 lg:border-t-0">
          <div className="flex-1 lg:flex-none flex items-center gap-2 min-w-0">
            <span className="text-[12px] text-ink-muted whitespace-nowrap shrink-0">
              집행률{' '}
              <strong className="text-ink font-bold font-mono tabular-nums">
                {expenseRate}%
              </strong>
            </span>
            <div className="flex-1 lg:w-32 h-2 bg-line dark:bg-elevated rounded-full overflow-hidden border border-line-strong/60">
              <div
                style={{ width: `${clampedExpenseRate}%` }}
                className={`h-full transition-all duration-300 ${
                  totals.netBalance < 0
                    ? 'bg-[#B91C1C] dark:bg-[#FCA5A5]'
                    : rawExpenseRate > 85
                    ? 'bg-status-amber'
                    : 'bg-accent'
                }`}
                title={`지출 집행률: ${expenseRate}%`}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCharts((prev) => !prev)}
            className={`w-8 h-8 rounded-[4px] border transition cursor-pointer flex items-center justify-center shrink-0 ${
              showCharts
                ? 'bg-accent text-accent-ink border-accent'
                : 'bg-[#F8FAFC] text-ink border-line-strong hover:bg-[#F1F5F9] hover:border-accent dark:bg-elevated dark:text-ink dark:border-line-strong dark:hover:bg-surface-hover-strong dark:hover:border-accent'
            }`}
            title={showCharts ? '통계 차트 접기' : '통계 차트 보기'}
            aria-label={showCharts ? '통계 차트 접기' : '통계 차트 보기'}
          >
            {showCharts ? <ChevronUp className="w-4 h-4" /> : <BarChart3 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 2. Collapsible Analytics Section */}
      {showCharts && (
        <div className="p-4 bg-elevated border-t border-line grid grid-cols-1 lg:grid-cols-2 gap-4 text-[14px]">
          {/* Category Breakdown Chart */}
          <div className="bg-surface border border-line border-t-2 border-t-accent rounded-[6px] p-6 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between pb-3 border-b border-line mb-4">
              <span className="font-extrabold text-[15px] text-ink flex items-center gap-1.5">
                <PieChartIcon className="w-4 h-4 text-accent" />
                지출 항목별(카테고리) 비중
              </span>
              <button
                type="button"
                onClick={() => setPieMode((prev) => (prev === 'category' ? 'ratio' : 'category'))}
                className="p-1.5 rounded-[4px] text-ink bg-elevated hover:bg-surface-hover-strong border border-line-strong hover:border-accent transition cursor-pointer flex items-center justify-center"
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
                    stroke={chartColors.pieStroke}
                  >
                    {(pieMode === 'category' ? categoryPieData : ratioPieData).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      borderWidth: '1px',
                      borderRadius: '6px',
                      color: chartColors.tooltipInk,
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                    itemStyle={{ color: chartColors.tooltipInk }}
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '금액']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[13px] mt-3 pt-3 border-t border-line">
              {(pieMode === 'category' ? categoryPieData : ratioPieData).slice(0, 5).map((entry) => (
                <span key={entry.name} className="flex items-center gap-1.5 text-ink-secondary font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Timeline Trend Chart */}
          <div className="bg-surface border border-line border-t-2 border-t-accent rounded-[6px] p-6 shadow-xs dark:shadow-none">
            <div className="pb-3 border-b border-line mb-4 flex items-center justify-between">
              <span className="font-extrabold text-[15px] text-ink flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-accent" />
                기간별 입출금 및 잔액 추이
              </span>
              <span className="text-[13px] font-semibold text-ink-muted">일자별 흐름</span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={timelineChartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.gridStroke} />
                  <XAxis dataKey="shortDate" tick={{ fontSize: 12, fill: chartColors.axisTick }} stroke={chartColors.axisStroke} />
                  <YAxis
                    tick={{ fontSize: 12, fill: chartColors.axisTick }}
                    stroke={chartColors.axisStroke}
                    tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : `${v}`)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      borderWidth: '1px',
                      borderRadius: '6px',
                      color: chartColors.tooltipInk,
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                    itemStyle={{ color: chartColors.tooltipInk }}
                    labelStyle={{ color: chartColors.tooltipLabel, marginBottom: '4px' }}
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '']}
                  />
                  <Bar dataKey="income" name="수입" fill={chartColors.incomeFill} radius={[2, 2, 0, 0]} />
                  <Bar dataKey="expense" name="지출" fill={chartColors.expenseFill} radius={[2, 2, 0, 0]} />
                  <Line type="monotone" dataKey="balance" name="잔액" stroke={chartColors.balanceStroke} strokeWidth={2.5} dot={{ r: 3, fill: chartColors.balanceStroke }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
