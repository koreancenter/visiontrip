import { useState, KeyboardEvent } from 'react';
import { Plus } from 'lucide-react';
import { BudgetItem } from '../../types';

interface BudgetQuickAddProps {
  onAddBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
}

export function BudgetQuickAdd({ onAddBudgetItem }: BudgetQuickAddProps) {
  const [quickDate, setQuickDate] = useState(new Date().toISOString().slice(0, 10));
  const [quickDesc, setQuickDesc] = useState('');
  const [quickIncome, setQuickIncome] = useState('');
  const [quickExpense, setQuickExpense] = useState('');
  const [quickRemarks, setQuickRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleQuickAdd = async () => {
    if (!quickDesc.trim()) {
      alert('내역을 입력해 주세요.');
      return;
    }
    const incomeNum = Number(quickIncome.replace(/[^0-9]/g, '')) || 0;
    const expenseNum = Number(quickExpense.replace(/[^0-9]/g, '')) || 0;

    if (incomeNum === 0 && expenseNum === 0) {
      alert('수입 또는 지출 금액 중 최소 하나는 입력되어야 합니다.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onAddBudgetItem({
        date: quickDate,
        description: quickDesc.trim(),
        income: incomeNum,
        expense: expenseNum,
        remarks: quickRemarks.trim(),
        category: incomeNum > 0 ? '수입' : '지출',
      });

      // Clear input fields for next entry
      setQuickDesc('');
      setQuickIncome('');
      setQuickExpense('');
      setQuickRemarks('');
    } catch (err) {
      console.error('Failed to add budget item:', err);
      alert('예산 항목 등록 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleQuickAdd();
    }
  };

  return (
    <div className="p-3 bg-emerald-50/40 border-b border-emerald-200">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" />
          <span>새 예산 전표 빠른 입력 (행 추가)</span>
        </span>
        <span className="text-[10px] text-emerald-700/80">
          * 입력 후 [+] 버튼을 누르거나 엔터(Enter) 키를 누르면 바로 반영됩니다.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
        {/* 날짜 */}
        <div className="sm:col-span-2">
          <input
            id="quick-date-input"
            type="date"
            value={quickDate}
            onChange={(e) => setQuickDate(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-emerald-500"
            title="거래 날짜"
            aria-label="거래 날짜"
          />
        </div>

        {/* 내역 */}
        <div className="sm:col-span-3">
          <input
            id="quick-desc-input"
            type="text"
            value={quickDesc}
            onChange={(e) => setQuickDesc(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="내역 (예: 선교후원금 입금, 사역물품 구입)"
            className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-emerald-500"
            title="거래 내역"
            aria-label="거래 내역"
          />
        </div>

        {/* 수입 */}
        <div className="sm:col-span-2">
          <input
            id="quick-income-input"
            type="text"
            value={quickIncome ? Number(quickIncome.replace(/[^0-9]/g, '')).toLocaleString('ko-KR') : ''}
            onChange={(e) => setQuickIncome(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={handleKeyDown}
            placeholder="수입 (원)"
            className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded text-emerald-700 font-mono text-right text-xs focus:ring-1 focus:ring-emerald-500"
            title="수입 금액"
            aria-label="수입 금액"
          />
        </div>

        {/* 지출 */}
        <div className="sm:col-span-2">
          <input
            id="quick-expense-input"
            type="text"
            value={quickExpense ? Number(quickExpense.replace(/[^0-9]/g, '')).toLocaleString('ko-KR') : ''}
            onChange={(e) => setQuickExpense(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={handleKeyDown}
            placeholder="지출 (원)"
            className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded text-rose-700 font-mono text-right text-xs focus:ring-1 focus:ring-emerald-500"
            title="지출 금액"
            aria-label="지출 금액"
          />
        </div>

        {/* 비고 */}
        <div className="sm:col-span-2">
          <input
            id="quick-remarks-input"
            type="text"
            value={quickRemarks}
            onChange={(e) => setQuickRemarks(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="비고 (선택)"
            className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-emerald-500"
            title="비고"
            aria-label="비고"
          />
        </div>

        {/* 추가 버튼 (Icon-Only Button per AGENTS.md rule) */}
        <div className="sm:col-span-1">
          <button
            id="quick-add-btn"
            type="button"
            onClick={handleQuickAdd}
            disabled={isSubmitting}
            className="w-full h-full py-1.5 px-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center justify-center transition shadow-2xs cursor-pointer disabled:opacity-50"
            title="예산 행 추가"
            aria-label="예산 행 추가"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
