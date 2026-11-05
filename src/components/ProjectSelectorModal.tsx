import { useState } from 'react';
import {
  FolderKanban,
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
  onOpenCreateProject: () => void;
  onNavigateToProjectsTab: () => void;
}

export function ProjectSelectorModal({
  isOpen,
  onClose,
  projects,
  activeProjectId,
  onActivateProject,
  onOpenCreateProject,
  onNavigateToProjectsTab,
}: ProjectSelectorModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isActivatingId, setIsActivatingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filtered = projects.filter((p) =>
    !searchTerm.trim() ||
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = async (id: string) => {
    if (id === activeProjectId) {
      onClose();
      return;
    }
    try {
      setIsActivatingId(id);
      await onActivateProject(id);
      onClose();
    } finally {
      setIsActivatingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#09090B] rounded-2xl border border-[#18181B] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header - Pure Typography Title without Left Icon */}
        <div className="px-5 py-4 bg-white/[0.02] border-b border-[#18181B] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-sm text-[#FAFAFA] tracking-tight">비전트립 프로젝트 전환</h3>
            <p className="text-[11px] text-[#A1A1AA] mt-0.5 font-normal">작업할 사역 프로젝트를 선택하거나 신규 등록합니다</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreateProject();
              }}
              className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
              title="새 비전트립 프로젝트 등록"
              aria-label="새 비전트립 프로젝트 등록"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateToProjectsTab();
              }}
              className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
              title="프로젝트 전체 관리 화면으로 이동"
              aria-label="프로젝트 전체 관리 화면으로 이동"
            >
              <FolderKanban className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#52525B] hover:text-[#FAFAFA] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
              title="닫기"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-[#18181B] bg-white/[0.01] shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]" />
            <input
              type="text"
              placeholder="프로젝트명, 사역지 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white/[0.02] border border-[#18181B] rounded-lg text-xs text-[#FAFAFA] placeholder:text-[#52525B] focus:outline-hidden focus:border-[#E4E4E7]"
            />
          </div>
        </div>

        {/* Projects List */}
        <div className="p-3 space-y-2 overflow-y-auto flex-1 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#52525B]">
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
                      ? 'bg-white/[0.04] border-[#E4E4E7]'
                      : 'bg-white/[0.02] hover:bg-white/[0.04] border-[#18181B]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FAFAFA]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E4E4E7]" />
                          작업중
                        </span>
                      )}
                      {isActive && <span className="text-[#27272A]">·</span>}
                      <span className="text-[11px] font-medium text-[#A1A1AA]">
                        {project.country}
                      </span>
                      <span className="text-[#27272A]">·</span>
                      <span className="text-[11px] text-[#52525B]">
                        {project.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-[#FAFAFA] truncate tracking-tight">
                      {project.name}
                    </h4>

                    {/* Pure Typography Metas without Icons */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#A1A1AA] mt-1">
                      <span className="text-[#FAFAFA] font-medium truncate">
                        {project.destination}
                      </span>
                      <span className="text-[#27272A]">·</span>
                      <span className="font-mono tabular-nums">
                        {project.startDate}
                      </span>
                      <span className="text-[#27272A]">·</span>
                      <span className="font-mono tabular-nums">
                        {project.stats?.confirmedAttendees || 0}/{project.targetAttendeesCount}명
                      </span>
                    </div>
                  </div>

                  {/* Action Indicator: Icon-Only per RULE[AGENTS_md] */}
                  <div className="shrink-0">
                    {isActive ? (
                      <span className="w-7 h-7 rounded-lg bg-white/[0.05] text-[#FAFAFA] flex items-center justify-center border border-[#18181B]">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(project.id);
                        }}
                        disabled={isActivatingId === project.id}
                        className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                        title="이 프로젝트로 사역 전환"
                        aria-label="이 프로젝트로 사역 전환"
                      >
                        <Compass className={`w-4 h-4 ${isActivatingId === project.id ? 'animate-spin' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-white/[0.02] border-t border-[#18181B] flex items-center justify-between text-xs text-[#A1A1AA] shrink-0">
          <span>총 <strong className="font-mono tabular-nums text-[#FAFAFA]">{projects.length}</strong>개 프로젝트</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreateProject();
              }}
              className="p-1.5 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
              title="새 비전트립 프로젝트 등록"
              aria-label="새 비전트립 프로젝트 등록"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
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
