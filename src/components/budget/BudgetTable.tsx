import { useState, useMemo } from 'react';
import {
  Search,
  X,
  Check,
  Edit3,
  Trash2,
  FileSpreadsheet,
  ArrowUpDown,
  Filter,
  TrendingUp,
  TrendingDown,
  Layers,
  Save,
} from 'lucide-react';
import { BudgetItem } from '../../types';
import { formatCurrency } from '../../utils/format';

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
  selectedCell,
  setSelectedCell,
}: BudgetTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [sortOrder, setSortOrder] = useState<'date-asc' | 'date-desc'>('date-asc');

  // Inline Editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<BudgetItem>>({});

  const filteredItems = useMemo(() => {
    let result = [...sortedWithBalance];

    if (sortOrder === 'date-desc') {
      result.reverse();
    }

    return result.filter((item) => {
      const matchesSearch =
        !searchTerm.trim() ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.remarks && item.remarks.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.date.includes(searchTerm);

      if (!matchesSearch) return false;

      if (typeFilter === 'income') return (item.income || 0) > 0;
      if (typeFilter === 'expense') return (item.expense || 0) > 0;
      return true;
    });
  }, [sortedWithBalance, searchTerm, typeFilter, sortOrder]);

  const handleStartEdit = (item: BudgetItem) => {
    setEditingId(item.id);
    setEditForm({
      date: item.date,
      category: item.category || '기타',
      description: item.description,
      income: item.income,
      expense: item.expense,
      remarks: item.remarks || '',
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleSaveEdit = async (id: string) => {
    if (!editForm.description?.trim()) {
      alert('내역을 입력해 주세요.');
      return;
    }
    try {
      await onUpdateBudgetItem(id, {
        date: editForm.date,
        category: editForm.category,
        description: editForm.description.trim(),
        income: Number(editForm.income) || 0,
        expense: Number(editForm.expense) || 0,
        remarks: editForm.remarks || '',
      });
      setEditingId(null);
      setEditForm({});
    } catch (err) {
      console.error('Failed to update budget item:', err);
      alert('수정 내용 저장 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async (id: string, description: string) => {
    if (!confirm(`'${description}' 항목을 삭제하시겠습니까?`)) return;
    try {
      await onDeleteBudgetItem(id);
    } catch (err) {
      console.error('Failed to delete budget item:', err);
      alert('항목 삭제 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="bg-white">
      {/* Search and Filters Toolbar */}
      <div className="p-2.5 sm:p-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="내역, 항목, 날짜 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                title="검색어 지우기"
                aria-label="검색어 지우기"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Icon Buttons */}
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'all'
                  ? 'bg-white text-slate-900 font-bold shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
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
                  ? 'bg-emerald-50 text-emerald-700 font-bold shadow-2xs'
                  : 'text-slate-500 hover:text-emerald-700'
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
                  ? 'bg-rose-50 text-rose-700 font-bold shadow-2xs'
                  : 'text-slate-500 hover:text-rose-700'
              }`}
              title="지출 전표만 보기"
              aria-label="지출 전표만 보기"
            >
              <TrendingDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sort Button: Icon-Only */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            총 {filteredItems.length}건
          </span>
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'date-asc' ? 'date-desc' : 'date-asc'))}
            className="p-1.5 bg-white border border-slate-200 rounded-md text-slate-600 hover:text-slate-900 transition cursor-pointer flex items-center justify-center shadow-2xs"
            title={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
            aria-label={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 1. Mobile Feed Cards View (Visible on small screens: md:hidden) */}
      <div className="block md:hidden divide-y divide-slate-100">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            <FileSpreadsheet className="w-7 h-7 mx-auto mb-1.5 text-slate-300" />
            <p>검색 조건에 맞는 전표가 없습니다.</p>
          </div>
        ) : (
          filteredItems.map((item, rowIdx) => {
            const isIncome = Number(item.income) > 0;
            const amount = isIncome ? item.income : item.expense;

            return (
              <div
                key={item.id}
                className="p-3 hover:bg-slate-50/80 transition flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-mono text-slate-400">{item.date}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-medium bg-slate-100 text-slate-700 border border-slate-200">
                      {item.category || (isIncome ? '수입' : '지출')}
                    </span>
                  </div>

                  <p className="font-bold text-slate-900 text-sm truncate">{item.description}</p>
                  {item.remarks && (
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{item.remarks}</p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-mono font-bold text-sm ${
                      isIncome ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {isIncome ? `+₩${formatCurrency(amount)}` : `-₩${formatCurrency(amount)}`}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                    잔액 ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                  </p>

                  <div className="flex items-center justify-end gap-1 mt-1.5">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                      title="전표 수정"
                      aria-label="전표 수정"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.description)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
            <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200 text-xs">
              <th className="w-12 px-2.5 py-2 text-center border-r border-slate-200">#</th>
              <th className="w-28 px-3 py-2 border-r border-slate-200">일자</th>
              <th className="w-28 px-3 py-2 border-r border-slate-200">항목</th>
              <th className="px-4 py-2 border-r border-slate-200">내역</th>
              <th className="w-32 px-3 py-2 border-r border-slate-200 text-right text-emerald-800">
                수입 (₩)
              </th>
              <th className="w-32 px-3 py-2 border-r border-slate-200 text-right text-rose-800">
                지출 (₩)
              </th>
              <th className="w-32 px-3 py-2 border-r border-slate-200 text-right text-slate-900 bg-slate-100/70">
                잔액 (₩)
              </th>
              <th className="w-40 px-3 py-2 border-r border-slate-200">비고</th>
              <th className="w-20 px-2 py-2 text-center">관리</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400 bg-slate-50">
                  <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm font-medium">검색 조건에 맞는 예산 내역이 없습니다.</p>
                </td>
              </tr>
            ) : (
              filteredItems.map((item, rowIdx) => {
                const isEditing = editingId === item.id;

                if (isEditing) {
                  return (
                    <tr key={item.id} className="bg-amber-50/70 border-b border-amber-300">
                      <td className="px-2 py-2 text-center text-slate-400 font-mono bg-slate-50 border-r border-slate-200">
                        {rowIdx + 1}
                      </td>

                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-slate-800"
                        />
                      </td>

                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.category || ''}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-slate-800"
                        />
                      </td>

                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-slate-800"
                        />
                      </td>

                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.income || ''}
                          onChange={(e) => setEditForm({ ...editForm, income: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-emerald-700 font-mono text-right"
                        />
                      </td>

                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.expense || ''}
                          onChange={(e) => setEditForm({ ...editForm, expense: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-rose-700 font-mono text-right"
                        />
                      </td>

                      <td className="px-3 py-1.5 border-r border-slate-200 text-right font-mono text-slate-500">
                        ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                      </td>

                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.remarks || ''}
                          onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-slate-800"
                        />
                      </td>

                      <td className="px-2 py-1.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="p-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
                            title="수정사항 저장"
                            aria-label="수정사항 저장"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="p-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 transition cursor-pointer"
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
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-2.5 py-2 text-center text-slate-400 font-mono border-r border-slate-200">
                      {rowIdx + 1}
                    </td>

                    <td className="px-3 py-2 font-mono text-slate-600 border-r border-slate-200">
                      {item.date}
                    </td>

                    <td className="px-3 py-2 border-r border-slate-200">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {item.category || (Number(item.income) > 0 ? '수입' : '지출')}
                      </span>
                    </td>

                    <td className="px-4 py-2 font-medium text-slate-900 border-r border-slate-200">
                      {item.description}
                    </td>

                    <td className="px-3 py-2 text-right font-mono font-semibold text-emerald-700 border-r border-slate-200">
                      {item.income ? `+₩${formatCurrency(item.income)}` : '-'}
                    </td>

                    <td className="px-3 py-2 text-right font-mono font-semibold text-rose-600 border-r border-slate-200">
                      {item.expense ? `-₩${formatCurrency(item.expense)}` : '-'}
                    </td>

                    <td className="px-3 py-2 text-right font-mono font-bold text-slate-900 bg-slate-50/70 border-r border-slate-200">
                      ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                    </td>

                    <td className="px-3 py-2 text-slate-500 border-r border-slate-200 truncate max-w-xs">
                      {item.remarks || '-'}
                    </td>

                    <td className="px-2 py-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          title="수정"
                          aria-label="수정"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.description)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
              <tr className="bg-slate-100/90 font-bold text-slate-800 border-t border-slate-300">
                <td colSpan={4} className="px-4 py-2.5 text-right border-r border-slate-200">
                  합계 (Total)
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-emerald-700 border-r border-slate-200">
                  +₩{formatCurrency(totals.totalIncome)}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-rose-600 border-r border-slate-200">
                  -₩{formatCurrency(totals.totalExpense)}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-900 bg-slate-200/50 border-r border-slate-200">
                  ₩{formatCurrency(totals.netBalance)}
                </td>
                <td colSpan={2} className="px-3 py-2.5 text-slate-400 font-normal text-[11px]">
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
