import { useState, KeyboardEvent } from 'react';
import { Plus, Calendar, Tag, ArrowUpRight, ArrowDownLeft, FileText } from 'lucide-react';
import { BudgetItem } from '../../types';

interface BudgetQuickAddProps {
  onAddBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
}

export function BudgetQuickAdd({ onAddBudgetItem }: BudgetQuickAddProps) {
  const [quickDate, setQuickDate] = useState(new Date().toISOString().slice(0, 10));
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  const [quickDesc, setQuickDesc] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickCategory, setQuickCategory] = useState('사역비');
  const [quickRemarks, setQuickRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = transactionType === 'income'
    ? ['참가회비', '선교후원금', '교회지원금', '기타수입']
    : ['항공/교통', '숙소/선교관', '식비/다과', '사역물품', '사역비/헌금', '의료/비상', '기타지출'];

  const handleQuickAdd = async () => {
    if (!quickDesc.trim()) {
      alert('내역을 입력해 주세요.');
      return;
    }
    const amountNum = Number(quickAmount.replace(/[^0-9]/g, '')) || 0;

    if (amountNum <= 0) {
      alert('금액을 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onAddBudgetItem({
        date: quickDate,
        description: quickDesc.trim(),
        income: transactionType === 'income' ? amountNum : 0,
        expense: transactionType === 'expense' ? amountNum : 0,
        remarks: quickRemarks.trim(),
        category: quickCategory || (transactionType === 'income' ? '수입' : '지출'),
      });

      // Clear input fields
      setQuickDesc('');
      setQuickAmount('');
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
    <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs">
      {/* Header bar: Compact and noise-free */}
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold text-slate-800 flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5 text-teal-600" />
          <span>간편 전표 입력</span>
        </span>

        {/* Type Toggle Buttons: Icon-Only per rule */}
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => {
              setTransactionType('expense');
              setQuickCategory('사역비');
            }}
            className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center ${
              transactionType === 'expense'
                ? 'bg-rose-50 text-rose-700 font-bold border border-rose-200'
                : 'text-slate-400 hover:text-slate-700'
            }`}
            title="지출 전표 작성"
            aria-label="지출 전표 작성"
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setTransactionType('income');
              setQuickCategory('선교후원금');
            }}
            className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center ${
              transactionType === 'income'
                ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-200'
                : 'text-slate-400 hover:text-slate-700'
            }`}
            title="수입 전표 작성"
            aria-label="수입 전표 작성"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Form Fields: Desktop 1-Row, Mobile Touch-Optimized 2-Row Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-12 gap-2">
        {/* Date */}
        <div className="col-span-1 sm:col-span-2">
          <input
            id="quick-date-input"
            type="date"
            value={quickDate}
            onChange={(e) => setQuickDate(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-teal-500"
            title="거래 날짜"
            aria-label="거래 날짜"
          />
        </div>

        {/* Category */}
        <div className="col-span-1 sm:col-span-2">
          <select
            value={quickCategory}
            onChange={(e) => setQuickCategory(e.target.value)}
            className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-teal-500"
            title="카테고리"
            aria-label="카테고리"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="col-span-2 sm:col-span-3">
          <input
            id="quick-desc-input"
            type="text"
            value={quickDesc}
            onChange={(e) => setQuickDesc(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={transactionType === 'income' ? "수입 내역 (예: 2청년부 선교후원)" : "지출 내역 (예: VBS 다과비 지출)"}
            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-teal-500"
            title="거래 내역"
            aria-label="거래 내역"
          />
        </div>

        {/* Amount */}
        <div className="col-span-1 sm:col-span-2">
          <input
            id="quick-amount-input"
            type="text"
            value={quickAmount ? Number(quickAmount.replace(/[^0-9]/g, '')).toLocaleString('ko-KR') : ''}
            onChange={(e) => setQuickAmount(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={handleKeyDown}
            placeholder={transactionType === 'income' ? "수입액 (원)" : "지출액 (원)"}
            className={`w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono text-right text-xs focus:ring-1 focus:ring-teal-500 ${
              transactionType === 'income' ? 'text-emerald-700' : 'text-rose-700'
            }`}
            title="금액 (원)"
            aria-label="금액 (원)"
          />
        </div>

        {/* Remarks */}
        <div className="col-span-1 sm:col-span-2">
          <input
            id="quick-remarks-input"
            type="text"
            value={quickRemarks}
            onChange={(e) => setQuickRemarks(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="비고/영수증"
            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-teal-500"
            title="비고"
            aria-label="비고"
          />
        </div>

        {/* Submit: Icon-Only Button per AGENTS.md rule */}
        <div className="col-span-2 sm:col-span-1">
          <button
            id="quick-add-btn"
            type="button"
            onClick={handleQuickAdd}
            disabled={isSubmitting}
            className="w-full h-full py-1.5 px-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs flex items-center justify-center transition shadow-2xs cursor-pointer disabled:opacity-50"
            title="전표 등록"
            aria-label="전표 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
