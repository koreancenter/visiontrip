import { useState } from 'react';
import {
  LayoutDashboard,
  CheckCircle2,
  Compass,
  Plus,
  X,
  Search,
} from 'lucide-react';
import { ProjectWithStats } from '../services/api';

interface ProjectSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectWithStats[];
  activeProjectId: string;
  onActivateProject: (id: string) => Promise<void>;
  onOpenCreateProject?: () => void;
  onNavigateToDashboard?: () => void;
  // Kept for backward compatibility
  onNavigateToProjectsTab?: () => void;
}

export function ProjectSelectorModal({
  isOpen,
  onClose,
  projects = [],
  activeProjectId,
  onActivateProject,
  onOpenCreateProject,
  onNavigateToDashboard,
  onNavigateToProjectsTab,
}: ProjectSelectorModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isActivatingId, setIsActivatingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filtered = projects.filter((p) =>
    !searchTerm.trim() ||
    (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.destination || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.country || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = async (id: string) => {
    try {
      if (id !== activeProjectId) {
        setIsActivatingId(id);
        await onActivateProject(id);
      }
      if (onNavigateToDashboard) {
        onNavigateToDashboard();
      } else if (onNavigateToProjectsTab) {
        onNavigateToProjectsTab();
      }
      onClose();
    } finally {
      setIsActivatingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#16181D] rounded-2xl border border-[#23262F] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh] shadow-2xl">
        {/* Header - Pure Typography Title without Left Icon */}
        <div className="px-5 py-4 bg-[#131417] border-b border-[#23262F] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-sm text-[#ECEEF2] tracking-tight">비전트립 사역 프로젝트 선택</h3>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenCreateProject && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCreateProject();
                }}
                className="w-7 h-7 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                title="새 비전트립 프로젝트 등록"
                aria-label="새 비전트립 프로젝트 등록"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onNavigateToDashboard) onNavigateToDashboard();
                else if (onNavigateToProjectsTab) onNavigateToProjectsTab();
              }}
              className="w-7 h-7 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
              title="사역 대시보드로 이동"
              aria-label="사역 대시보드로 이동"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-lg text-[#616773] hover:text-[#ECEEF2] hover:bg-white/[0.05] transition cursor-pointer flex items-center justify-center"
              title="닫기"
              aria-label="닫기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-[#23262F] bg-[#131417] shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#616773]" />
            <input
              type="text"
              placeholder="프로젝트명, 사역지 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
            />
          </div>
        </div>

        {/* Projects List */}
        <div className="p-3 space-y-2 overflow-y-auto flex-1 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#616773]">
              일치하는 비전트립 프로젝트가 없습니다.
            </div>
          ) : (
            filtered.map((project) => {
              const isActive = project.id === activeProjectId;
              return (
                <div
                  key={project.id}
                  onClick={() => handleSelect(project.id)}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-[#1C1E24] border-[#4A5062] ring-1 ring-[#4A5062]/30 shadow-xs'
                      : 'bg-[#131417] hover:bg-[#1C1E24] border-[#23262F]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#ECEEF2]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          현재 활성
                        </span>
                      )}
                      {isActive && <span className="text-[#2D313C]">·</span>}
                      <span className="text-[11px] font-medium text-[#9BA1AE]">
                        {project.country}
                      </span>
                      <span className="text-[#2D313C]">·</span>
                      <span className="text-[11px] text-[#616773]">
                        {project.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-[#ECEEF2] truncate tracking-tight">
                      {project.name}
                    </h4>

                    {/* Pure Typography Metas without Icons */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#9BA1AE] mt-1">
                      <span className="text-[#ECEEF2] font-medium truncate">
                        {project.destination}
                      </span>
                      <span className="text-[#2D313C]">·</span>
                      <span className="font-mono tabular-nums">
                        {project.startDate} ~ {project.endDate}
                      </span>
                      <span className="text-[#2D313C]">·</span>
                      <span className="font-mono tabular-nums">
                        {project.stats?.confirmedAttendees || 0}/{project.targetAttendeesCount || 15}명
                      </span>
                    </div>
                  </div>

                  {/* Action Indicator: Icon-Only per RULE[AGENTS_md] */}
                  <div className="shrink-0">
                    {isActive ? (
                      <span className="w-7 h-7 rounded-lg bg-[#252831] text-[#ECEEF2] flex items-center justify-center border border-[#3A404F]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(project.id);
                        }}
                        disabled={isActivatingId === project.id}
                        className="w-7 h-7 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                        title="이 프로젝트 대시보드 열기"
                        aria-label="이 프로젝트 대시보드 열기"
                      >
                        <Compass className={`w-3.5 h-3.5 ${isActivatingId === project.id ? 'animate-spin' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-[#131417] border-t border-[#23262F] flex items-center justify-between text-xs text-[#9BA1AE] shrink-0">
          <span>총 <strong className="font-mono tabular-nums text-[#ECEEF2]">{projects.length}</strong>개 프로젝트</span>
          <div className="flex items-center gap-1.5">
            {onOpenCreateProject && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCreateProject();
                }}
                className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                title="새 비전트립 프로젝트 등록"
                aria-label="새 비전트립 프로젝트 등록"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
              title="닫기"
              aria-label="닫기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
