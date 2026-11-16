import { useState, KeyboardEvent } from 'react';
import { Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { BudgetItem } from '../../types';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

interface BudgetQuickAddProps {
  onAddBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
}

export function BudgetQuickAdd({ onAddBudgetItem }: BudgetQuickAddProps) {
  const { mask } = useSecurityCamouflage();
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
    <div className="p-6 bg-[#F8F9FA] border-b border-[#E2E8F0] text-[15px]">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-4">
        <span className="font-extrabold text-[15px] text-[#111111] flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-[#111111]" />
          <span>간편 전표 입력</span>
          <span className="text-[13px] font-semibold text-[#555555]">
            ({transactionType === 'income' ? '수입' : '지출'})
          </span>
        </span>

        {/* Type Toggle Buttons: Icon-Only per RULE[AGENTS_md] */}
        <div className="inline-flex rounded-md border border-[#CBD5E1] bg-[#FFFFFF] p-0.5">
          <button
            type="button"
            onClick={() => {
              setTransactionType('expense');
              setQuickCategory('사역비');
            }}
            className={`p-1.5 rounded-sm transition cursor-pointer flex items-center justify-center ${
              transactionType === 'expense'
                ? 'bg-[#E53E3E] text-[#FFFFFF]'
                : 'text-[#555555] hover:text-[#111111]'
            }`}
            title="지출 전표 작성"
            aria-label="지출 전표 작성"
          >
            <ArrowDownLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setTransactionType('income');
              setQuickCategory('선교후원금');
            }}
            className={`p-1.5 rounded-sm transition cursor-pointer flex items-center justify-center ${
              transactionType === 'income'
                ? 'bg-[#38A169] text-[#FFFFFF]'
                : 'text-[#555555] hover:text-[#111111]'
            }`}
            title="수입 전표 작성"
            aria-label="수입 전표 작성"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Form Fields: Desktop 1-Row, Mobile Touch-Optimized 2-Row Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-12 gap-3">
        {/* Date */}
        <div className="col-span-1 sm:col-span-2">
          <input
            id="quick-date-input"
            type="date"
            value={quickDate}
            onChange={(e) => setQuickDate(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] text-[15px] font-mono tabular-nums focus:outline-none focus:border-[#111111]"
            title="거래 날짜"
            aria-label="거래 날짜"
          />
        </div>

        {/* Category */}
        <div className="col-span-1 sm:col-span-2">
          <select
            value={quickCategory}
            onChange={(e) => setQuickCategory(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] text-[15px] font-medium focus:outline-none focus:border-[#111111] cursor-pointer"
            title="카테고리"
            aria-label="카테고리"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{mask(c)}</option>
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
            placeholder={transactionType === 'income' ? mask("수입 내역 (예: 선교후원)") : "지출 내역 (예: 다과비 지출)"}
            className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] text-[15px] placeholder:text-[#718096] focus:outline-none focus:border-[#111111]"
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
            className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md font-mono tabular-nums text-right text-[15px] font-bold text-[#111111] placeholder:text-[#718096] focus:outline-none focus:border-[#111111]"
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
            className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[#111111] text-[15px] placeholder:text-[#718096] focus:outline-none focus:border-[#111111]"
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
            className="w-full h-full min-h-[44px] py-2.5 px-2 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] font-bold text-[13px] flex items-center justify-center transition cursor-pointer disabled:opacity-40"
            title="전표 등록"
            aria-label="전표 등록"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
          </button>
        </div>
      </div>
    </div>
  );
}
