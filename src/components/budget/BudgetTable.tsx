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
    <div className="bg-[#121215]">
      {/* Search and Filters Toolbar */}
      <div className="p-2.5 sm:p-3 border-b border-[#26262C] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6E6A62]" />
            <input
              type="text"
              placeholder="내역, 항목, 날짜 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 bg-[#18181D] border border-[#26262C] rounded-md text-xs text-[#F5F3ED] placeholder:text-[#6E6A62] focus:outline-none focus:border-[#F5F3ED]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E6A62] hover:text-[#F5F3ED] cursor-pointer"
                title="검색어 지우기"
                aria-label="검색어 지우기"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Icon Buttons per RULE[AGENTS_md] */}
          <div className="inline-flex rounded-md border border-[#26262C] bg-[#18181D] p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'all'
                  ? 'bg-[#F5F3ED] text-[#0A0A0B] font-bold shadow-2xs'
                  : 'text-[#A29E94] hover:text-[#F5F3ED]'
              }`}
              title="전체 전표 보기"
              aria-label="전체 전표 보기"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('income')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'income'
                  ? 'bg-[#F5F3ED] text-[#0A0A0B] font-bold shadow-2xs'
                  : 'text-[#A29E94] hover:text-[#F5F3ED]'
              }`}
              title="수입 전표만 보기"
              aria-label="수입 전표만 보기"
            >
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('expense')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'expense'
                  ? 'bg-[#F5F3ED] text-[#0A0A0B] font-bold shadow-2xs'
                  : 'text-[#A29E94] hover:text-[#F5F3ED]'
              }`}
              title="지출 전표만 보기"
              aria-label="지출 전표만 보기"
            >
              <TrendingDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sort Button: Icon-Only per RULE[AGENTS_md] */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-[#6E6A62] hidden sm:inline">
            총 {filteredItems.length}건
          </span>
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'date-asc' ? 'date-desc' : 'date-asc'))}
            className="p-1.5 bg-[#18181D] border border-[#26262C] rounded-md text-[#A29E94] hover:text-[#F5F3ED] transition cursor-pointer flex items-center justify-center shadow-2xs"
            title={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
            aria-label={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 1. Mobile Feed Cards View (Visible on small screens: md:hidden) */}
      <div className="block md:hidden divide-y divide-[#26262C]">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-[#6E6A62] text-xs">
            <FileSpreadsheet className="w-7 h-7 mx-auto mb-1.5 text-[#3E3E48]" />
            <p>검색 조건에 맞는 전표가 없습니다.</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isIncome = Number(item.income) > 0;
            const amount = isIncome ? item.income : item.expense;

            return (
              <div
                key={item.id}
                className="p-3 hover:bg-[#18181D]/60 transition flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-1 text-[#A29E94] text-xs">
                    <span className="font-mono tabular-nums text-[#6E6A62]">{item.date}</span>
                    <span aria-hidden="true" className="text-[#3E3E48]">·</span>
                    <span className="font-medium text-[#A29E94]">
                      {item.category || (isIncome ? '수입' : '지출')}
                    </span>
                  </div>

                  <p className="font-semibold text-[#F5F3ED] text-sm truncate">{item.description}</p>
                  {item.remarks && (
                    <p className="text-[11px] text-[#6E6A62] mt-0.5 truncate">{item.remarks}</p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-mono tabular-nums font-semibold text-sm ${
                      isIncome ? 'text-[#F5F3ED]' : 'text-[#A29E94]'
                    }`}
                  >
                    {isIncome ? `+₩${formatCurrency(amount)}` : `-₩${formatCurrency(amount)}`}
                  </p>
                  <p className="text-[10px] text-[#6E6A62] font-mono tabular-nums mt-0.5">
                    잔액 ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                  </p>

                  <div className="flex items-center justify-end gap-1 mt-1.5">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      className="p-1 rounded text-[#6E6A62] hover:text-[#F5F3ED] hover:bg-[#18181D] transition cursor-pointer"
                      title="전표 수정"
                      aria-label="전표 수정"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.description)}
                      className="p-1 rounded text-[#6E6A62] hover:text-[#F5F3ED] hover:bg-[#18181D] transition cursor-pointer"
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
        <table className="w-full text-left border-collapse select-text text-xs">
          <thead>
            <tr className="bg-[#0E0E11] text-[#A29E94] font-medium border-b border-[#26262C] text-xs">
              <th className="w-12 px-3 py-2.5 text-center">#</th>
              <th className="w-28 px-3 py-2.5">일자</th>
              <th className="w-28 px-3 py-2.5">항목</th>
              <th className="px-4 py-2.5">내역</th>
              <th className="w-32 px-3 py-2.5 text-right font-mono">수입 (₩)</th>
              <th className="w-32 px-3 py-2.5 text-right font-mono">지출 (₩)</th>
              <th className="w-32 px-3 py-2.5 text-right font-mono text-[#F5F3ED]">잔액 (₩)</th>
              <th className="w-40 px-3 py-2.5">비고</th>
              <th className="w-20 px-2 py-2.5 text-center">관리</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#26262C]">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-[#6E6A62] bg-[#121215]">
                  <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-[#3E3E48]" />
                  <p className="text-sm font-medium">검색 조건에 맞는 예산 내역이 없습니다.</p>
                </td>
              </tr>
            ) : (
              filteredItems.map((item, rowIdx) => {
                const isEditing = editingId === item.id;

                if (isEditing) {
                  return (
                    <tr key={item.id} className="bg-[#18181D] border-b border-[#3E3E48]">
                      <td className="px-3 py-2 text-center text-[#6E6A62] font-mono">
                        {rowIdx + 1}
                      </td>

                      <td className="px-2 py-1.5">
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="w-full px-2 py-1 bg-[#121215] border border-[#26262C] rounded text-xs text-[#F5F3ED]"
                        />
                      </td>

                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={editForm.category || ''}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                          className="w-full px-2 py-1 bg-[#121215] border border-[#26262C] rounded text-xs text-[#F5F3ED]"
                        />
                      </td>

                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          className="w-full px-2 py-1 bg-[#121215] border border-[#26262C] rounded text-xs text-[#F5F3ED]"
                        />
                      </td>

                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={editForm.income || ''}
                          onChange={(e) => setEditForm({ ...editForm, income: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-full px-2 py-1 bg-[#121215] border border-[#26262C] rounded text-xs text-[#F5F3ED] font-mono text-right"
                        />
                      </td>

                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={editForm.expense || ''}
                          onChange={(e) => setEditForm({ ...editForm, expense: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-full px-2 py-1 bg-[#121215] border border-[#26262C] rounded text-xs text-[#A29E94] font-mono text-right"
                        />
                      </td>

                      <td className="px-3 py-1.5 text-right font-mono tabular-nums text-[#F5F3ED]">
                        ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                      </td>

                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={editForm.remarks || ''}
                          onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                          className="w-full px-2 py-1 bg-[#121215] border border-[#26262C] rounded text-xs text-[#F5F3ED]"
                        />
                      </td>

                      <td className="px-2 py-1.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="p-1 rounded bg-[#F5F3ED] hover:bg-[#E2DFD8] text-[#0A0A0B] transition cursor-pointer"
                            title="수정사항 저장"
                            aria-label="수정사항 저장"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="p-1 rounded bg-[#26262C] hover:bg-[#323238] text-[#F5F3ED] transition cursor-pointer"
                            title="취소"
                            aria-label="취소"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#18181D]/60 transition"
                  >
                    <td className="px-3 py-2.5 text-center text-[#6E6A62] font-mono text-[11px]">
                      {rowIdx + 1}
                    </td>

                    <td className="px-3 py-2.5 font-mono tabular-nums text-[#A29E94]">
                      {item.date}
                    </td>

                    <td className="px-3 py-2.5 text-[#A29E94] font-medium">
                      {item.category || (Number(item.income) > 0 ? '수입' : '지출')}
                    </td>

                    <td className="px-4 py-2.5 font-medium text-[#F5F3ED]">
                      {item.description}
                    </td>

                    <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold text-[#F5F3ED]">
                      {item.income ? `+₩${formatCurrency(item.income)}` : '-'}
                    </td>

                    <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold text-[#A29E94]">
                      {item.expense ? `-₩${formatCurrency(item.expense)}` : '-'}
                    </td>

                    <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold text-[#F5F3ED]">
                      ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                    </td>

                    <td className="px-3 py-2.5 text-[#6E6A62] truncate max-w-xs">
                      {item.remarks || '-'}
                    </td>

                    <td className="px-2 py-2.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="p-1 rounded text-[#6E6A62] hover:text-[#F5F3ED] hover:bg-[#18181D] transition cursor-pointer"
                          title="수정"
                          aria-label="수정"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.description)}
                          className="p-1 rounded text-[#6E6A62] hover:text-[#F5F3ED] hover:bg-[#18181D] transition cursor-pointer"
                          title="삭제"
                          aria-label="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
              <tr className="bg-[#0E0E11] font-bold text-[#F5F3ED] border-t border-[#26262C]">
                <td colSpan={4} className="px-4 py-2.5 text-right border-r border-[#26262C] text-[#A29E94]">
                  합계 (Total)
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-[#F5F3ED] border-r border-[#26262C]">
                  +₩{formatCurrency(totals.totalIncome)}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-[#A29E94] border-r border-[#26262C]">
                  -₩{formatCurrency(totals.totalExpense)}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-[#F5F3ED] bg-[#18181D] border-r border-[#26262C]">
                  ₩{formatCurrency(totals.netBalance)}
                </td>
                <td colSpan={2} className="px-3 py-2.5 text-[#6E6A62] font-normal text-[11px]">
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
