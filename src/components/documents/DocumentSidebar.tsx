import React from 'react';
import { Search, Filter, FileText, Plus } from 'lucide-react';
import { OfficialDocument } from '../../types';
import { EditorialCategoryBadge } from '../EditorialCategoryBadge';
import { useSecurityCamouflage, CamouflageText } from '../../context/SecurityCamouflageContext';

interface DocumentSidebarProps {
  documents: OfficialDocument[];
  selectedDocId: string;
  onSelectDoc: (doc: OfficialDocument) => void;
  onOpenCreate: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  mobileShowDetail: boolean;
}

export const DocumentSidebar: React.FC<DocumentSidebarProps> = ({
  documents,
  selectedDocId,
  onSelectDoc,
  onOpenCreate,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  mobileShowDetail,
}) => {
  const { mask } = useSecurityCamouflage();

  const renderStatusIndicator = (status: OfficialDocument['status'], inverted: boolean) => {
    const dotColor =
      status === '발송완료'
        ? 'bg-[#6EE7B7]'
        : status === '결재완료'
        ? 'bg-[#93C5FD]'
        : status === '회신완료'
        ? inverted
          ? 'bg-[#E2C38B]'
          : 'bg-[#E2C38B]'
        : 'bg-[#FCD34D]';

    return (
      <span
        className={`inline-flex items-center gap-1.5 text-[13px] font-semibold shrink-0 ${
          inverted ? 'text-[#F7F4ED]' : 'text-[#948E82]'
        }`}
      >
        <span className={`w-2 h-2 rounded-full ${dotColor}`} />
        <span>{status}</span>
      </span>
    );
  };

  return (
    <div
      className={`w-full lg:w-[360px] lg:shrink-0 bg-[#261C1A] rounded-[6px] border border-[#F7F4ED]/16 border-t-2 border-t-[#E2C38B]/80 flex flex-col overflow-hidden ${
        mobileShowDetail ? 'hidden lg:flex' : 'flex'
      }`}
    >
      {/* List Toolbar: Search & Filters */}
      <div className="p-4 border-b border-[#F7F4ED]/14 bg-[#211715] space-y-3">
        {/* Search Input & Quick New Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#948E82] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="문서번호, 공문 제목, 수신처 검색..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-[#302422] border border-[#F7F4ED]/18 rounded-[4px] text-[#F7F4ED] placeholder-[#948E82] focus:outline-none focus:border-[#E2C38B]"
            />
          </div>
          <button
            type="button"
            onClick={onOpenCreate}
            className="w-10 h-10 rounded-[4px] text-[#1A1110] bg-[#F7F4ED] hover:bg-[#FFFFFF] border border-[#F7F4ED] transition cursor-pointer flex items-center justify-center shrink-0"
            title="새 공문 작성"
            aria-label="새 공문 작성"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
          </button>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-2 gap-2 text-[13px]">
          <div className="flex items-center gap-1.5 bg-[#302422] px-2.5 py-2 rounded-[4px] border border-[#F7F4ED]/16">
            <Filter className="w-3.5 h-3.5 text-[#948E82] shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-[13px] font-medium text-[#F7F4ED] focus:outline-none cursor-pointer"
            >
              <option value="전체" className="bg-[#261C1A]">분류: 전체</option>
              <option value="파견확인서" className="bg-[#261C1A]">{mask('파견확인서')}</option>
              <option value="선교협조공문" className="bg-[#261C1A]">{mask('선교협조공문')}</option>
              <option value="부모동의서" className="bg-[#261C1A]">부모동의서</option>
              <option value="여행자보험" className="bg-[#261C1A]">여행자보험</option>
              <option value="비자/입국서류" className="bg-[#261C1A]">비자/입국서류</option>
              <option value="기타" className="bg-[#261C1A]">기타</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-[#302422] px-2.5 py-2 rounded-[4px] border border-[#F7F4ED]/16">
            <Filter className="w-3.5 h-3.5 text-[#948E82] shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-[13px] font-medium text-[#F7F4ED] focus:outline-none cursor-pointer"
            >
              <option value="전체" className="bg-[#261C1A]">상태: 전체</option>
              <option value="초안" className="bg-[#261C1A]">초안</option>
              <option value="결재완료" className="bg-[#261C1A]">결재완료</option>
              <option value="발송완료" className="bg-[#261C1A]">발송완료</option>
              <option value="회신완료" className="bg-[#261C1A]">회신완료</option>
            </select>
          </div>
        </div>
      </div>

      {/* Documents Scrollable List */}
      <div className="flex flex-col divide-y divide-[#F7F4ED]/10 max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
        {documents.length === 0 ? (
          <div className="p-10 text-center text-[#948E82] space-y-3 flex flex-col items-center">
            <FileText className="w-9 h-9 mx-auto text-[#948E82]/50" />
            <p className="text-[15px] font-semibold text-[#C7C1B5]">검색 조건에 일치하는 공문이 없습니다.</p>
            <button
              type="button"
              onClick={onOpenCreate}
              className="w-9 h-9 rounded-[4px] text-[#1A1110] bg-[#F7F4ED] hover:bg-[#FFFFFF] border border-[#F7F4ED] transition cursor-pointer inline-flex items-center justify-center"
              title="새 공문 작성"
              aria-label="새 공문 작성"
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
            </button>
          </div>
        ) : (
          documents.map((doc) => {
            const isSelected = selectedDocId === doc.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelectDoc(doc)}
                className={`w-full min-h-[54px] px-4 py-3.5 text-left transition cursor-pointer select-none flex items-center border-l-4 ${
                  isSelected
                    ? 'border-l-[#E2C38B] bg-[#302422] text-[#F7F4ED]'
                    : 'border-l-transparent bg-[#261C1A] hover:bg-[#302422]/60 text-[#F7F4ED]'
                }`}
              >
                <div className="flex items-center justify-between gap-2.5 w-full">
                  <div className="flex items-center gap-2 truncate min-w-0">
                    <EditorialCategoryBadge category={doc.category} />
                    <CamouflageText
                      as="h4"
                      original={doc.title}
                      className="text-[15px] font-bold truncate text-[#F7F4ED]"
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
