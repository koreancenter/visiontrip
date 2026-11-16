import { useState, useMemo } from 'react';
import { BudgetItem } from '../../types';
import { formatCurrency } from '../../utils/format';
import {
  Search,
  X,
  Edit3,
  Trash2,
  Check,
  ArrowUpDown,
  FileSpreadsheet,
  Layers,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

interface BudgetTableProps {
  sortedWithBalance: (BudgetItem & { calculatedBalance?: number })[];
  totals: {
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
  };
  onUpdateBudgetItem: (id: string, updates: Partial<BudgetItem>) => Promise<void>;
  onDeleteBudgetItem: (id: string) => Promise<void>;
  selectedCell: { rowIdx: number; colKey: string } | null;
  setSelectedCell: (cell: { rowIdx: number; colKey: string } | null) => void;
}

export function BudgetTable({
  sortedWithBalance,
  totals,
  onUpdateBudgetItem,
  onDeleteBudgetItem,
}: BudgetTableProps) {
  const { mask } = useSecurityCamouflage();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [sortOrder, setSortOrder] = useState<'date-desc' | 'date-asc'>('date-desc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<BudgetItem>>({});

  // Filtered and Sorted Items
  const filteredItems = useMemo(() => {
    let result = [...sortedWithBalance];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.description.toLowerCase().includes(q) ||
          (b.category && b.category.toLowerCase().includes(q)) ||
          b.date.includes(q) ||
          (b.remarks && b.remarks.toLowerCase().includes(q))
      );
    }

    if (typeFilter === 'income') {
      result = result.filter((b) => Number(b.income) > 0);
    } else if (typeFilter === 'expense') {
      result = result.filter((b) => Number(b.expense) > 0);
    }

    if (sortOrder === 'date-asc') {
      result.sort((a, b) => a.date.localeCompare(b.date));
    } else {
      result.sort((a, b) => b.date.localeCompare(a.date));
    }

    return result;
  }, [sortedWithBalance, searchTerm, typeFilter, sortOrder]);

  const handleStartEdit = (item: BudgetItem) => {
    setEditingId(item.id);
    setEditForm({
      date: item.date,
      description: item.description,
      income: item.income,
      expense: item.expense,
      category: item.category,
      remarks: item.remarks,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleSaveEdit = async (id: string) => {
    try {
      await onUpdateBudgetItem(id, editForm);
      setEditingId(null);
      setEditForm({});
    } catch (err) {
      console.error('Failed to update budget item:', err);
    }
  };

  const handleDelete = async (id: string, description: string) => {
    if (confirm(`'${description}' 전표 항목을 삭제하시겠습니까?`)) {
      try {
        await onDeleteBudgetItem(id);
      } catch (err) {
        console.error('Failed to delete budget item:', err);
      }
    }
  };

  return (
    <div className="bg-[#FFFFFF]">
      {/* Search and Filters Toolbar */}
      <div className="p-4 sm:px-6 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-[14px]">
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
            <input
              type="text"
              placeholder="내역, 항목, 날짜 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-md text-[15px] text-[#111111] placeholder:text-[#718096] focus:outline-none focus:border-[#111111]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#555555] hover:text-[#111111] cursor-pointer"
                title="검색어 지우기"
                aria-label="검색어 지우기"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Icon Buttons per RULE[AGENTS_md] */}
          <div className="inline-flex rounded-md border border-[#CBD5E1] bg-[#F8F9FA] p-0.5">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`p-1.5 rounded-sm transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'all'
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'text-[#555555] hover:text-[#111111]'
              }`}
              title="전체 전표 보기"
              aria-label="전체 전표 보기"
            >
              <Layers className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('income')}
              className={`p-1.5 rounded-sm transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'income'
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'text-[#555555] hover:text-[#111111]'
              }`}
              title="수입 전표만 보기"
              aria-label="수입 전표만 보기"
            >
              <TrendingUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('expense')}
              className={`p-1.5 rounded-sm transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'expense'
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'text-[#555555] hover:text-[#111111]'
              }`}
              title="지출 전표만 보기"
              aria-label="지출 전표만 보기"
            >
              <TrendingDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sort Button: Icon-Only per RULE[AGENTS_md] */}
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-bold text-[#555555] font-mono tabular-nums hidden sm:inline">
            총 {filteredItems.length}건
          </span>
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'date-asc' ? 'date-desc' : 'date-asc'))}
            className="w-9 h-9 bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#111111] rounded-md text-[#111111] transition cursor-pointer flex items-center justify-center"
            title={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
            aria-label={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. Mobile Feed Cards View (Visible on small screens: md:hidden) */}
      <div className="block md:hidden divide-y divide-[#E2E8F0]">
        {filteredItems.length === 0 ? (
          <div className="p-10 text-center text-[#555555] text-[15px]">
            <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-[#CBD5E1]" />
            <p className="font-semibold">검색 조건에 맞는 전표가 없습니다.</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isIncome = Number(item.income) > 0;
            const amount = isIncome ? item.income : item.expense;

            return (
              <div
                key={item.id}
                className="p-5 hover:bg-[#F8F9FA] transition flex items-start justify-between gap-3 text-[15px]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5 text-[#555555] text-[13px]">
                    <span className="font-mono tabular-nums font-semibold text-[#555555]">{item.date}</span>
                    <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                    <span className="font-bold text-[#111111]">
                      {mask(item.category || (isIncome ? '수입' : '지출'))}
                    </span>
                  </div>

                  <p className="font-bold text-[#111111] text-[15px] truncate">{mask(item.description)}</p>
                  {item.remarks && (
                    <p className="text-[13px] text-[#555555] mt-1 truncate">{mask(item.remarks)}</p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-mono tabular-nums font-extrabold text-[16px] ${
                      isIncome ? 'text-[#38A169]' : 'text-[#E53E3E]'
                    }`}
                  >
                    {isIncome ? `+₩${formatCurrency(amount)}` : `-₩${formatCurrency(amount)}`}
                  </p>
                  <p className="text-[13px] text-[#555555] font-mono tabular-nums mt-1">
                    잔액 ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                  </p>

                  <div className="flex items-center justify-end gap-1 mt-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      className="p-1.5 rounded-md text-[#555555] hover:text-[#111111] hover:bg-[#E2E8F0] transition cursor-pointer"
                      title="전표 수정"
                      aria-label="전표 수정"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.description)}
                      className="p-1.5 rounded-md text-[#555555] hover:text-[#E53E3E] hover:bg-[#FFF5F5] transition cursor-pointer"
                      title="전표 삭제"
                      aria-label="전표 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 2. Desktop Accounting Ledger Table (Visible on md and up: hidden md:block) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse select-text text-[15px]">
          <thead>
            <tr className="bg-[#F8F9FA] text-[#111111] font-extrabold border-b-2 border-[#111111] text-[13px] min-h-[52px]">
              <th className="w-12 px-3 py-3.5 text-center">#</th>
              <th className="w-32 px-3 py-3.5">일자</th>
              <th className="w-32 px-3 py-3.5">항목</th>
              <th className="px-4 py-3.5">내역</th>
              <th className="w-36 px-3 py-3.5 text-right font-mono text-[#38A169]">수입 (₩)</th>
              <th className="w-36 px-3 py-3.5 text-right font-mono text-[#E53E3E]">지출 (₩)</th>
              <th className="w-40 px-3 py-3.5 text-right font-mono text-[#111111]">잔액 (₩)</th>
              <th className="w-44 px-3 py-3.5">비고</th>
              <th className="w-24 px-2 py-3.5 text-center">관리</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-14 text-center text-[#555555] bg-[#FFFFFF]">
                  <FileSpreadsheet className="w-9 h-9 mx-auto mb-2 text-[#CBD5E1]" />
                  <p className="text-[15px] font-semibold text-[#555555]">검색 조건에 맞는 예산 내역이 없습니다.</p>
                </td>
              </tr>
            ) : (
              filteredItems.map((item, rowIdx) => {
                const isEditing = editingId === item.id;

                if (isEditing) {
                  return (
                    <tr key={item.id} className="bg-[#FFFBEB] border-b border-[#111111] h-[56px]">
                      <td className="px-3 py-3 text-center text-[#555555] font-mono tabular-nums font-bold text-[13px]">
                        {rowIdx + 1}
                      </td>

                      <td className="px-2 py-2.5">
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="w-full px-2.5 py-2 bg-[#FFFFFF] border border-[#111111] rounded-sm text-[14px] text-[#111111] font-mono tabular-nums"
                        />
                      </td>

                      <td className="px-2 py-2.5">
                        <input
                          type="text"
                          value={editForm.category || ''}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                          className="w-full px-2.5 py-2 bg-[#FFFFFF] border border-[#111111] rounded-sm text-[14px] text-[#111111]"
                        />
                      </td>

                      <td className="px-2 py-2.5">
                        <input
                          type="text"
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          className="w-full px-2.5 py-2 bg-[#FFFFFF] border border-[#111111] rounded-sm text-[14px] font-semibold text-[#111111]"
                        />
                      </td>

                      <td className="px-2 py-2.5">
                        <input
                          type="text"
                          value={editForm.income || ''}
                          onChange={(e) => setEditForm({ ...editForm, income: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-full px-2.5 py-2 bg-[#FFFFFF] border border-[#111111] rounded-sm text-[14px] text-[#38A169] font-bold font-mono tabular-nums text-right"
                        />
                      </td>

                      <td className="px-2 py-2.5">
                        <input
                          type="text"
                          value={editForm.expense || ''}
                          onChange={(e) => setEditForm({ ...editForm, expense: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-full px-2.5 py-2 bg-[#FFFFFF] border border-[#111111] rounded-sm text-[14px] text-[#E53E3E] font-bold font-mono tabular-nums text-right"
                        />
                      </td>

                      <td className="px-3 py-3 text-right font-mono tabular-nums font-bold text-[#111111] text-[15px]">
                        ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                      </td>

                      <td className="px-2 py-2.5">
                        <input
                          type="text"
                          value={editForm.remarks || ''}
                          onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                          className="w-full px-2.5 py-2 bg-[#FFFFFF] border border-[#111111] rounded-sm text-[14px] text-[#111111]"
                        />
                      </td>

                      <td className="px-2 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="p-1.5 rounded-sm bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] transition cursor-pointer"
                            title="수정사항 저장"
                            aria-label="수정사항 저장"
                          >
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="p-1.5 rounded-sm bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] text-[#111111] transition cursor-pointer"
                            title="취소"
                            aria-label="취소"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8F9FA] transition min-h-[54px] h-[54px]"
                  >
                    <td className="px-3 py-3.5 text-center text-[#555555] font-mono tabular-nums text-[13px]">
                      {rowIdx + 1}
                    </td>

                    <td className="px-3 py-3.5 font-mono tabular-nums text-[#555555] font-medium text-[14px]">
                      {item.date}
                    </td>

                    <td className="px-3 py-3.5 text-[#111111] font-semibold text-[15px]">
                      {mask(item.category) || (Number(item.income) > 0 ? '수입' : '지출')}
                    </td>

                    <td className="px-4 py-3.5 font-bold text-[#111111] text-[15px]">
                      {mask(item.description)}
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono tabular-nums font-bold text-[#38A169] text-[15px]">
                      {item.income ? `+₩${formatCurrency(item.income)}` : '-'}
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono tabular-nums font-bold text-[#E53E3E] text-[15px]">
                      {item.expense ? `-₩${formatCurrency(item.expense)}` : '-'}
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono tabular-nums font-extrabold text-[#111111] text-[15px]">
                      ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                    </td>

                    <td className="px-3 py-3.5 text-[#555555] truncate max-w-xs text-[14px]">
                      {item.remarks ? mask(item.remarks) : '-'}
                    </td>

                    <td className="px-2 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="p-1.5 rounded-sm text-[#555555] hover:text-[#111111] hover:bg-[#E2E8F0] transition cursor-pointer"
                          title="수정"
                          aria-label="수정"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.description)}
                          className="p-1.5 rounded-sm text-[#555555] hover:text-[#E53E3E] hover:bg-[#FFF5F5] transition cursor-pointer"
                          title="삭제"
                          aria-label="삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {/* Table Summary Footer */}
          {filteredItems.length > 0 && (
            <tfoot>
              <tr className="bg-[#F8F9FA] font-extrabold text-[#111111] border-t-2 border-[#111111] min-h-[54px] h-[54px] text-[15px]">
                <td colSpan={4} className="px-4 py-3.5 text-right border-r border-[#E2E8F0] text-[#555555]">
                  합계 (Total)
                </td>
                <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#38A169] border-r border-[#E2E8F0]">
                  +₩{formatCurrency(totals.totalIncome)}
                </td>
                <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#E53E3E] border-r border-[#E2E8F0]">
                  -₩{formatCurrency(totals.totalExpense)}
                </td>
                <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#111111] bg-[#FFE600] border-r border-[#E2E8F0]">
                  ₩{formatCurrency(totals.netBalance)}
                </td>
                <td colSpan={2} className="px-3 py-3.5 text-[#555555] font-semibold text-[13px]">
                  총 {filteredItems.length}건 집계
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
