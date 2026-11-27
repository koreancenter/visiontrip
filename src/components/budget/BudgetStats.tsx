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
  const { isDark } = useTheme();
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
        textClass: 'text-[#B45309] dark:text-[#FCD34D] font-bold',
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

  // Category expense breakdown (theme-aware contrast palette)
  const categoryPieData = useMemo(() => {
    const catMap = new Map<string, number>();
    budget.forEach((item) => {
      const exp = Number(item.expense) || 0;
      if (exp > 0) {
        const cat = item.category || '기타';
        catMap.set(cat, (catMap.get(cat) || 0) + exp);
      }
    });
    const palette = isDark
      ? ['#E2C38B', '#93C5FD', '#6EE7B7', '#FCD34D', '#FCA5A5', '#C4B5FD']
      : ['#1B4332', '#1E3A8A', '#B45309', '#15803D', '#B91C1C', '#6D28D9'];
    return Array.from(catMap.entries()).map(([name, value], i) => ({
      name: mask(name),
      value,
      color: palette[i % palette.length],
    }));
  }, [budget, mask, isDark]);

  const ratioPieData = useMemo(
    () => [
      { name: '수입', value: totals.totalIncome, color: isDark ? '#6EE7B7' : '#15803D' },
      { name: '지출', value: totals.totalExpense, color: isDark ? '#FCA5A5' : '#B91C1C' },
    ],
    [totals, isDark]
  );

  const chartColors = {
    pieStroke: isDark ? '#261C1A' : '#FFFFFF',
    tooltipBg: isDark ? '#211715' : '#FFFFFF',
    tooltipBorder: isDark ? 'rgba(226, 195, 139, 0.4)' : '#CBD5E1',
    tooltipInk: isDark ? '#F7F4ED' : '#0F172A',
    tooltipLabel: isDark ? '#E2C38B' : '#1B4332',
    gridStroke: isDark ? 'rgba(247, 244, 237, 0.1)' : '#E2E8F0',
    axisTick: isDark ? '#948E82' : '#475569',
    axisStroke: isDark ? 'rgba(247, 244, 237, 0.18)' : '#CBD5E1',
    incomeFill: isDark ? '#6EE7B7' : '#15803D',
    expenseFill: isDark ? '#FCA5A5' : '#B91C1C',
    balanceStroke: isDark ? '#E2C38B' : '#1B4332',
  };

  return (
    <div className="border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-white dark:bg-[#261C1A]">
      {/* 1. Ultra-Clean 3-Metric KPI Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Income Card */}
          <div className="bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#15803D] dark:border-t-[#6EE7B7] rounded-[6px] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#15803D] dark:text-[#6EE7B7] shrink-0" />
                <span>총 수입</span>
              </span>
              <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-medium hidden sm:inline">{mask('후원·회비')}</span>
            </div>
            <div className="mt-3">
              <p className="text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums text-[#15803D] dark:text-[#6EE7B7] truncate">
                +₩{formatCurrency(totals.totalIncome)}
              </p>
            </div>
          </div>

          {/* Expense Card */}
          <div className="bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#B91C1C] dark:border-t-[#FCA5A5] rounded-[6px] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
                <span>총 지출</span>
              </span>
              <span className="text-[13px] font-mono tabular-nums font-bold text-[#64748B] dark:text-[#948E82]">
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
          <div className="bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B] rounded-[6px] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />
                <span>현재 잔액</span>
              </span>
              <span className={`text-[13px] ${healthStatus.textClass}`}>
                · {healthStatus.label}
              </span>
            </div>
            <div className="mt-3">
              <p
                className={`text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums truncate ${
                  totals.netBalance < 0 ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
                }`}
              >
                ₩{formatCurrency(totals.netBalance)}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Slim Progress Bar with Chart Toggle */}
        <div className="mt-6 pt-4 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[14px] text-[#475569] dark:text-[#C7C1B5] mb-2">
              <span>
                예산 집행률{' '}
                <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold font-mono tabular-nums">
                  {expenseRate}%
                </strong>
              </span>
              <span className="font-mono tabular-nums text-[13px] font-semibold text-[#64748B] dark:text-[#948E82]">
                가용 잔액 ₩{formatCurrency(totals.netBalance)}
              </span>
            </div>
            <div className="h-2.5 w-full bg-[#E2E8F0] dark:bg-[#302422] rounded-full overflow-hidden flex border border-[#CBD5E1] dark:border-[#F7F4ED]/10">
              <div
                style={{ width: `${clampedExpenseRate}%` }}
                className={`h-full transition-all duration-300 ${
                  totals.netBalance < 0
                    ? 'bg-[#B91C1C] dark:bg-[#FCA5A5]'
                    : rawExpenseRate > 85
                    ? 'bg-[#B45309] dark:bg-[#FCD34D]'
                    : 'bg-[#1B4332] dark:bg-[#E2C38B]'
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
                ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
                : 'bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1] hover:bg-[#F1F5F9] hover:border-[#1B4332] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/20 dark:hover:bg-[#3B2D2A] dark:hover:border-[#E2C38B]/60'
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
        <div className="p-6 bg-[#F8FAFC] dark:bg-[#211715] border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 grid grid-cols-1 lg:grid-cols-2 gap-6 text-[14px]">
          {/* Category Breakdown Chart */}
          <div className="bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 rounded-[6px] p-6 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-4">
              <span className="font-extrabold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                <PieChartIcon className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                지출 항목별(카테고리) 비중
              </span>
              <button
                type="button"
                onClick={() => setPieMode((prev) => (prev === 'category' ? 'ratio' : 'category'))}
                className="p-1.5 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#1B4332] dark:hover:border-[#E2C38B]/60 transition cursor-pointer flex items-center justify-center"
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

            <div className="flex flex-wrap items-center justify-center gap-3 text-[13px] mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
              {(pieMode === 'category' ? categoryPieData : ratioPieData).slice(0, 5).map((entry) => (
                <span key={entry.name} className="flex items-center gap-1.5 text-[#334155] dark:text-[#C7C1B5] font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Timeline Trend Chart */}
          <div className="bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 rounded-[6px] p-6 shadow-xs dark:shadow-none">
            <div className="pb-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-4 flex items-center justify-between">
              <span className="font-extrabold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                기간별 입출금 및 잔액 추이
              </span>
              <span className="text-[13px] font-semibold text-[#64748B] dark:text-[#948E82]">일자별 흐름</span>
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
