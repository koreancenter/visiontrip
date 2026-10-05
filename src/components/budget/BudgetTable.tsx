import { useState, useMemo } from 'react';
import {
  Search,
  X,
  RotateCcw,
  Check,
  Edit3,
  Trash2,
  FileSpreadsheet,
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

  const handleDelete = async (id: string, desc: string) => {
    if (!confirm(`'${desc}' 예산 내역을 삭제하시겠습니까?`)) return;
    try {
      await onDeleteBudgetItem(id);
    } catch (err) {
      console.error('Failed to delete budget item:', err);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  return (
    <div>
      {/* Filters & Search Toolbar */}
      <div className="p-3 bg-slate-50 border-b border-slate-300 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="budget-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="내역, 비고, 날짜 검색..."
              className="pl-8 pr-8 py-1.5 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 w-48 sm:w-60"
              title="검색어 입력"
              aria-label="검색어 입력"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                title="검색어 초기화"
                aria-label="검색어 초기화"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type Filter */}
          <div className="inline-flex rounded border border-slate-300 bg-white p-0.5">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                typeFilter === 'all'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              전체 ({sortedWithBalance.length})
            </button>
            <button
              onClick={() => setTypeFilter('income')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                typeFilter === 'income'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              수입만
            </button>
            <button
              onClick={() => setTypeFilter('expense')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                typeFilter === 'expense'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              지출만
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSortOrder((prev) => (prev === 'date-asc' ? 'date-desc' : 'date-asc'))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            title="정렬 기준 전환"
            aria-label="정렬 기준 전환"
          >
            <RotateCcw className="w-3 h-3 text-slate-500" />
            <span>{sortOrder === 'date-asc' ? '날짜 오름차순' : '날짜 내림차순'}</span>
          </button>
        </div>
      </div>

      {/* The Excel Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse select-text text-xs">
          <thead>
            {/* Excel Column Letters: A, B, C, D, E, F */}
            <tr className="bg-slate-100/90 text-slate-500 font-mono border-b border-slate-300 text-[11px]">
              <th className="w-12 px-2 py-1 text-center border-r border-slate-300 font-normal bg-slate-200/60">#</th>
              <th className="w-32 px-3 py-1 border-r border-slate-300 font-normal">A</th>
              <th className="px-4 py-1 border-r border-slate-300 font-normal">B</th>
              <th className="w-36 px-3 py-1 border-r border-slate-300 text-right font-normal">C</th>
              <th className="w-36 px-3 py-1 border-r border-slate-300 text-right font-normal">D</th>
              <th className="w-36 px-3 py-1 border-r border-slate-300 text-right font-normal">E</th>
              <th className="w-48 px-3 py-1 border-r border-slate-300 font-normal">F</th>
              <th className="w-20 px-2 py-1 text-center font-normal"></th>
            </tr>

            {/* Core column headers: "날짜, 내역, 수입, 지출, 잔액, 비고" */}
            <tr className="bg-slate-200/80 text-slate-800 font-bold border-b border-slate-300 text-xs">
              <th className="px-2 py-2.5 text-center border-r border-slate-300 bg-slate-200">행</th>
              <th className="px-3 py-2.5 border-r border-slate-300">날짜</th>
              <th className="px-4 py-2.5 border-r border-slate-300">내역</th>
              <th className="px-3 py-2.5 border-r border-slate-300 text-right text-emerald-800">수입 (₩)</th>
              <th className="px-3 py-2.5 border-r border-slate-300 text-right text-rose-800">지출 (₩)</th>
              <th className="px-3 py-2.5 border-r border-slate-300 text-right text-slate-900 bg-slate-200/60">
                잔액 (₩)
              </th>
              <th className="px-3 py-2.5 border-r border-slate-300">비고</th>
              <th className="px-2 py-2.5 text-center">관리</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 bg-slate-50">
                  <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm font-medium">검색 조건에 맞는 예산 내역이 없습니다.</p>
                  <p className="text-xs text-slate-400 mt-1">
                    상단의 빠른 입력창에서 새로운 전표를 입력하거나 엑셀 데이터를 가져오세요.
                  </p>
                </td>
              </tr>
            ) : (
              filteredItems.map((item, rowIdx) => {
                const isEditing = editingId === item.id;
                const isSelected = selectedCell?.rowIdx === rowIdx;

                if (isEditing) {
                  return (
                    <tr key={item.id} className="bg-amber-50/70 border-b border-amber-300">
                      <td className="px-2 py-2 text-center text-slate-500 font-mono bg-slate-100 border-r border-slate-200">
                        {rowIdx + 1}
                      </td>

                      {/* 날짜 편집 */}
                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-slate-800"
                          title="날짜 수정"
                          aria-label="날짜 수정"
                        />
                      </td>

                      {/* 내역 편집 */}
                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-slate-800"
                          title="내역 수정"
                          aria-label="내역 수정"
                        />
                      </td>

                      {/* 수입 편집 */}
                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.income ? Number(editForm.income).toLocaleString('ko-KR') : ''}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              income: Number(e.target.value.replace(/[^0-9]/g, '')) || 0,
                            })
                          }
                          placeholder="0"
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-right font-mono text-xs text-emerald-700 font-semibold"
                          title="수입 수정"
                          aria-label="수입 수정"
                        />
                      </td>

                      {/* 지출 편집 */}
                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.expense ? Number(editForm.expense).toLocaleString('ko-KR') : ''}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              expense: Number(e.target.value.replace(/[^0-9]/g, '')) || 0,
                            })
                          }
                          placeholder="0"
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-right font-mono text-xs text-rose-700 font-semibold"
                          title="지출 수정"
                          aria-label="지출 수정"
                        />
                      </td>

                      {/* 잔액 (자동 계산) */}
                      <td className="px-3 py-2 border-r border-slate-200 text-right font-mono font-bold text-slate-500 bg-slate-50">
                        (저장 시 갱신)
                      </td>

                      {/* 비고 편집 */}
                      <td className="px-2 py-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={editForm.remarks || ''}
                          onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs text-slate-800"
                          title="비고 수정"
                          aria-label="비고 수정"
                        />
                      </td>

                      {/* 저장 / 취소 Icon-Only 버튼 */}
                      <td className="px-2 py-1.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleSaveEdit(item.id)}
                            className="p-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
                            title="저장"
                            aria-label="저장"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-1 rounded bg-slate-400 hover:bg-slate-500 text-white transition cursor-pointer"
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
                    onClick={() => setSelectedCell({ rowIdx, colKey: 'B' })}
                    onDoubleClick={() => handleStartEdit(item)}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-emerald-50/50'
                        : rowIdx % 2 === 1
                        ? 'bg-slate-50/60 hover:bg-slate-100/70'
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-2 py-2 text-center text-slate-400 font-mono bg-slate-100/50 border-r border-slate-200 select-none">
                      {rowIdx + 1}
                    </td>

                    <td className="px-3 py-2 border-r border-slate-200 font-mono text-slate-700 whitespace-nowrap">
                      {item.date}
                    </td>

                    <td className="px-4 py-2 border-r border-slate-200 text-slate-900 font-medium">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate">{item.description}</span>
                        {item.category && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-200/70 text-slate-600 font-normal shrink-0">
                            {item.category}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-2 border-r border-slate-200 text-right font-mono text-emerald-600 font-semibold whitespace-nowrap">
                      {item.income && item.income > 0 ? `+${formatCurrency(item.income)}` : '-'}
                    </td>

                    <td className="px-3 py-2 border-r border-slate-200 text-right font-mono text-rose-600 font-semibold whitespace-nowrap">
                      {item.expense && item.expense > 0 ? `-${formatCurrency(item.expense)}` : '-'}
                    </td>

                    <td
                      className={`px-3 py-2 border-r border-slate-200 text-right font-mono font-bold whitespace-nowrap ${
                        (item.calculatedBalance || 0) < 0
                          ? 'text-rose-600 bg-rose-50/50'
                          : 'text-slate-900 bg-slate-50/50'
                      }`}
                    >
                      ₩{formatCurrency(item.calculatedBalance || 0)}
                    </td>

                    <td className="px-3 py-2 border-r border-slate-200 text-slate-600 truncate max-w-xs">
                      {item.remarks || '-'}
                    </td>

                    {/* 수정 / 삭제 Icon-Only 버튼 */}
                    <td className="px-2 py-2 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEdit(item);
                          }}
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded hover:bg-indigo-50 transition cursor-pointer"
                          title="행 수정"
                          aria-label="행 수정"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item.id, item.description);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition cursor-pointer"
                          title="행 삭제"
                          aria-label="행 삭제"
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

          {/* Excel Accounting Totals Row */}
          <tfoot>
            <tr className="bg-slate-200/90 text-slate-900 font-bold border-t-2 border-slate-400 border-b-4 border-double border-slate-600 text-xs">
              <td className="px-2 py-3 text-center border-r border-slate-300 font-mono">합계</td>
              <td className="px-3 py-3 border-r border-slate-300 text-slate-600">
                전체 {sortedWithBalance.length}행
              </td>
              <td className="px-4 py-3 border-r border-slate-300 text-slate-900">
                총 결산 누계 (TOTAL)
              </td>
              <td className="px-3 py-3 border-r border-slate-300 text-right font-mono text-emerald-700 text-sm">
                +₩{formatCurrency(totals.totalIncome)}
              </td>
              <td className="px-3 py-3 border-r border-slate-300 text-right font-mono text-rose-700 text-sm">
                -₩{formatCurrency(totals.totalExpense)}
              </td>
              <td
                className={`px-3 py-3 border-r border-slate-300 text-right font-mono text-sm ${
                  totals.netBalance >= 0 ? 'text-indigo-950 font-extrabold' : 'text-rose-700 font-extrabold'
                }`}
              >
                ₩{formatCurrency(totals.netBalance)}
              </td>
              <td className="px-3 py-3 border-r border-slate-300 text-slate-500 font-normal">
                {totals.netBalance >= 0 ? '예산 잔액 정상' : '예산 초과 주의'}
              </td>
              <td className="px-2 py-3 text-center"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Excel Status Bar footer */}
      <div className="bg-slate-100 border-t border-slate-300 px-4 py-2 flex flex-wrap items-center justify-between text-[11px] text-slate-600">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>준비 완료 (READY)</span>
          </span>
          <span>표시 항목: {filteredItems.length}건</span>
        </div>

        <div className="flex items-center gap-6 font-mono text-slate-700">
          <span>평균 수입: ₩{formatCurrency(Math.round(totals.totalIncome / (sortedWithBalance.filter(b => (b.income || 0) > 0).length || 1)))}</span>
          <span>평균 지출: ₩{formatCurrency(Math.round(totals.totalExpense / (sortedWithBalance.filter(b => (b.expense || 0) > 0).length || 1)))}</span>
          <span>합계 잔액: ₩{formatCurrency(totals.netBalance)}</span>
        </div>
      </div>
    </div>
  );
}
