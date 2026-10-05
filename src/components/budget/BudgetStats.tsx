import { useState, useMemo } from 'react';
import { BudgetItem } from '../../types';
import { formatCurrency } from '../../utils/format';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Sparkles,
  BarChart3,
  PieChart as PieChartIcon,
  ChevronUp,
  ChevronDown,
  Target,
  ShieldCheck,
  AlertTriangle,
  Flame,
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
  const [showCharts, setShowCharts] = useState(true);
  const [pieMode, setPieMode] = useState<'ratio' | 'category'>('ratio');
  const [budgetBaseType, setBudgetBaseType] = useState<'income' | 'allocated'>('income');

  const effectiveTotalBudget =
    budgetBaseType === 'income'
      ? Math.max(totals.totalIncome, 1)
      : Math.max(allocatedTargetBudget, 1);

  const rawExpenseRatio = (totals.totalExpense / effectiveTotalBudget) * 100;
  const rawBalanceRatio = (Math.max(0, totals.netBalance) / effectiveTotalBudget) * 100;
  const expenseRatio = rawExpenseRatio.toFixed(1);
  const balanceRatio = rawBalanceRatio.toFixed(1);
  const clampedExpenseRatio = Math.min(100, Math.max(0, rawExpenseRatio));
  const clampedBalanceRatio = Math.min(100 - clampedExpenseRatio, Math.max(0, rawBalanceRatio));

  const healthStatus = useMemo(() => {
    const net = totals.netBalance;
    const expRate = Number(expenseRatio);

    if (net < 0) {
      return {
        label: '예산 초과 경고 (Deficit)',
        badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
        icon: Flame,
        textClass: 'text-rose-600',
        advice: '지출이 확보된 수입을 초과했습니다. 즉각적인 추가 예산 배정이나 긴축 재정이 필요합니다.',
      };
    }
    if (expRate > 85) {
      return {
        label: '예산 소진 임박 (Caution)',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
        icon: AlertTriangle,
        textClass: 'text-amber-600',
        advice: '예산의 85% 이상이 집행되었습니다. 잔여 일정의 필수 지출 항목을 점검하세요.',
      };
    }
    return {
      label: '재정 건전성 우수 (Healthy)',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      icon: ShieldCheck,
      textClass: 'text-emerald-600',
      advice: '예산 집행률과 잔액 보유고가 안정적인 재정 가이드라인을 충족하고 있습니다.',
    };
  }, [totals.netBalance, expenseRatio]);

  const timelineChartData = useMemo(() => {
    const dateMap = new Map<string, { date: string; income: number; expense: number; count: number }>();
    const sortedChronological = [...budget].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.createdAt || a.id).localeCompare(b.createdAt || b.id);
    });

    sortedChronological.forEach((item) => {
      const d = item.date;
      const current = dateMap.get(d) || { date: d, income: 0, expense: 0, count: 0 };
      current.income += Number(item.income) || 0;
      current.expense += Number(item.expense) || 0;
      current.count += 1;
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

  const ratioPieData = useMemo(() => {
    const data = [
      { name: '수입 (Income)', value: totals.totalIncome, color: '#10b981' },
      { name: '지출 (Expense)', value: totals.totalExpense, color: '#f43f5e' },
    ];
    return data.filter((d) => d.value > 0);
  }, [totals]);

  const categoryPieData = useMemo(() => {
    const catMap = new Map<string, number>();
    budget.forEach((item) => {
      const exp = Number(item.expense) || 0;
      if (exp > 0) {
        const cat = item.category || '기타';
        catMap.set(cat, (catMap.get(cat) || 0) + exp);
      }
    });
    const palette = ['#ef4444', '#f97316', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];
    return Array.from(catMap.entries()).map(([name, value], i) => ({
      name,
      value,
      color: palette[i % palette.length],
    }));
  }, [budget]);

  const executionRate = totals.totalIncome > 0 ? ((totals.totalExpense / totals.totalIncome) * 100).toFixed(1) : '0';

  const formatYAxis = (tick: number) => {
    if (Math.abs(tick) >= 1000000) return `${(tick / 1000000).toFixed(1)}M`;
    if (Math.abs(tick) >= 1000) return `${(tick / 1000).toFixed(0)}k`;
    return `${tick}`;
  };

  return (
    <div>
      {/* Executive Budget Dashboard Card */}
      <div id="budget-ratio-dashboard-card" className="bg-white border-b border-slate-300 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0 shadow-2xs">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  총 예산 대비 현재 잔액 대시보드
                </h3>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${healthStatus.badgeClass}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                  <span>{healthStatus.label}</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                총 예산 대비 지출 집행액 및 실시간 가용 잔액 비율 모니터링
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <span className="text-[11px] text-slate-500 px-1 font-medium">기준 예산:</span>
            <button
              type="button"
              onClick={() => setBudgetBaseType('income')}
              className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                budgetBaseType === 'income'
                  ? 'bg-white text-emerald-700 font-bold shadow-2xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="등록된 총 수입(확보액)을 기준으로 계산합니다"
            >
              총 수입 확보액 (₩{formatCurrency(totals.totalIncome)})
            </button>
            <button
              type="button"
              onClick={() => setBudgetBaseType('allocated')}
              className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                budgetBaseType === 'allocated'
                  ? 'bg-white text-indigo-700 font-bold shadow-2xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="사업 계획 책정 총 예산을 기준으로 계산합니다"
            >
              사업 책정 예산 (₩{formatCurrency(allocatedTargetBudget)})
            </button>
          </div>
        </div>

        {/* 3 Metric Summary Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-medium text-slate-500">기준 총 예산 (Total Budget)</span>
            <div className="mt-2">
              <p className="text-lg sm:text-xl font-bold font-mono text-slate-900">
                ₩{formatCurrency(effectiveTotalBudget)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {budgetBaseType === 'income' ? '수납 및 확보 완료 재원' : '승인된 연간 사업 예산'}
              </p>
            </div>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-xl p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-emerald-800">현재 가용 잔액</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                {balanceRatio}%
              </span>
            </div>
            <div className="mt-2">
              <p className={`text-lg sm:text-xl font-bold font-mono ${totals.netBalance >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                ₩{formatCurrency(totals.netBalance)}
              </p>
              <p className="text-[11px] text-emerald-700/80 mt-0.5">
                집행 가능한 실시간 잔여고
              </p>
            </div>
          </div>

          <div className="bg-rose-50/40 border border-rose-200/80 rounded-xl p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-rose-800">누적 집행 지출</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-200">
                {expenseRatio}%
              </span>
            </div>
            <div className="mt-2">
              <p className="text-lg sm:text-xl font-bold font-mono text-rose-700">
                ₩{formatCurrency(totals.totalExpense)}
              </p>
              <p className="text-[11px] text-rose-700/80 mt-0.5">
                기결제 및 집행 완료
              </p>
            </div>
          </div>
        </div>

        {/* Multi-Segment Visual Progress Bar */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              <span>예산 집행 & 잔여 진행률 시각화 바</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-rose-700 font-medium">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span>
                <span>지출 집행: <strong className="font-mono">{expenseRatio}%</strong> (₩{formatCurrency(totals.totalExpense)})</span>
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
                <span>현재 잔액: <strong className="font-mono">{balanceRatio}%</strong> (₩{formatCurrency(totals.netBalance)})</span>
              </span>
            </div>
          </div>

          <div className="relative h-6 w-full bg-slate-100 rounded-lg overflow-hidden border border-slate-300 p-0.5 shadow-inner flex">
            <div
              style={{ width: `${Math.min(100, clampedExpenseRatio)}%` }}
              className="h-full bg-rose-500 rounded-l-md flex items-center justify-center text-[11px] font-bold text-white transition-all duration-300 overflow-hidden px-1 whitespace-nowrap shadow-xs"
              title={`지출 집행: ₩${formatCurrency(totals.totalExpense)} (${expenseRatio}%)`}
            >
              {clampedExpenseRatio >= 14 && <span>지출 {expenseRatio}%</span>}
            </div>

            {totals.netBalance > 0 && (
              <div
                style={{ width: `${Math.min(100 - clampedExpenseRatio, clampedBalanceRatio)}%` }}
                className="h-full bg-emerald-500 flex items-center justify-center text-[11px] font-bold text-white transition-all duration-300 overflow-hidden px-1 whitespace-nowrap shadow-xs"
                title={`현재 잔액: ₩${formatCurrency(totals.netBalance)} (${balanceRatio}%)`}
              >
                {clampedBalanceRatio >= 14 && <span>잔액 {balanceRatio}%</span>}
              </div>
            )}

            {totals.netBalance < 0 && (
              <div
                className="h-full flex-1 bg-rose-700 flex items-center justify-center text-[10px] font-extrabold text-white px-1 uppercase tracking-wider"
                title="예산 초과 지출 발생"
              >
                예산 초과
              </div>
            )}
          </div>
        </div>

        {/* Diagnostic Insight */}
        <div className="mt-3.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <healthStatus.icon className={`w-4 h-4 shrink-0 ${healthStatus.textClass}`} />
            <span>{healthStatus.advice}</span>
          </div>
          <span className="hidden md:inline-block text-[11px] text-slate-400 font-mono shrink-0">
            전표 {budget.length}건 등록됨
          </span>
        </div>
      </div>

      {/* 4 Financial Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-200 border-b border-slate-300 bg-white">
        <div className="p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500">총 수입 (Income)</p>
            <p className="text-base font-bold text-emerald-600 mt-0.5">
              ₩{formatCurrency(totals.totalIncome)}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500">총 지출 (Expense)</p>
            <p className="text-base font-bold text-rose-600 mt-0.5">
              ₩{formatCurrency(totals.totalExpense)}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3.5 flex items-center justify-between bg-slate-50/50">
          <div>
            <p className="text-[11px] font-medium text-slate-500">현재 잔액 (Net Balance)</p>
            <p className={`text-base font-bold mt-0.5 ${totals.netBalance >= 0 ? 'text-indigo-900' : 'text-rose-600'}`}>
              ₩{formatCurrency(totals.netBalance)}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Wallet className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500">등록 전표 건수</p>
            <p className="text-base font-bold text-slate-800 mt-0.5">
              {budget.length}건
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Visual Analytics Section (Recharts) */}
      <div className="border-b border-slate-300 bg-slate-50/50">
        <div className="px-4 py-2.5 flex items-center justify-between border-b border-slate-200 bg-slate-100/60">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              <span>예산 흐름 및 수입·지출 시각화 차트</span>
            </div>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
              Recharts 연동
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              (집행률: <strong className={Number(executionRate) > 90 ? 'text-rose-600' : 'text-emerald-700'}>{executionRate}%</strong>)
            </span>
          </div>

          <button
            onClick={() => setShowCharts((prev) => !prev)}
            className="p-1.5 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 transition shadow-2xs cursor-pointer"
            title={showCharts ? '차트 접기' : '차트 펼치기'}
            aria-label={showCharts ? '차트 접기' : '차트 펼치기'}
          >
            {showCharts ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>
        </div>

        {showCharts && (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Pie Chart Card */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <PieChartIcon className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold text-slate-800">
                      {pieMode === 'ratio' ? '수입 대비 지출 비중' : '지출 항목별(카테고리) 비중'}
                    </h4>
                  </div>

                  <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPieMode('ratio')}
                      className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                        pieMode === 'ratio'
                          ? 'bg-white text-emerald-700 font-bold shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      수입 vs 지출
                    </button>
                    <button
                      type="button"
                      onClick={() => setPieMode('category')}
                      className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                        pieMode === 'category'
                          ? 'bg-white text-emerald-700 font-bold shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      지출 카테고리
                    </button>
                  </div>
                </div>

                <div className="relative h-56 w-full mt-2">
                  {pieMode === 'ratio' ? (
                    ratioPieData.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        수입 및 지출 데이터가 없습니다.
                      </div>
                    ) : (
                      <>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={ratioPieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={52}
                              outerRadius={78}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {ratioPieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const d = payload[0];
                                  const total = totals.totalIncome + totals.totalExpense;
                                  const pct = total > 0 ? ((Number(d.value) / total) * 100).toFixed(1) : 0;
                                  return (
                                    <div className="bg-slate-900/95 text-white text-xs p-2.5 rounded-lg shadow-xl border border-slate-700">
                                      <p className="font-semibold text-slate-200">{d.name}</p>
                                      <p className="font-mono font-bold mt-0.5 text-white">
                                        ₩{formatCurrency(Number(d.value))}
                                      </p>
                                      <p className="text-[11px] text-slate-400 mt-0.5">비율: {pct}%</p>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-[10px] text-slate-400 font-medium">집행률</span>
                          <span className={`text-base font-extrabold ${Number(executionRate) > 90 ? 'text-rose-600' : 'text-slate-800'}`}>
                            {executionRate}%
                          </span>
                        </div>
                      </>
                    )
                  ) : categoryPieData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      지출 카테고리 데이터가 없습니다.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryPieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={75}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {categoryPieData.map((entry, index) => (
                            <Cell key={`cat-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0];
                              const total = totals.totalExpense;
                              const pct = total > 0 ? ((Number(d.value) / total) * 100).toFixed(1) : 0;
                              return (
                                <div className="bg-slate-900/95 text-white text-xs p-2.5 rounded-lg shadow-xl border border-slate-700">
                                  <p className="font-semibold" style={{ color: d.payload?.color }}>
                                    {d.name}
                                  </p>
                                  <p className="font-mono font-bold mt-0.5 text-white">
                                    ₩{formatCurrency(Number(d.value))}
                                  </p>
                                  <p className="text-[11px] text-slate-400 mt-0.5">총 지출 대비: {pct}%</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                {pieMode === 'ratio' ? (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center justify-between p-1.5 rounded bg-emerald-50 border border-emerald-100">
                      <span className="flex items-center gap-1.5 text-emerald-800 font-medium">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        <span>총 수입</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-700">₩{formatCurrency(totals.totalIncome)}</span>
                    </div>
                    <div className="flex items-center justify-between p-1.5 rounded bg-rose-50 border border-rose-100">
                      <span className="flex items-center gap-1.5 text-rose-800 font-medium">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                        <span>총 지출</span>
                      </span>
                      <span className="font-mono font-bold text-rose-700">₩{formatCurrency(totals.totalExpense)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
                    {categoryPieData.map((cat, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-100 border border-slate-200 text-slate-700"
                      >
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }}></span>
                        <span className="truncate max-w-20">{cat.name}</span>
                        <span className="font-mono font-semibold text-slate-900">₩{formatCurrency(cat.value)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Composed Bar + Line Timeline Chart */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-xs font-bold text-slate-800">
                      기간별 수입·지출 발생액 및 잔액 추이 (Timeline)
                    </h4>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-600">
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
                      <span>수입</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span>
                      <span>지출</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-indigo-600 inline-block"></span>
                      <span className="text-indigo-900 font-medium">누적 잔액</span>
                    </span>
                  </div>
                </div>

                <div className="h-56 w-full mt-2">
                  {timelineChartData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      차트에 표시할 날짜별 거래 데이터가 없습니다.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={timelineChartData}
                        margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                          dataKey="shortDate"
                          tickLine={false}
                          axisLine={{ stroke: '#cbd5e1' }}
                          tick={{ fontSize: 11, fill: '#64748b' }}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={{ stroke: '#cbd5e1' }}
                          tickFormatter={formatYAxis}
                          tick={{ fontSize: 10, fill: '#64748b' }}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="bg-slate-900/95 text-white text-xs p-3 rounded-lg shadow-xl border border-slate-700 min-w-44 z-50">
                                  <p className="font-semibold text-slate-300 pb-1 mb-1.5 border-b border-slate-700 flex items-center justify-between">
                                    <span>{d.date}</span>
                                    <span className="text-[10px] text-slate-400">{d.count}건 거래</span>
                                  </p>
                                  <div className="space-y-1">
                                    <p className="flex justify-between items-center text-emerald-400">
                                      <span>수입:</span>
                                      <span className="font-mono font-bold">₩{formatCurrency(d.income)}</span>
                                    </p>
                                    <p className="flex justify-between items-center text-rose-400">
                                      <span>지출:</span>
                                      <span className="font-mono font-bold">₩{formatCurrency(d.expense)}</span>
                                    </p>
                                    <p className="flex justify-between items-center text-indigo-300 pt-1.5 mt-1 border-t border-slate-800">
                                      <span>해당일 잔액:</span>
                                      <span className="font-mono font-bold">₩{formatCurrency(d.balance)}</span>
                                    </p>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar
                          dataKey="income"
                          name="수입"
                          fill="#10b981"
                          radius={[3, 3, 0, 0]}
                          maxBarSize={28}
                        />
                        <Bar
                          dataKey="expense"
                          name="지출"
                          fill="#ef4444"
                          radius={[3, 3, 0, 0]}
                          maxBarSize={28}
                        />
                        <Line
                          type="monotone"
                          dataKey="balance"
                          name="누적 잔액"
                          stroke="#6366f1"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#6366f1', strokeWidth: 1, stroke: '#fff' }}
                          activeDot={{ r: 5 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                <span>총 {timelineChartData.length}개 일자 흐름 기록</span>
                <span className="font-medium text-slate-700">
                  최종 결산 잔액: <strong className={totals.netBalance >= 0 ? 'text-indigo-600' : 'text-rose-600'}>₩{formatCurrency(totals.netBalance)}</strong>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
