import React from 'react';
import { Search, Filter, FileText, Plus, RotateCcw } from 'lucide-react';
import { OfficialDocument } from '../../types';
import { EditorialCategoryBadge } from '../EditorialCategoryBadge';
import { ActionableEmptyState } from '../ActionableEmptyState';
import { useSecurityCamouflage, CamouflageText } from '../../context/SecurityCamouflageContext';

interface DocumentSidebarProps {
  documents: OfficialDocument[];
  totalCount?: number;
  selectedDocId: string;
  onSelectDoc: (doc: OfficialDocument) => void;
  onOpenCreate: () => void;
  onResetFilters?: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  mobileShowDetail: boolean;
  canEdit?: boolean;
}

export const DocumentSidebar: React.FC<DocumentSidebarProps> = ({
  documents,
  totalCount = 0,
  selectedDocId,
  onSelectDoc,
  onOpenCreate,
  onResetFilters,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  mobileShowDetail,
  canEdit = true,
}) => {
  const { mask } = useSecurityCamouflage();

  const renderStatusIndicator = (status: OfficialDocument['status'], inverted: boolean) => {
    const dotColor =
      status === '발송완료'
        ? 'bg-[#15803D] dark:bg-[#6EE7B7]'
        : status === '결재완료'
        ? 'bg-[#1E3A8A] dark:bg-[#93C5FD]'
        : status === '회신완료'
        ? 'bg-accent'
        : 'bg-status-amber';

    return (
      <span
        className={`inline-flex items-center gap-1.5 text-[13px] font-semibold shrink-0 ${
          inverted ? 'text-ink' : 'text-ink-muted'
        }`}
      >
        <span className={`w-2 h-2 rounded-full ${dotColor}`} />
        <span>{status}</span>
      </span>
    );
  };

  return (
    <div
      className={`w-full lg:w-[360px] lg:shrink-0 bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden ${
        mobileShowDetail ? 'hidden lg:flex' : 'flex'
      }`}
    >
      {/* List Toolbar: Search & Filters */}
      <div className="p-4 border-b border-line bg-elevated space-y-3">
        {/* Search Input & Quick New Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="문서번호, 공문 제목, 수신처 검색..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
            />
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="w-10 h-10 rounded-[4px] text-accent-ink bg-accent hover:bg-accent-hover border border-accent dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
              title="새 공문 작성"
              aria-label="새 공문 작성"
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
            </button>
          )}
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-2 gap-2 text-[13px]">
          <div className="flex items-center gap-1.5 bg-surface dark:bg-elevated px-2.5 py-2 rounded-[4px] border border-line-strong">
            <Filter className="w-3.5 h-3.5 text-ink-muted shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-[13px] font-medium text-ink focus:outline-none cursor-pointer"
            >
              <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">분류: 전체</option>
              <option value="파견확인서" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('파견확인서')}</option>
              <option value="선교협조공문" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('선교협조공문')}</option>
              <option value="부모동의서" className="bg-white text-ink dark:bg-surface dark:text-ink">부모동의서</option>
              <option value="여행자보험" className="bg-white text-ink dark:bg-surface dark:text-ink">여행자보험</option>
              <option value="비자/입국서류" className="bg-white text-ink dark:bg-surface dark:text-ink">비자/입국서류</option>
              <option value="기타" className="bg-white text-ink dark:bg-surface dark:text-ink">기타</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-surface dark:bg-elevated px-2.5 py-2 rounded-[4px] border border-line-strong">
            <Filter className="w-3.5 h-3.5 text-ink-muted shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-[13px] font-medium text-ink focus:outline-none cursor-pointer"
            >
              <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">상태: 전체</option>
              <option value="초안" className="bg-white text-ink dark:bg-surface dark:text-ink">초안</option>
              <option value="결재완료" className="bg-white text-ink dark:bg-surface dark:text-ink">결재완료</option>
              <option value="발송완료" className="bg-white text-ink dark:bg-surface dark:text-ink">발송완료</option>
              <option value="회신완료" className="bg-white text-ink dark:bg-surface dark:text-ink">회신완료</option>
            </select>
          </div>
        </div>
      </div>

      {/* Documents Scrollable List */}
      <div className="flex flex-col divide-y divide-line max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
        {documents.length === 0 ? (
          totalCount > 0 && onResetFilters ? (
            <ActionableEmptyState
              compact
              icon={<FileText className="w-5 h-5" />}
              title="일치하는 공문이 없습니다"
              description="검색어 또는 분류·상태 필터를 초기화하거나 새 공문을 작성하세요."
              primaryAction={{
                label: '필터 초기화',
                onClick: onResetFilters,
                icon: <RotateCcw className="w-3.5 h-3.5" />,
              }}
              secondaryAction={
                canEdit
                  ? {
                      label: '새 공문 작성',
                      onClick: onOpenCreate,
                      icon: <Plus className="w-3.5 h-3.5 stroke-[2.25]" />,
                    }
                  : undefined
              }
            />
          ) : (
            <ActionableEmptyState
              compact
              icon={<FileText className="w-5 h-5" />}
              title="등록된 공문이 없습니다"
              description={
                canEdit
                  ? '첫 공문을 작성해 대외 발송 행정 문서를 관리해 보세요.'
                  : '아직 등록된 선교 공문이 없습니다.'
              }
              primaryAction={
                canEdit
                  ? {
                      label: '새 공문 작성',
                      onClick: onOpenCreate,
                      icon: <Plus className="w-3.5 h-3.5 stroke-[2.25]" />,
                    }
                  : undefined
              }
            />
          )
        ) : (
          documents.map((doc) => {
            const isSelected = selectedDocId === doc.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelectDoc(doc)}
                className={`w-full min-h-[54px] px-4 py-3.5 text-left transition cursor-pointer select-none flex items-center ${
                  isSelected
                    ? 'bg-accent-soft dark:bg-elevated text-ink ring-1 ring-inset ring-accent/25 dark:ring-accent/30'
                    : 'bg-surface hover:bg-surface-hover text-ink'
                }`}
              >
                <div className="flex items-center justify-between gap-2.5 w-full">
                  <div className="flex items-center gap-2 truncate min-w-0">
                    <EditorialCategoryBadge category={doc.category} />
                    <CamouflageText
                      as="h4"
                      original={doc.title}
                      className="text-[15px] font-bold truncate text-ink"
                    />
                  </div>

                  {renderStatusIndicator(doc.status, isSelected)}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
