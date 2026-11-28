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
      {/* 1. Ultra-Clean 3-Metric KPI Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Income Card */}
          <div className="bg-elevated border border-line border-t-2 border-t-[#15803D] dark:border-t-[#6EE7B7] rounded-[6px] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-ink-secondary flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#15803D] dark:text-[#6EE7B7] shrink-0" />
                <span>총 수입</span>
              </span>
              <span className="text-[13px] text-ink-muted font-medium hidden sm:inline">{mask('후원·회비')}</span>
            </div>
            <div className="mt-3">
              <p className="text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums text-[#15803D] dark:text-[#6EE7B7] truncate">
                +₩{formatCurrency(totals.totalIncome)}
              </p>
            </div>
          </div>

          {/* Expense Card */}
          <div className="bg-elevated border border-line border-t-2 border-t-[#B91C1C] dark:border-t-[#FCA5A5] rounded-[6px] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-ink-secondary flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
                <span>총 지출</span>
              </span>
              <span className="text-[13px] font-mono tabular-nums font-bold text-ink-muted">
                {expenseRate}% 집행
              </span>
            </div>
            <div className="mt-3">
              <p className="text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums text-[#B91C1C] dark:text-[#FCA5A5] truncate">
                -₩{formatCurrency(totals.totalExpense)}
              </p>
            </div>
          </div>

          {/* Net Balance Card */}
          <div className="bg-elevated border border-line border-t-2 border-t-accent rounded-[6px] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-ink-secondary flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-accent shrink-0" />
                <span>현재 잔액</span>
              </span>
              <span className={`text-[13px] ${healthStatus.textClass}`}>
                · {healthStatus.label}
              </span>
            </div>
            <div className="mt-3">
              <p
                className={`text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums truncate ${
                  totals.netBalance < 0 ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : 'text-ink'
                }`}
              >
                ₩{formatCurrency(totals.netBalance)}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Slim Progress Bar with Chart Toggle */}
        <div className="mt-6 pt-4 border-t border-line flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[14px] text-ink-secondary mb-2">
              <span>
                예산 집행률{' '}
                <strong className="text-ink font-extrabold font-mono tabular-nums">
                  {expenseRate}%
                </strong>
              </span>
              <span className="font-mono tabular-nums text-[13px] font-semibold text-ink-muted">
                가용 잔액 ₩{formatCurrency(totals.netBalance)}
              </span>
            </div>
            <div className="h-2.5 w-full bg-line dark:bg-elevated rounded-full overflow-hidden flex border border-line-strong">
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

          {/* Toggle Analytics Chart: Icon-Only Button per RULE[AGENTS_md] */}
          <button
            type="button"
            onClick={() => setShowCharts((prev) => !prev)}
            className={`w-9 h-9 rounded-[4px] border transition cursor-pointer flex items-center justify-center shrink-0 ${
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

      {/* 3. Collapsible Analytics Section */}
      {showCharts && (
        <div className="p-6 bg-elevated border-t border-line grid grid-cols-1 lg:grid-cols-2 gap-6 text-[14px]">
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
