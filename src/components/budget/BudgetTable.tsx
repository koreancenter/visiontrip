import { useState, useMemo, KeyboardEvent } from 'react';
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
  Plus,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { ActionableEmptyState } from '../ActionableEmptyState';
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
  selectedCell?: { rowIdx: number; colKey: string } | null;
  setSelectedCell?: (cell: { rowIdx: number; colKey: string } | null) => void;
  onFocusQuickAdd?: () => void;
  onOpenImport?: () => void;
  canEdit?: boolean;
}

const STANDARD_CATEGORIES = [
  '참가회비',
  '선교후원금',
  '교회지원금',
  '바자회수익',
  '지정후원금',
  '기타수입',
  '항공료',
  '항공/교통',
  '숙소/선교관',
  '보험/안전',
  '식비/다과',
  '사역물품',
  '사역비/헌금',
  '현지사역비',
  '의료/위생',
  '의료/비상',
  '기타지출',
];

export function BudgetTable({
  sortedWithBalance,
  totals,
  onUpdateBudgetItem,
  onDeleteBudgetItem,
  onFocusQuickAdd,
  onOpenImport,
  canEdit = true,
}: BudgetTableProps) {
  const { mask } = useSecurityCamouflage();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [sortOrder, setSortOrder] = useState<'date-desc' | 'date-asc'>('date-desc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<BudgetItem>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Live chronological running balance preview (recalculates immediately while editing a row)
  const liveBalanceMap = useMemo(() => {
    const merged = sortedWithBalance.map((item) =>
      editingId === item.id
        ? {
            ...item,
            date: editForm.date ?? item.date,
            income: Number(editForm.income) || 0,
            expense: Number(editForm.expense) || 0,
          }
        : item
    );

    merged.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.createdAt || a.id).localeCompare(b.createdAt || b.id);
    });

    const map = new Map<string, number>();
    let running = 0;
    for (const row of merged) {
      running += (Number(row.income) || 0) - (Number(row.expense) || 0);
      map.set(row.id, running);
    }
    return map;
  }, [sortedWithBalance, editingId, editForm.date, editForm.income, editForm.expense]);

  // Filtered and Sorted Items
  const filteredItems = useMemo(() => {
    let result = [...sortedWithBalance];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter((b) => {
        const maskedDesc = mask(b.description).toLowerCase();
        const maskedCat = mask(b.category || '').toLowerCase();
        const maskedRemarks = mask(b.remarks || '').toLowerCase();
        return (
          b.description.toLowerCase().includes(q) ||
          maskedDesc.includes(q) ||
          (b.category && b.category.toLowerCase().includes(q)) ||
          maskedCat.includes(q) ||
          b.date.includes(q) ||
          (b.remarks && b.remarks.toLowerCase().includes(q)) ||
          maskedRemarks.includes(q)
        );
      });
    }

    if (typeFilter === 'income') {
      result = result.filter((b) => Number(b.income) > 0);
    } else if (typeFilter === 'expense') {
      result = result.filter((b) => Number(b.expense) > 0);
    }

    if (sortOrder === 'date-asc') {
      result.sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return (a.createdAt || a.id).localeCompare(b.createdAt || b.id);
      });
    } else {
      result.sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || b.id).localeCompare(a.createdAt || a.id);
      });
    }

    return result;
  }, [sortedWithBalance, searchTerm, typeFilter, sortOrder, mask]);

  const isFiltered = searchTerm.trim().length > 0 || typeFilter !== 'all';

  const footerTotals = useMemo(() => {
    if (!isFiltered) return totals;
    const totalIncome = filteredItems.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
    const totalExpense = filteredItems.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
    return {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
    };
  }, [isFiltered, filteredItems, totals]);

  const handleStartEdit = (item: BudgetItem) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditForm({
      date: item.date,
      description: item.description,
      income: Number(item.income) || 0,
      expense: Number(item.expense) || 0,
      category: item.category || (Number(item.income) > 0 ? '선교후원금' : '사역비/헌금'),
      remarks: item.remarks || '',
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleSaveEdit = async (id: string) => {
    if (isSavingEdit) return;
    if (!(editForm.description || '').trim()) return;

    try {
      setIsSavingEdit(true);
      await onUpdateBudgetItem(id, {
        ...editForm,
        description: (editForm.description || '').trim(),
        remarks: (editForm.remarks || '').trim(),
        income: Number(editForm.income) || 0,
        expense: Number(editForm.expense) || 0,
      });
      setEditingId(null);
      setEditForm({});
    } catch (err) {
      console.error('Failed to update budget item:', err);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveEdit(id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await onDeleteBudgetItem(id);
      if (confirmDeleteId === id) setConfirmDeleteId(null);
      if (editingId === id) {
        setEditingId(null);
        setEditForm({});
      }
    } catch (err) {
      console.error('Failed to delete budget item:', err);
    }
  };

  const categoryOptionsForEdit = useMemo(() => {
    const currentCat = editForm.category?.trim();
    if (currentCat && !STANDARD_CATEGORIES.includes(currentCat)) {
      return [currentCat, ...STANDARD_CATEGORIES];
    }
    return STANDARD_CATEGORIES;
  }, [editForm.category]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
  };

  return (
    <div className="bg-surface">
      {/* Search and Filters Toolbar */}
      <div className="p-4 sm:px-6 border-b border-line flex flex-wrap items-center justify-between gap-3 text-[14px]">
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="내역, 항목, 날짜 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-elevated border border-line-strong rounded-[4px] text-[14px] text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                title="검색어 지우기"
                aria-label="검색어 지우기"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Icon Buttons per RULE[AGENTS_md] */}
          <div className="inline-flex rounded-[4px] border border-line-strong bg-elevated p-0.5">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`p-1.5 rounded-[3px] transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'all'
                  ? 'bg-accent text-accent-ink'
                  : 'text-ink-secondary hover:text-ink'
              }`}
              title="전체 전표 보기"
              aria-label="전체 전표 보기"
            >
              <Layers className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('income')}
              className={`p-1.5 rounded-[3px] transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'income'
                  ? 'bg-accent text-accent-ink'
                  : 'text-ink-secondary hover:text-[#15803D] dark:hover:text-[#6EE7B7]'
              }`}
              title="수입 전표만 보기"
              aria-label="수입 전표만 보기"
            >
              <TrendingUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('expense')}
              className={`p-1.5 rounded-[3px] transition cursor-pointer flex items-center justify-center ${
                typeFilter === 'expense'
                  ? 'bg-accent text-accent-ink'
                  : 'text-ink-secondary hover:text-[#B91C1C] dark:hover:text-[#FCA5A5]'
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
          <span className="text-[13px] font-bold text-ink-secondary font-mono tabular-nums hidden sm:inline">
            총 {filteredItems.length}건
          </span>
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'date-asc' ? 'date-desc' : 'date-asc'))}
            className="w-9 h-9 bg-elevated border border-line-strong hover:border-accent hover:bg-surface-hover-strong rounded-[4px] text-ink transition cursor-pointer flex items-center justify-center"
            title={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
            aria-label={sortOrder === 'date-asc' ? '날짜 오름차순 (과거순)' : '날짜 내림차순 (최신순)'}
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. Mobile Feed Cards View (Visible on small screens: md:hidden) */}
      <div className="block md:hidden divide-y divide-line">
        {sortedWithBalance.length === 0 ? (
          <ActionableEmptyState
            compact
            icon={<FileSpreadsheet className="w-5 h-5" />}
            title={mask('등록된 선교 재정 내역이 없습니다')}
            description={
              canEdit
                ? mask('회비·후원금 수입 및 항공·숙소·사역물품 지출 전표를 등록하거나 엑셀/CSV 파일로 일괄 업로드하세요.')
                : mask('아직 등록된 선교 재정 내역이 없습니다.')
            }
            primaryAction={
              canEdit
                ? {
                    label: '첫 재정 내역 등록',
                    onClick: () => onFocusQuickAdd?.(),
                    icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                  }
                : undefined
            }
            secondaryAction={
              canEdit && onOpenImport
                ? {
                    label: '엑셀/CSV 일괄 업로드',
                    onClick: onOpenImport,
                    icon: <Upload className="w-4 h-4" />,
                  }
                : undefined
            }
          />
        ) : filteredItems.length === 0 ? (
          <ActionableEmptyState
            compact
            icon={<FileSpreadsheet className="w-5 h-5" />}
            title="검색 조건에 맞는 전표가 없습니다"
            description="검색어나 수입/지출 필터를 초기화하여 전체 장부를 다시 확인하세요."
            primaryAction={{
              label: '검색/필터 초기화',
              onClick: handleResetFilters,
              icon: <RotateCcw className="w-4 h-4" />,
            }}
            secondaryAction={
              onOpenImport
                ? {
                    label: '엑셀/CSV 일괄 업로드',
                    onClick: onOpenImport,
                    icon: <Upload className="w-4 h-4" />,
                  }
                : undefined
            }
          />
        ) : (
          filteredItems.map((item) => {
            const isEditing = editingId === item.id;
            const isIncome = Number(item.income) > 0;
            const amount = isIncome ? item.income : item.expense;
            const liveBal = liveBalanceMap.get(item.id) ?? item.calculatedBalance ?? item.balance ?? 0;

            if (isEditing) {
              const isIncomeEdit = Number(editForm.income) > 0 && Number(editForm.expense || 0) === 0;
              const isExpenseEdit = Number(editForm.expense) > 0 && Number(editForm.income || 0) === 0;

              return (
                <div key={item.id} className="p-4 bg-accent-soft dark:bg-highlight-soft space-y-2.5 text-[14px] ring-1 ring-inset ring-accent/25 dark:ring-accent/30">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={editForm.date || ''}
                      onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                      className="w-full px-2.5 py-2 bg-white dark:bg-canvas border border-line-strong rounded-[4px] font-mono tabular-nums text-[13px] text-ink"
                      aria-label="일자 수정"
                    />
                    <select
                      value={editForm.category || ''}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      className="w-full px-2.5 py-2 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[13px] font-medium text-ink"
                      aria-label="항목 수정"
                    >
                      {categoryOptionsForEdit.map((cat) => (
                        <option key={cat} value={cat} className="bg-white text-ink dark:bg-surface dark:text-ink">
                          {mask(cat)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    onKeyDown={(e) => handleEditKeyDown(e, item.id)}
                    placeholder="내역"
                    className="w-full px-2.5 py-2 bg-white dark:bg-canvas border border-line-strong rounded-[4px] font-semibold text-[14px] text-ink"
                    aria-label="내역 수정"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={isExpenseEdit ? '' : editForm.income || ''}
                      disabled={isExpenseEdit}
                      placeholder={isExpenseEdit ? '지출 항목' : '수입 (₩)'}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          income: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full px-2.5 py-2 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-right font-mono tabular-nums font-bold text-[#15803D] dark:text-[#6EE7B7] disabled:bg-[#F1F5F9] dark:disabled:bg-sub disabled:border-line dark:disabled:border-line disabled:text-ink-muted dark:disabled:text-ink-muted"
                      aria-label="수입 금액 수정"
                    />
                    <input
                      type="number"
                      min={0}
                      value={isIncomeEdit ? '' : editForm.expense || ''}
                      disabled={isIncomeEdit}
                      placeholder={isIncomeEdit ? '수입 항목' : '지출 (₩)'}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          expense: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full px-2.5 py-2 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-right font-mono tabular-nums font-bold text-[#B91C1C] dark:text-[#FCA5A5] disabled:bg-[#F1F5F9] dark:disabled:bg-sub disabled:border-line dark:disabled:border-line disabled:text-ink-muted dark:disabled:text-ink-muted"
                      aria-label="지출 금액 수정"
                    />
                  </div>
                  <input
                    type="text"
                    value={editForm.remarks || ''}
                    onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                    onKeyDown={(e) => handleEditKeyDown(e, item.id)}
                    placeholder="비고"
                    className="w-full px-2.5 py-2 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[13px] text-ink"
                    aria-label="비고 수정"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[13px] font-mono tabular-nums font-bold text-accent">
                      예상 잔액 ₩{formatCurrency(liveBal)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        disabled={isSavingEdit}
                        className="p-2 bg-accent hover:bg-accent-hover text-accent-ink rounded-[4px] cursor-pointer"
                        title="수정 저장"
                        aria-label="수정 저장"
                      >
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="p-2 bg-surface dark:bg-elevated hover:bg-surface-hover-strong border border-line-strong rounded-[4px] text-ink cursor-pointer"
                        title="수정 취소"
                        aria-label="수정 취소"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 hover:bg-surface-hover transition flex items-start justify-between gap-3 text-[15px]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5 text-ink-secondary text-[13px]">
                    <span className="font-mono tabular-nums font-semibold text-ink-muted">
                      {item.date}
                    </span>
                    <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink">
                      |
                    </span>
                    <span className="font-bold text-accent">
                      {mask(item.category) || (isIncome ? '수입' : '지출')}
                    </span>
                  </div>

                  <p className="font-bold text-ink text-[15px] leading-snug break-keep">
                    {mask(item.description)}
                  </p>
                  {item.remarks && (
                    <p className="text-[13px] text-ink-secondary mt-1 leading-snug break-keep">
                      {mask(item.remarks)}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-mono tabular-nums font-extrabold text-[16px] ${
                      isIncome ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {isIncome ? `+₩${formatCurrency(amount)}` : `-₩${formatCurrency(amount)}`}
                  </p>
                  <p className="text-[13px] text-ink-secondary font-mono tabular-nums mt-1">
                    잔액 ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                  </p>

                  {canEdit && (
                    <div className="flex items-center justify-end gap-1 mt-2">
                      {confirmDeleteId === item.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(item.id)}
                            className="p-1.5 rounded-[4px] bg-[#B91C1C] text-white dark:bg-[#FCA5A5] dark:text-accent-ink transition cursor-pointer"
                            title="삭제 확인"
                            aria-label="삭제 확인"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="p-1.5 rounded-[4px] border border-line-strong text-ink-secondary hover:text-ink transition cursor-pointer"
                            title="삭제 취소"
                            aria-label="삭제 취소"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            className="p-1.5 rounded-[4px] text-ink-secondary hover:text-ink hover:bg-surface-hover-strong transition cursor-pointer"
                            title="전표 수정"
                            aria-label="전표 수정"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="p-1.5 rounded-[4px] text-ink-secondary hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#271517] transition cursor-pointer"
                            title="전표 삭제"
                            aria-label="전표 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 2. Desktop Accounting Ledger Table (Visible on md and up: hidden md:block) */}
      {filteredItems.length === 0 ? (
        <div className="hidden md:block bg-surface border-b border-line">
          {sortedWithBalance.length === 0 ? (
            <ActionableEmptyState
              icon={<FileSpreadsheet className="w-6 h-6" />}
              title={mask('등록된 선교 재정 내역이 없습니다')}
              description={
                canEdit
                  ? mask('참가 회비·선교 후원금 수입과 항공·숙소·사역물품 지출 전표를 상단 빠른 입력줄에서 등록하거나 엑셀/CSV 파일로 한 번에 업로드하세요.')
                  : mask('아직 등록된 선교 재정 내역이 없습니다.')
              }
              primaryAction={
                canEdit
                  ? {
                      label: '첫 재정 내역 등록',
                      onClick: () => onFocusQuickAdd?.(),
                      icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                    }
                  : undefined
              }
              secondaryAction={
                canEdit && onOpenImport
                  ? {
                      label: '엑셀/CSV 일괄 업로드',
                      onClick: onOpenImport,
                      icon: <Upload className="w-4 h-4" />,
                    }
                  : undefined
              }
            />
          ) : (
            <ActionableEmptyState
              icon={<FileSpreadsheet className="w-6 h-6" />}
              title="검색 조건에 맞는 예산 내역이 없습니다"
              description="입력하신 검색어나 수입/지출 필터 조건과 일치하는 전표가 없습니다. 필터를 초기화해 주세요."
              primaryAction={{
                label: '검색/필터 초기화',
                onClick: handleResetFilters,
                icon: <RotateCcw className="w-4 h-4" />,
              }}
              secondaryAction={
                onOpenImport
                  ? {
                      label: '엑셀/CSV 일괄 업로드',
                      onClick: onOpenImport,
                      icon: <Upload className="w-4 h-4" />,
                    }
                  : undefined
              }
            />
          )}
        </div>
      ) : (
        <div className="hidden md:block max-h-[600px] overflow-auto custom-scrollbar">
          <table className="table-fixed w-full min-w-[1160px] text-left border-separate border-spacing-0 select-text text-[14px]">
            <thead>
              <tr className="bg-elevated text-ink font-extrabold text-[13px]">
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-12 px-2 py-3.5 text-center text-ink-muted">
                  #
                </th>
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-28 px-2 py-3.5 text-center">
                  일자
                </th>
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-32 px-3 py-3.5 text-left">
                  항목
                </th>
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-[28%] min-w-[240px] px-3 py-3.5 text-left">
                  내역
                </th>
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-32 px-3 py-3.5 text-right tabular-nums font-mono text-[#15803D] dark:text-[#6EE7B7]">
                  수입 (₩)
                </th>
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-32 px-3 py-3.5 text-right tabular-nums font-mono text-[#B91C1C] dark:text-[#FCA5A5]">
                  지출 (₩)
                </th>
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-32 px-3 py-3.5 text-right tabular-nums font-mono text-ink">
                  잔액 (₩)
                </th>
                <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-[20%] min-w-[180px] px-3 py-3.5 text-left">
                  비고
                </th>
                {canEdit && (
                  <th className="sticky top-0 z-10 bg-elevated border-b border-line-strong w-24 px-2 py-3.5 text-center">
                    관리
                  </th>
                )}
              </tr>
            </thead>

            <tbody>
              {filteredItems.map((item, rowIdx) => {
                const isEditing = editingId === item.id;
                const liveBalance =
                  liveBalanceMap.get(item.id) ?? item.calculatedBalance ?? item.balance ?? 0;

                if (isEditing) {
                  const isIncomeEdit =
                    Number(editForm.income || 0) > 0 && Number(editForm.expense || 0) === 0;
                  const isExpenseEdit =
                    Number(editForm.expense || 0) > 0 && Number(editForm.income || 0) === 0;

                  return (
                    <tr key={item.id} className="bg-accent-soft dark:bg-highlight-soft">
                      {/* Cell 1: # */}
                      <td className="w-12 px-2 py-3 text-center text-accent font-mono tabular-nums font-bold text-[13px] border-b border-accent dark:border-b-accent align-middle">
                        {rowIdx + 1}
                      </td>

                      {/* Cell 2: 일자 */}
                      <td className="w-28 px-1.5 py-2.5 text-center border-b border-accent dark:border-b-accent align-middle">
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="w-full min-w-0 px-1.5 py-1.5 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[12px] text-ink font-mono tabular-nums"
                          aria-label="일자 수정"
                        />
                      </td>

                      {/* Cell 3: 항목 */}
                      <td className="w-32 px-2 py-2.5 text-left border-b border-accent dark:border-b-accent align-middle">
                        <select
                          value={editForm.category || ''}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                          className="w-full min-w-0 px-1.5 py-1.5 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[13px] text-ink font-medium cursor-pointer"
                          aria-label="항목 수정"
                        >
                          {categoryOptionsForEdit.map((cat) => (
                            <option key={cat} value={cat} className="bg-white text-ink dark:bg-surface dark:text-ink">
                              {mask(cat)}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Cell 4: 내역 */}
                      <td className="w-[28%] min-w-[240px] px-2 py-2.5 text-left border-b border-accent dark:border-b-accent align-middle">
                        <input
                          type="text"
                          value={editForm.description || ''}
                          onChange={(e) =>
                            setEditForm({ ...editForm, description: e.target.value })
                          }
                          onKeyDown={(e) => handleEditKeyDown(e, item.id)}
                          className="w-full min-w-0 px-2.5 py-1.5 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[14px] font-semibold text-ink"
                          aria-label="내역 수정"
                        />
                      </td>

                      {/* Cell 5: 수입 (₩) */}
                      <td className="w-32 px-2 py-2.5 text-right border-b border-accent dark:border-b-accent align-middle">
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={isExpenseEdit ? '' : editForm.income || ''}
                          disabled={isExpenseEdit}
                          placeholder={isExpenseEdit ? '-' : '0'}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              income: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          onKeyDown={(e) => handleEditKeyDown(e, item.id)}
                          className="w-full min-w-0 px-2 py-1.5 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[13px] text-[#15803D] dark:text-[#6EE7B7] font-bold font-mono tabular-nums text-right disabled:bg-[#F1F5F9] dark:disabled:bg-sub disabled:border-line dark:disabled:border-line disabled:text-ink-muted dark:disabled:text-ink-muted disabled:cursor-not-allowed"
                          aria-label="수입 금액 수정"
                        />
                      </td>

                      {/* Cell 6: 지출 (₩) */}
                      <td className="w-32 px-2 py-2.5 text-right border-b border-accent dark:border-b-accent align-middle">
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={isIncomeEdit ? '' : editForm.expense || ''}
                          disabled={isIncomeEdit}
                          placeholder={isIncomeEdit ? '-' : '0'}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              expense: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          onKeyDown={(e) => handleEditKeyDown(e, item.id)}
                          className="w-full min-w-0 px-2 py-1.5 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[13px] text-[#B91C1C] dark:text-[#FCA5A5] font-bold font-mono tabular-nums text-right disabled:bg-[#F1F5F9] dark:disabled:bg-sub disabled:border-line dark:disabled:border-line disabled:text-ink-muted dark:disabled:text-ink-muted disabled:cursor-not-allowed"
                          aria-label="지출 금액 수정"
                        />
                      </td>

                      {/* Cell 7: 잔액 (₩) Live-calculated preview */}
                      <td className="w-32 px-3 py-3 text-right font-mono tabular-nums font-extrabold text-accent text-[14px] whitespace-nowrap border-b border-accent dark:border-b-accent align-middle">
                        ₩{formatCurrency(liveBalance)}
                      </td>

                      {/* Cell 8: 비고 */}
                      <td className="w-[20%] min-w-[180px] px-2 py-2.5 text-left border-b border-accent dark:border-b-accent align-middle">
                        <input
                          type="text"
                          value={editForm.remarks || ''}
                          onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                          onKeyDown={(e) => handleEditKeyDown(e, item.id)}
                          className="w-full min-w-0 px-2.5 py-1.5 bg-white dark:bg-canvas border border-line-strong rounded-[4px] text-[13px] text-ink"
                          aria-label="비고 수정"
                        />
                      </td>

                      {/* Cell 9: 관리 */}
                      <td className="w-24 px-2 py-2.5 text-center border-b border-accent dark:border-b-accent align-middle">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            disabled={isSavingEdit}
                            className="p-1.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer disabled:opacity-50"
                            title="수정사항 저장"
                            aria-label="수정사항 저장"
                          >
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="p-1.5 rounded-[4px] bg-surface dark:bg-elevated hover:bg-surface-hover-strong border border-line-strong text-ink transition cursor-pointer"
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
                  <tr key={item.id} className="hover:bg-surface-hover transition">
                    {/* Cell 1: # */}
                    <td className="w-12 px-2 py-3.5 text-center text-ink-muted font-mono tabular-nums text-[13px] border-b border-line dark:border-b-line align-middle">
                      {rowIdx + 1}
                    </td>

                    {/* Cell 2: 일자 */}
                    <td className="w-28 px-2 py-3.5 text-center font-mono tabular-nums text-ink-secondary font-medium text-[13px] whitespace-nowrap border-b border-line dark:border-b-line align-middle">
                      {item.date}
                    </td>

                    {/* Cell 3: 항목 */}
                    <td className="w-32 px-3 py-3.5 text-left text-accent font-semibold text-[14px] leading-snug break-keep border-b border-line dark:border-b-line align-middle">
                      {mask(item.category) || (Number(item.income) > 0 ? '수입' : '지출')}
                    </td>

                    {/* Cell 4: 내역 */}
                    <td className="w-[28%] min-w-[240px] px-3 py-3.5 text-left font-bold text-ink text-[14px] leading-snug break-keep border-b border-line dark:border-b-line align-middle">
                      {mask(item.description)}
                    </td>

                    {/* Cell 5: 수입 (₩) */}
                    <td className="w-32 px-3 py-3.5 text-right font-mono tabular-nums font-bold text-[#15803D] dark:text-[#6EE7B7] text-[14px] whitespace-nowrap border-b border-line dark:border-b-line align-middle">
                      {item.income ? `+₩${formatCurrency(item.income)}` : '-'}
                    </td>

                    {/* Cell 6: 지출 (₩) */}
                    <td className="w-32 px-3 py-3.5 text-right font-mono tabular-nums font-bold text-[#B91C1C] dark:text-[#FCA5A5] text-[14px] whitespace-nowrap border-b border-line dark:border-b-line align-middle">
                      {item.expense ? `-₩${formatCurrency(item.expense)}` : '-'}
                    </td>

                    {/* Cell 7: 잔액 (₩) */}
                    <td className="w-32 px-3 py-3.5 text-right font-mono tabular-nums font-extrabold text-ink text-[14px] whitespace-nowrap border-b border-line dark:border-b-line align-middle">
                      ₩{formatCurrency(item.calculatedBalance ?? item.balance ?? 0)}
                    </td>

                    {/* Cell 8: 비고 */}
                    <td className="w-[20%] min-w-[180px] px-3 py-3.5 text-left text-ink-secondary text-[13px] leading-snug break-keep border-b border-line dark:border-b-line align-middle">
                      {item.remarks ? mask(item.remarks) : '-'}
                    </td>

                    {/* Cell 9: 관리 */}
                    {canEdit && (
                      <td className="w-24 px-2 py-3.5 text-center border-b border-line dark:border-b-line align-middle">
                        <div className="flex items-center justify-center gap-1">
                          {confirmDeleteId === item.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(item.id)}
                                className="p-1.5 rounded-[4px] bg-[#B91C1C] text-white dark:bg-[#FCA5A5] dark:text-accent-ink hover:opacity-90 transition cursor-pointer"
                                title="삭제 확인"
                                aria-label="삭제 확인"
                              >
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="p-1.5 rounded-[4px] border border-line-strong bg-surface dark:bg-elevated text-ink-secondary hover:text-ink transition cursor-pointer"
                                title="삭제 취소"
                                aria-label="삭제 취소"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(item)}
                                className="p-1.5 rounded-[4px] text-ink-secondary hover:text-ink hover:bg-surface-hover-strong transition cursor-pointer"
                                title="수정"
                                aria-label="수정"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-1.5 rounded-[4px] text-ink-secondary hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#271517] transition cursor-pointer"
                                title="삭제"
                                aria-label="삭제"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>

            {/* Table Summary Footer */}
            {filteredItems.length > 0 && (
              <tfoot>
                <tr className="bg-elevated font-extrabold text-ink text-[14px]">
                  <td
                    colSpan={4}
                    className="px-3 py-4 text-right text-ink-secondary border-t border-t-[#CBD5E1] dark:border-t-line-strong border-b border-b-[#E2E8F0] dark:border-b-line"
                  >
                    {isFiltered ? '검색 합계 (Filtered Total)' : '합계 (Total)'}
                  </td>
                  <td className="w-32 px-3 py-4 text-right font-mono tabular-nums text-[#15803D] dark:text-[#6EE7B7] whitespace-nowrap border-t border-t-[#CBD5E1] dark:border-t-line-strong border-b border-b-[#E2E8F0] dark:border-b-line">
                    +₩{formatCurrency(footerTotals.totalIncome)}
                  </td>
                  <td className="w-32 px-3 py-4 text-right font-mono tabular-nums text-[#B91C1C] dark:text-[#FCA5A5] whitespace-nowrap border-t border-t-[#CBD5E1] dark:border-t-line-strong border-b border-b-[#E2E8F0] dark:border-b-line">
                    -₩{formatCurrency(footerTotals.totalExpense)}
                  </td>
                  <td className="w-32 px-3 py-4 text-right font-mono tabular-nums text-accent bg-accent-soft dark:bg-elevated whitespace-nowrap border-t border-t-accent border-b border-b-[#E2E8F0] dark:border-b-line">
                    ₩{formatCurrency(footerTotals.netBalance)}
                  </td>
                  <td
                    colSpan={canEdit ? 2 : 1}
                    className="px-3 py-4 text-ink-muted font-semibold text-[13px] font-mono tabular-nums border-t border-t-[#CBD5E1] dark:border-t-line-strong border-b border-b-[#E2E8F0] dark:border-b-line"
                  >
                    총 {filteredItems.length}건 집계
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
}
