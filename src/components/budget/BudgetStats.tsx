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
        textClass: 'text-[#E53E3E] font-bold',
      };
    }
    if (rawExpenseRate > 85) {
      return {
        label: '소진 주의',
        textClass: 'text-[#DD6B20] font-bold',
      };
    }
    return {
      label: '정상 집행',
      textClass: 'text-[#38A169] font-bold',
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

  // Category expense breakdown in crisp high-contrast editorial palette
  const categoryPieData = useMemo(() => {
    const catMap = new Map<string, number>();
    budget.forEach((item) => {
      const exp = Number(item.expense) || 0;
      if (exp > 0) {
        const cat = item.category || '기타';
        catMap.set(cat, (catMap.get(cat) || 0) + exp);
      }
    });
    const palette = ['#111111', '#3182CE', '#38A169', '#DD6B20', '#E53E3E', '#5BC2E7'];
    return Array.from(catMap.entries()).map(([name, value], i) => ({
      name: mask(name),
      value,
      color: palette[i % palette.length],
    }));
  }, [budget, mask]);

  const ratioPieData = useMemo(() => [
    { name: '수입', value: totals.totalIncome, color: '#38A169' },
    { name: '지출', value: totals.totalExpense, color: '#E53E3E' },
  ], [totals]);

  return (
    <div className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
      {/* 1. Ultra-Clean 3-Metric KPI Grid (Crisp Editorial Light) */}
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Income Card */}
          <div className="bg-[#F8F9FA] border border-[#E2E8F0] border-t-2 border-t-[#38A169] rounded-md p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#555555] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#38A169] shrink-0" />
                <span>총 수입</span>
              </span>
              <span className="text-[13px] text-[#555555] font-medium hidden sm:inline">{mask('후원·회비')}</span>
            </div>
            <div className="mt-3">
              <p className="text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums text-[#38A169] truncate">
                +₩{formatCurrency(totals.totalIncome)}
              </p>
            </div>
          </div>

          {/* Expense Card */}
          <div className="bg-[#F8F9FA] border border-[#E2E8F0] border-t-2 border-t-[#E53E3E] rounded-md p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#555555] flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-[#E53E3E] shrink-0" />
                <span>총 지출</span>
              </span>
              <span className="text-[13px] font-mono tabular-nums font-bold text-[#555555]">
                {expenseRate}% 집행
              </span>
            </div>
            <div className="mt-3">
              <p className="text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums text-[#E53E3E] truncate">
                -₩{formatCurrency(totals.totalExpense)}
              </p>
            </div>
          </div>

          {/* Net Balance Card */}
          <div className="bg-[#F8F9FA] border border-[#E2E8F0] border-t-2 border-t-[#111111] rounded-md p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#555555] flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-[#111111] shrink-0" />
                <span>현재 잔액</span>
              </span>
              <span className={`text-[13px] ${healthStatus.textClass}`}>
                · {healthStatus.label}
              </span>
            </div>
            <div className="mt-3">
              <p
                className={`text-[20px] sm:text-[24px] font-extrabold font-mono tabular-nums truncate ${
                  totals.netBalance < 0 ? 'text-[#E53E3E]' : 'text-[#111111]'
                }`}
              >
                ₩{formatCurrency(totals.netBalance)}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Slim Progress Bar with Chart Toggle */}
        <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[14px] text-[#555555] mb-2">
              <span>
                예산 집행률{' '}
                <strong className="text-[#111111] font-extrabold font-mono tabular-nums">
                  {expenseRate}%
                </strong>
              </span>
              <span className="font-mono tabular-nums text-[13px] font-semibold text-[#555555]">
                가용 잔액 ₩{formatCurrency(totals.netBalance)}
              </span>
            </div>
            <div className="h-2.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden flex">
              <div
                style={{ width: `${clampedExpenseRate}%` }}
                className={`h-full transition-all duration-300 ${
                  totals.netBalance < 0
                    ? 'bg-[#E53E3E]'
                    : rawExpenseRate > 85
                    ? 'bg-[#DD6B20]'
                    : 'bg-[#111111]'
                }`}
                title={`지출 집행률: ${expenseRate}%`}
              />
            </div>
          </div>

          {/* Toggle Analytics Chart: Icon-Only Button per RULE[AGENTS_md] */}
          <button
            type="button"
            onClick={() => setShowCharts((prev) => !prev)}
            className={`w-9 h-9 rounded-md border transition cursor-pointer flex items-center justify-center shrink-0 ${
              showCharts
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#111111] border-[#CBD5E1] hover:bg-[#FFE600] hover:border-[#111111]'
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
        <div className="p-6 bg-[#F8F9FA] border-t border-[#E2E8F0] grid grid-cols-1 lg:grid-cols-2 gap-6 text-[14px]">
          {/* Category Breakdown Chart */}
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] border-t-2 border-t-[#111111] rounded-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-4">
              <span className="font-extrabold text-[15px] text-[#111111] flex items-center gap-1.5">
                <PieChartIcon className="w-4 h-4 text-[#111111]" />
                지출 항목별(카테고리) 비중
              </span>
              <button
                type="button"
                onClick={() => setPieMode((prev) => (prev === 'category' ? 'ratio' : 'category'))}
                className="p-1.5 rounded-md text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#CBD5E1] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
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
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#111111',
                      borderWidth: '1px',
                      color: '#111111',
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                    itemStyle={{ color: '#111111' }}
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '금액']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[13px] mt-3 pt-3 border-t border-[#E2E8F0]">
              {(pieMode === 'category' ? categoryPieData : ratioPieData).slice(0, 5).map((entry) => (
                <span key={entry.name} className="flex items-center gap-1.5 text-[#111111] font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Timeline Trend Chart */}
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] border-t-2 border-t-[#111111] rounded-md p-6">
            <div className="pb-3 border-b border-[#E2E8F0] mb-4 flex items-center justify-between">
              <span className="font-extrabold text-[15px] text-[#111111] flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[#111111]" />
                기간별 입출금 및 잔액 추이
              </span>
              <span className="text-[13px] font-semibold text-[#555555]">일자별 흐름</span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={timelineChartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="shortDate" tick={{ fontSize: 13, fill: '#555555' }} stroke="#CBD5E1" />
                  <YAxis
                    tick={{ fontSize: 13, fill: '#555555' }}
                    stroke="#CBD5E1"
                    tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : `${v}`)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#111111',
                      borderWidth: '1px',
                      color: '#111111',
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                    itemStyle={{ color: '#111111' }}
                    formatter={(val: any) => [`₩${formatCurrency(Number(val))}`, '']}
                  />
                  <Bar dataKey="income" name="수입" fill="#38A169" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="expense" name="지출" fill="#E53E3E" radius={[2, 2, 0, 0]} />
                  <Line type="monotone" dataKey="balance" name="잔액" stroke="#111111" strokeWidth={2.5} dot={{ r: 3, fill: '#111111' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
