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
      className={`w-full lg:w-[420px] lg:shrink-0 bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden ${
        mobileShowDetail ? 'hidden lg:flex' : 'flex'
      }`}
    >
      {/* List Toolbar: Search & Filters */}
      <div className="p-3 border-b border-[#23262F] bg-[#111215] space-y-2.5">
        {/* Search Input & Quick New Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#616773] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="문서번호, 공문 제목, 수신처 검색..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#1C1E24] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2]"
            />
          </div>
          <button
            type="button"
            onClick={onOpenCreate}
            className="p-1.5 rounded-lg text-[#111215] bg-[#ECEEF2] hover:bg-[#252831] transition cursor-pointer flex items-center justify-center shrink-0 shadow-sm"
            title="새 공문 작성"
            aria-label="새 공문 작성"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1 bg-[#1C1E24] px-2 py-1 rounded-md border border-[#23262F]">
            <Filter className="w-3 h-3 text-[#616773] shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-xs text-[#ECEEF2] focus:outline-hidden cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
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

          <div className="flex items-center gap-1 bg-[#1C1E24] px-2 py-1 rounded-md border border-[#23262F]">
            <Filter className="w-3 h-3 text-[#616773] shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full bg-transparent border-0 text-xs text-[#ECEEF2] focus:outline-hidden cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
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
      <div className="divide-y divide-[#23262F] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
        {documents.length === 0 ? (
          <div className="p-8 text-center text-[#616773] space-y-3 flex flex-col items-center">
            <FileText className="w-8 h-8 mx-auto text-[#353A47]" />
            <p className="text-xs font-medium text-[#9BA1AE]">검색 조건에 일치하는 공문이 없습니다.</p>
            <button
              type="button"
              onClick={onOpenCreate}
              className="p-2 rounded-md text-[#111215] bg-[#ECEEF2] hover:bg-[#252831] transition cursor-pointer inline-flex items-center justify-center"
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
                    ? 'bg-[#1C1E24] border-l-2 border-[#ECEEF2]'
                    : 'hover:bg-[#151518]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#111215] text-[#9BA1AE] border border-[#23262F] shrink-0">
                      {doc.docNumber}
                    </span>
                    <span className="text-[10px] font-semibold text-[#9BA1AE] bg-[#1C1E24] px-1.5 py-0.5 rounded border border-[#23262F] shrink-0">
                      {doc.category}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 shrink-0 ${
                      doc.status === '발송완료'
                        ? 'bg-[#1C1E24] text-[#ECEEF2] border border-[#353A47]'
                        : doc.status === '결재완료'
                        ? 'bg-[#1C1E24] text-[#9BA1AE] border border-[#23262F]'
                        : 'bg-[#141417] text-[#616773] border border-[#23262F]'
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

                <h4 className="text-xs font-bold text-[#ECEEF2] line-clamp-1 mb-1">
                  {doc.title}
                </h4>

                <div className="flex items-center justify-between text-[11px] text-[#616773]">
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
