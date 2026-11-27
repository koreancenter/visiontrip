import { useState, KeyboardEvent } from 'react';
import { Plus } from 'lucide-react';
import { BudgetItem } from '../../types';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

interface BudgetQuickAddProps {
  onAddBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
}

const INCOME_CATEGORIES = ['참가회비', '선교후원금', '교회지원금', '바자회수익', '지정후원금', '기타수입'];
const EXPENSE_CATEGORIES = [
  '항공/교통',
  '숙소/선교관',
  '식비/다과',
  '사역물품',
  '사역비/헌금',
  '현지사역비',
  '보험/안전',
  '의료/비상',
  '기타지출',
];

export function BudgetQuickAdd({ onAddBudgetItem }: BudgetQuickAddProps) {
  const { mask } = useSecurityCamouflage();
  const [quickDate, setQuickDate] = useState(new Date().toISOString().slice(0, 10));
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  const [quickCategory, setQuickCategory] = useState<string>('사역비/헌금');
  const [quickDesc, setQuickDesc] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickRemarks, setQuickRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = transactionType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: 'expense' | 'income') => {
    setTransactionType(nextType);
    const nextList = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextList.includes(quickCategory)) {
      setQuickCategory(nextType === 'income' ? '선교후원금' : '사역비/헌금');
    }
  };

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
        date: quickDate || new Date().toISOString().slice(0, 10),
        description: quickDesc.trim(),
        income: transactionType === 'income' ? amountNum : 0,
        expense: transactionType === 'expense' ? amountNum : 0,
        remarks: quickRemarks.trim(),
        category: quickCategory || (transactionType === 'income' ? '수입' : '지출'),
        createdAt: new Date().toISOString(),
      });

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
      e.preventDefault();
      handleQuickAdd();
    }
  };

  const isIncome = transactionType === 'income';
  const formattedAmount = quickAmount
    ? Number(quickAmount.replace(/[^0-9]/g, '')).toLocaleString('ko-KR')
    : '';

  return (
    <div className="p-5 sm:p-6 bg-[#F8FAFC] dark:bg-[#211715] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 text-[15px]">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-3.5">
        <span className="font-extrabold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
          <span>간편 전표 입력</span>
          <span
            className={`text-[13px] font-bold ml-1 ${
              isIncome ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#B91C1C] dark:text-[#FCA5A5]'
            }`}
          >
            · {isIncome ? '수입' : '지출'}
          </span>
        </span>
      </div>

      {/* Form Fields: Responsive Mobile Grid -> Clean Single-Row Desktop Bar */}
      <div className="grid grid-cols-2 md:grid-cols-[140px_92px_132px_minmax(190px,1fr)_148px_minmax(130px,0.65fr)_44px] gap-2.5 items-stretch">
        {/* 1. Date */}
        <div className="col-span-1 md:col-auto">
          <input
            id="quick-date-input"
            type="date"
            value={quickDate}
            onChange={(e) => setQuickDate(e.target.value)}
            className="w-full h-11 px-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[14px] font-mono tabular-nums focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            title="거래 일자"
            aria-label="거래 일자"
          />
        </div>

        {/* 2. Transaction Type Selector (지출 / 수입) right next to Date */}
        <div className="col-span-1 md:col-auto">
          <select
            id="quick-type-select"
            value={transactionType}
            onChange={(e) => handleTypeChange(e.target.value as 'expense' | 'income')}
            className={`w-full h-11 px-2.5 bg-white dark:bg-[#302422] border rounded-[4px] text-[14px] font-extrabold cursor-pointer focus:outline-none transition-colors ${
              isIncome
                ? 'border-[#15803D] text-[#15803D] dark:border-[#6EE7B7]/60 dark:text-[#6EE7B7]'
                : 'border-[#B91C1C] text-[#B91C1C] dark:border-[#FCA5A5]/60 dark:text-[#FCA5A5]'
            }`}
            title="수입/지출 구분"
            aria-label="수입/지출 구분"
          >
            <option value="expense" className="bg-white dark:bg-[#261C1A] text-[#B91C1C] dark:text-[#FCA5A5] font-bold">
              지출
            </option>
            <option value="income" className="bg-white dark:bg-[#261C1A] text-[#15803D] dark:text-[#6EE7B7] font-bold">
              수입
            </option>
          </select>
        </div>

        {/* 3. Category */}
        <div className="col-span-1 md:col-auto">
          <select
            id="quick-category-select"
            value={quickCategory}
            onChange={(e) => setQuickCategory(e.target.value)}
            className="w-full h-11 px-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[14px] font-medium focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
            title="항목 (카테고리)"
            aria-label="항목 (카테고리)"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">
                {mask(c)}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Amount (Moved earlier on mobile to stay paired with Category, kept in order on desktop via order classes) */}
        <div className="col-span-1 md:col-auto md:order-5">
          <input
            id="quick-amount-input"
            type="text"
            inputMode="numeric"
            value={formattedAmount}
            onChange={(e) => setQuickAmount(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={handleKeyDown}
            placeholder={isIncome ? '수입액 (원)' : '지출액 (원)'}
            className={`w-full h-11 px-3 bg-white dark:bg-[#302422] border rounded-[4px] font-mono tabular-nums text-right text-[15px] font-bold placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none transition-colors ${
              isIncome
                ? 'border-[#15803D]/70 text-[#15803D] dark:border-[#6EE7B7]/60 dark:text-[#6EE7B7]'
                : 'border-[#B91C1C]/70 text-[#B91C1C] dark:border-[#FCA5A5]/60 dark:text-[#FCA5A5]'
            }`}
            title={isIncome ? '수입액 (원)' : '지출액 (원)'}
            aria-label={isIncome ? '수입액 (원)' : '지출액 (원)'}
          />
        </div>

        {/* 5. Description */}
        <div className="col-span-2 md:col-auto md:order-4">
          <input
            id="quick-desc-input"
            type="text"
            value={quickDesc}
            onChange={(e) => setQuickDesc(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isIncome
                ? mask('수입 내역 (예: 선교후원금, 참가회비)')
                : mask('지출 내역 (예: 현지 식대, 사역물품 구입)')
            }
            className="w-full h-11 px-3 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[14px] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            title="내역"
            aria-label="내역"
          />
        </div>

        {/* 6. Remarks */}
        <div className="col-span-1 md:col-auto md:order-6">
          <input
            id="quick-remarks-input"
            type="text"
            value={quickRemarks}
            onChange={(e) => setQuickRemarks(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={mask('비고 / 영수증')}
            className="w-full h-11 px-3 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[14px] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            title="비고"
            aria-label="비고"
          />
        </div>

        {/* 7. Submit: Icon-Only Button per RULE[AGENTS_md] */}
        <div className="col-span-1 md:col-auto md:order-7">
          <button
            id="quick-add-btn"
            type="button"
            onClick={handleQuickAdd}
            disabled={isSubmitting || !quickDesc.trim() || !(Number(quickAmount) > 0)}
            className="w-full h-11 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] font-bold flex items-center justify-center transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="전표 등록"
            aria-label="전표 등록"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}
