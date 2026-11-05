import { useState, KeyboardEvent } from 'react';
import { Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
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
      return;
    }
    const amountNum = Number(quickAmount.replace(/[^0-9]/g, '')) || 0;

    if (amountNum <= 0) {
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
    <div className="p-3 bg-[#111215] border-b border-[#23262F] text-xs">
      {/* Header bar: Compact and noise-free */}
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-[#ECEEF2] flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5 text-[#ECEEF2]" />
          <span>간편 전표 입력</span>
        </span>

        {/* Type Toggle Buttons: Icon-Only per RULE[AGENTS_md] */}
        <div className="inline-flex rounded-lg border border-[#23262F] bg-[#16181D] p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => {
              setTransactionType('expense');
              setQuickCategory('사역비');
            }}
            className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center ${
              transactionType === 'expense'
                ? 'bg-[#2D3342] text-[#ECEEF2] font-semibold border border-[#444C5F]'
                : 'text-[#9BA1AE] hover:text-[#ECEEF2]'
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
                ? 'bg-[#2D3342] text-[#ECEEF2] font-semibold border border-[#444C5F]'
                : 'text-[#9BA1AE] hover:text-[#ECEEF2]'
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
            className="w-full px-2.5 py-1.5 bg-[#16181D] border border-[#23262F] rounded-lg text-[#ECEEF2] text-xs focus:outline-none focus:border-[#444C5F]"
            title="거래 날짜"
            aria-label="거래 날짜"
          />
        </div>

        {/* Category */}
        <div className="col-span-1 sm:col-span-2">
          <select
            value={quickCategory}
            onChange={(e) => setQuickCategory(e.target.value)}
            className="w-full px-2 py-1.5 bg-[#16181D] border border-[#23262F] rounded-lg text-[#ECEEF2] text-xs focus:outline-none focus:border-[#444C5F]"
            title="카테고리"
            aria-label="카테고리"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="bg-[#16181D] text-[#ECEEF2]">{c}</option>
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
            placeholder={transactionType === 'income' ? "수입 내역 (예: 선교후원)" : "지출 내역 (예: 다과비 지출)"}
            className="w-full px-2.5 py-1.5 bg-[#16181D] border border-[#23262F] rounded-lg text-[#ECEEF2] text-xs placeholder:text-[#616773] focus:outline-none focus:border-[#444C5F]"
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
            className="w-full px-2.5 py-1.5 bg-[#16181D] border border-[#23262F] rounded-lg font-mono text-right text-xs text-[#ECEEF2] placeholder:text-[#616773] focus:outline-none focus:border-[#444C5F]"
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
            className="w-full px-2.5 py-1.5 bg-[#16181D] border border-[#23262F] rounded-lg text-[#ECEEF2] text-xs placeholder:text-[#616773] focus:outline-none focus:border-[#444C5F]"
            title="비고"
            aria-label="비고"
          />
        </div>

        {/* Submit: Icon-Only Button per RULE[AGENTS_md] */}
        <div className="col-span-2 sm:col-span-1">
          <button
            id="quick-add-btn"
            type="button"
            onClick={handleQuickAdd}
            disabled={isSubmitting}
            className="w-full h-full py-1.5 px-2 rounded-lg bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] font-medium text-xs flex items-center justify-center transition shadow-2xs cursor-pointer disabled:opacity-40"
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
