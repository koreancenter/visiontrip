import React from 'react';
import { Search, Filter, FileText, Plus, CheckCircle, Clock } from 'lucide-react';
import { OfficialDocument } from '../../types';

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
  return (
    <div
      className={`w-full lg:w-[420px] lg:shrink-0 bg-[#121215] rounded-xl border border-[#26262C] flex flex-col overflow-hidden ${
        mobileShowDetail ? 'hidden lg:flex' : 'flex'
      }`}
    >
      {/* List Toolbar: Search & Filters */}
      <div className="p-3 border-b border-[#26262C] bg-[#0E0E11] space-y-2.5">
        {/* Search Input & Quick New Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6E6A62] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="문서번호, 공문 제목, 수신처 검색..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#18181D] border border-[#26262C] rounded-lg text-[#F5F3ED] placeholder-[#6E6A62] focus:outline-hidden focus:ring-1 focus:ring-[#F5F3ED]"
            />
          </div>
          <button
            type="button"
            onClick={onOpenCreate}
            className="p-1.5 rounded-lg text-[#0A0A0B] bg-[#F5F3ED] hover:bg-[#E2DFD7] transition cursor-pointer flex items-center justify-center shrink-0 shadow-sm"
            title="새 공문 작성"
            aria-label="새 공문 작성"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1 bg-[#18181D] px-2 py-1 rounded-md border border-[#26262C]">
            <Filter className="w-3 h-3 text-[#6E6A62] shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-xs text-[#F5F3ED] focus:outline-hidden cursor-pointer [&>option]:bg-[#121215] [&>option]:text-[#F5F3ED]"
            >
              <option value="전체">분류: 전체</option>
              <option value="파견확인서">파견확인서</option>
              <option value="선교협조공문">선교협조공문</option>
              <option value="부모동의서">부모동의서</option>
              <option value="여행자보험">여행자보험</option>
              <option value="비자/입국서류">비자/입국서류</option>
              <option value="기타">기타</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-[#18181D] px-2 py-1 rounded-md border border-[#26262C]">
            <Filter className="w-3 h-3 text-[#6E6A62] shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-xs text-[#F5F3ED] focus:outline-hidden cursor-pointer [&>option]:bg-[#121215] [&>option]:text-[#F5F3ED]"
            >
              <option value="전체">상태: 전체</option>
              <option value="초안">초안</option>
              <option value="결재완료">결재완료</option>
              <option value="발송완료">발송완료</option>
              <option value="회신완료">회신완료</option>
            </select>
          </div>
        </div>
      </div>

      {/* Documents Scrollable List */}
      <div className="divide-y divide-[#26262C] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
        {documents.length === 0 ? (
          <div className="p-8 text-center text-[#6E6A62] space-y-3 flex flex-col items-center">
            <FileText className="w-8 h-8 mx-auto text-[#383842]" />
            <p className="text-xs font-medium text-[#A29E94]">검색 조건에 일치하는 공문이 없습니다.</p>
            <button
              type="button"
              onClick={onOpenCreate}
              className="p-2 rounded-md text-[#0A0A0B] bg-[#F5F3ED] hover:bg-[#E2DFD7] transition cursor-pointer inline-flex items-center justify-center"
              title="새 공문 작성"
              aria-label="새 공문 작성"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        ) : (
          documents.map((doc) => {
            const isSelected = selectedDocId === doc.id;
            return (
              <div
                key={doc.id}
                onClick={() => onSelectDoc(doc)}
                className={`p-3.5 transition cursor-pointer select-none text-left relative ${
                  isSelected
                    ? 'bg-[#18181D] border-l-2 border-[#F5F3ED]'
                    : 'hover:bg-[#151518]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#0E0E11] text-[#A29E94] border border-[#26262C] shrink-0">
                      {doc.docNumber}
                    </span>
                    <span className="text-[10px] font-semibold text-[#A29E94] bg-[#18181D] px-1.5 py-0.5 rounded border border-[#26262C] shrink-0">
                      {doc.category}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 shrink-0 ${
                      doc.status === '발송완료'
                        ? 'bg-[#18181D] text-[#F5F3ED] border border-[#383842]'
                        : doc.status === '결재완료'
                        ? 'bg-[#18181D] text-[#A29E94] border border-[#26262C]'
                        : 'bg-[#141417] text-[#6E6A62] border border-[#26262C]'
                    }`}
                  >
                    {doc.status === '발송완료' ? (
                      <CheckCircle className="w-2.5 h-2.5" />
                    ) : (
                      <Clock className="w-2.5 h-2.5" />
                    )}
                    <span>{doc.status}</span>
                  </span>
                </div>

                <h4 className="text-xs font-bold text-[#F5F3ED] line-clamp-1 mb-1">
                  {doc.title}
                </h4>

                <div className="flex items-center justify-between text-[11px] text-[#6E6A62]">
                  <span className="truncate max-w-[200px]">수신: {doc.recipientName}</span>
                  <span className="font-mono shrink-0">{doc.dispatchDate}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
