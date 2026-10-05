import { useState, useMemo, useRef, ChangeEvent } from 'react';
import { BudgetItem } from '../types';
import {
  FileSpreadsheet,
  Download,
  Upload,
  Printer,
} from 'lucide-react';
import { formatCurrency } from '../utils/format';
import { ViewHeader } from './ViewHeader';
import { BudgetStats } from './budget/BudgetStats';
import { BudgetQuickAdd } from './budget/BudgetQuickAdd';
import { BudgetTable } from './budget/BudgetTable';
import { BudgetImportModal } from './budget/BudgetImportModal';

interface BudgetViewProps {
  budget: BudgetItem[];
  overallEventBudget?: number;
  onAddBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
  onUpdateBudgetItem: (id: string, updates: Partial<BudgetItem>) => Promise<void>;
  onDeleteBudgetItem: (id: string) => Promise<void>;
  onBatchImport: (items: Partial<BudgetItem>[], replaceAll: boolean) => Promise<void>;
}

export function BudgetView({
  budget,
  overallEventBudget,
  onAddBudgetItem,
  onUpdateBudgetItem,
  onDeleteBudgetItem,
  onBatchImport,
}: BudgetViewProps) {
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
    const headers = ['번호', '날짜', '내역', '수입', '지출', '잔액', '비고'];
    const rows = sortedWithBalance.map((item, idx) => [
      idx + 1,
      `"${item.date}"`,
      `"${item.description.replace(/"/g, '""')}"`,
      item.income || 0,
      item.expense || 0,
      item.calculatedBalance || 0,
      `"${(item.remarks || '').replace(/"/g, '""')}"`,
    ]);

    rows.push([
      '합계',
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
    link.download = `비전트립_선교재정_장부_${new Date().toISOString().slice(0, 10)}.csv`;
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
    <div className="space-y-4 pb-12">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="budget-view-header"
        icon={FileSpreadsheet}
        title="선교 재정 관리"
        badge={`총 ${budget.length}건`}
        stats={
          <div className="flex items-center gap-2">
            <span>수입 <strong className="text-emerald-700">+₩{formatCurrency(totals.totalIncome)}</strong></span>
            <span className="text-slate-300">|</span>
            <span>지출 <strong className="text-rose-700">-₩{formatCurrency(totals.totalExpense)}</strong></span>
            <span className="text-slate-300">|</span>
            <span>잔액 <strong className="text-slate-900 font-semibold">₩{formatCurrency(totals.netBalance)}</strong></span>
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            <button
              id="budget-export-csv-btn"
              onClick={handleExportCSV}
              className="p-1.5 rounded-md text-slate-600 hover:text-indigo-600 hover:bg-slate-100 border border-slate-200 transition cursor-pointer flex items-center justify-center"
              title="엑셀(CSV) 다운로드"
              aria-label="엑셀(CSV) 다운로드"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              id="budget-import-modal-btn"
              onClick={() => {
                setImportInitialText('');
                setIsImportModalOpen(true);
              }}
              className="p-1.5 rounded-md text-slate-600 hover:text-indigo-600 hover:bg-slate-100 border border-slate-200 transition cursor-pointer flex items-center justify-center"
              title="데이터 가져오기"
              aria-label="데이터 가져오기"
            >
              <Upload className="w-4 h-4" />
            </button>

            <button
              id="budget-print-btn"
              onClick={() => window.print()}
              className="p-1.5 rounded-md text-slate-600 hover:text-indigo-600 hover:bg-slate-100 border border-slate-200 transition cursor-pointer flex items-center justify-center"
              title="장부 인쇄"
              aria-label="장부 인쇄"
            >
              <Printer className="w-4 h-4" />
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".csv,.txt"
              className="hidden"
            />
          </div>
        }
      />

      {/* Spreadsheet Container */}
      <div className="bg-white border border-slate-300 rounded-lg shadow-xs overflow-hidden">
        {/* Excel Formula & Cell Coordinate Bar */}
        <div className="bg-slate-50 border-b border-slate-300 px-4 py-2 flex items-center gap-3 text-xs text-slate-700">
          <div className="flex items-center gap-1 font-mono font-semibold px-2 py-1 bg-white border border-slate-300 rounded shadow-2xs min-w-16 text-center text-slate-800">
            {selectedCell ? `${selectedCell.colKey}${selectedCell.rowIdx + 1}` : 'A1'}
          </div>
          <div className="text-slate-400 font-serif italic select-none">fx</div>
          <div className="flex-1 font-mono px-2.5 py-1 bg-white border border-slate-300 rounded text-slate-600 truncate">
            =SUM(C2:C{sortedWithBalance.length + 1}) - SUM(D2:D{sortedWithBalance.length + 1}) = 잔액 ₩{formatCurrency(totals.netBalance)}
          </div>
        </div>

        {/* 2. Visual KPI Stats, Health Ratio & Charts */}
        <BudgetStats
          budget={budget}
          totals={totals}
          allocatedTargetBudget={overallEventBudget || 25000000}
        />

        {/* 3. Quick Input Row */}
        <BudgetQuickAdd onAddBudgetItem={onAddBudgetItem} />

        {/* 4. Table View with Inline Editing & Accounting Summary */}
        <BudgetTable
          sortedWithBalance={sortedWithBalance}
          totals={totals}
          onUpdateBudgetItem={onUpdateBudgetItem}
          onDeleteBudgetItem={onDeleteBudgetItem}
          selectedCell={selectedCell}
          setSelectedCell={setSelectedCell}
        />
      </div>

      {/* 5. Batch Import Modal */}
      <BudgetImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onBatchImport={onBatchImport}
        fileInputRef={fileInputRef}
        onFileUpload={handleFileUpload}
        initialText={importInitialText}
      />
    </div>
  );
}
