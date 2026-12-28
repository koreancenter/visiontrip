import { useState, useMemo, useRef, ChangeEvent, lazy, Suspense } from 'react';
import { BudgetItem } from '../types';
import {
  FileSpreadsheet,
  Download,
  Upload,
  Printer,
} from 'lucide-react';
import { formatCurrency } from '../utils/format';
import { ViewHeader } from './ViewHeader';
const BudgetStats = lazy(() =>
  import('./budget/BudgetStats').then((m) => ({ default: m.BudgetStats }))
);
import { BudgetQuickAdd } from './budget/BudgetQuickAdd';
import { BudgetTable } from './budget/BudgetTable';
import { BudgetImportModal } from './budget/BudgetImportModal';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

interface BudgetViewProps {
  budget: BudgetItem[];
  overallEventBudget?: number;
  onAddBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
  onUpdateBudgetItem: (id: string, updates: Partial<BudgetItem>) => Promise<void>;
  onDeleteBudgetItem: (id: string) => Promise<void>;
  onBatchImport: (items: Partial<BudgetItem>[], replaceAll: boolean) => Promise<void>;
  canEdit?: boolean;
}

export function BudgetView({
  budget,
  overallEventBudget,
  onAddBudgetItem,
  onUpdateBudgetItem,
  onDeleteBudgetItem,
  onBatchImport,
  canEdit = true,
}: BudgetViewProps) {
  const { isSecurityMode, mask } = useSecurityCamouflage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importInitialText, setImportInitialText] = useState('');
  const [selectedCell, setSelectedCell] = useState<{ rowIdx: number; colKey: string } | null>(null);

  // Compute Running Balances
  const sortedWithBalance = useMemo(() => {
    const sorted = [...budget].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.createdAt || a.id).localeCompare(b.createdAt || b.id);
    });

    let currentBalance = 0;
    return sorted.map((item) => {
      currentBalance = currentBalance + (Number(item.income) || 0) - (Number(item.expense) || 0);
      return {
        ...item,
        calculatedBalance: currentBalance,
      };
    });
  }, [budget]);

  // Overall Financial Totals
  const totals = useMemo(() => {
    const totalIncome = budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
    const totalExpense = budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
    const netBalance = totalIncome - totalExpense;
    return { totalIncome, totalExpense, netBalance };
  }, [budget]);

  // Export to Excel CSV with UTF-8 BOM
  const handleExportCSV = () => {
    const headers = ['번호', '일자', '항목', '내역', '수입', '지출', '잔액', '비고'];
    const rows = sortedWithBalance.map((item, idx) => [
      idx + 1,
      `"${item.date}"`,
      `"${mask(item.category || (Number(item.income) > 0 ? '수입' : '지출')).replace(/"/g, '""')}"`,
      `"${mask(item.description).replace(/"/g, '""')}"`,
      item.income || 0,
      item.expense || 0,
      item.calculatedBalance || 0,
      `"${mask(item.remarks || '').replace(/"/g, '""')}"`,
    ]);

    rows.push([
      '합계',
      '',
      '',
      '총계',
      totals.totalIncome,
      totals.totalExpense,
      totals.netBalance,
      '',
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${isSecurityMode ? '문화교류_운영재정_장부' : '비전트립_선교재정_장부'}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Handle local CSV file upload
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setImportInitialText(text);
        setIsImportModalOpen(true);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 pb-10">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="budget-view-header"
        icon={FileSpreadsheet}
        title={mask('선교 재정 관리')}
        badge={`총 ${budget.length}건`}
        stats={
          <div className="flex flex-wrap items-center gap-3 text-[14px] text-ink-secondary">
            <span>
              수입{' '}
              <strong className="text-[#15803D] dark:text-[#6EE7B7] font-extrabold font-mono tabular-nums">
                +₩{formatCurrency(totals.totalIncome)}
              </strong>
            </span>
            <span className="text-[#CBD5E1] dark:text-ink">|</span>
            <span>
              지출{' '}
              <strong className="text-[#B91C1C] dark:text-[#FCA5A5] font-extrabold font-mono tabular-nums">
                -₩{formatCurrency(totals.totalExpense)}
              </strong>
            </span>
            <span className="text-[#CBD5E1] dark:text-ink">|</span>
            <span>
              잔액{' '}
              <strong className="font-extrabold font-mono tabular-nums text-ink">
                ₩{formatCurrency(totals.netBalance)}
              </strong>
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            {!canEdit && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-elevated border border-line text-[12px] font-bold text-ink-secondary mr-1">
                열람 전용
              </span>
            )}
            <button
              id="budget-export-csv-btn"
              onClick={handleExportCSV}
              className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
              title="엑셀(CSV) 다운로드"
              aria-label="엑셀(CSV) 다운로드"
            >
              <Download className="w-4 h-4 stroke-[2.25]" />
            </button>

            {canEdit && (
              <button
                id="budget-import-modal-btn"
                onClick={() => {
                  setImportInitialText('');
                  setIsImportModalOpen(true);
                }}
                className="w-9 h-9 rounded-[4px] text-ink bg-elevated hover:bg-surface-hover-strong border border-line-strong transition cursor-pointer flex items-center justify-center"
                title="데이터 가져오기"
                aria-label="데이터 가져오기"
              >
                <Upload className="w-4 h-4" />
              </button>
            )}

            <button
              id="budget-print-btn"
              onClick={() => window.print()}
              className="w-9 h-9 rounded-[4px] text-ink bg-elevated hover:bg-surface-hover-strong border border-line-strong transition cursor-pointer flex items-center justify-center"
              title="장부 인쇄"
              aria-label="장부 인쇄"
            >
              <Printer className="w-4 h-4" />
            </button>

            {canEdit && (
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".csv,.txt"
                className="hidden"
              />
            )}
          </div>
        }
      />

      {/* Spreadsheet / Ledger Container */}
      <div className="bg-surface border border-line rounded-[6px] shadow-xs dark:shadow-none overflow-hidden">
        {/* 1. Visual KPI Stats & Mobile-Optimized Collapsible Analytics */}
        <Suspense
          fallback={
            <div className="h-[112px] px-4 sm:px-6 flex items-center justify-center text-[13px] text-ink-muted border-b border-line bg-elevated">
              재정 통계 불러오는 중...
            </div>
          }
        >
          <BudgetStats
            budget={budget}
            totals={totals}
            allocatedTargetBudget={overallEventBudget || 25000000}
          />
        </Suspense>

        {/* 3. Quick Input Row */}
        {canEdit && <BudgetQuickAdd onAddBudgetItem={onAddBudgetItem} />}

        {/* 4. Table View with Inline Editing & Accounting Summary */}
        <BudgetTable
          sortedWithBalance={sortedWithBalance}
          totals={totals}
          onUpdateBudgetItem={onUpdateBudgetItem}
          onDeleteBudgetItem={onDeleteBudgetItem}
          selectedCell={selectedCell}
          setSelectedCell={setSelectedCell}
          canEdit={canEdit}
          onFocusQuickAdd={
            canEdit
              ? () => {
                  const el = document.getElementById('quick-desc-input');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    el.focus();
                  }
                }
              : undefined
          }
          onOpenImport={
            canEdit
              ? () => {
                  setImportInitialText('');
                  setIsImportModalOpen(true);
                }
              : undefined
          }
        />
      </div>

      {/* 5. Batch Import Modal */}
      {canEdit && (
        <BudgetImportModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onBatchImport={onBatchImport}
          fileInputRef={fileInputRef}
          onFileUpload={handleFileUpload}
          initialText={importInitialText}
        />
      )}
    </div>
  );
}
