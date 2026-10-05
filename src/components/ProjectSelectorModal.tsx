import { useState } from 'react';
import {
  FolderKanban,
  CheckCircle2,
  Compass,
  Plus,
  X,
  Search,
  Calendar,
  MapPin,
  Users,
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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-teal-400" />
            <h3 className="font-bold text-sm">비전트립 프로젝트 전환 & 선택</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreateProject();
              }}
              className="p-1 rounded-md text-teal-300 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center justify-center"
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
              className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center justify-center"
              title="프로젝트 전체 관리 화면으로 이동"
              aria-label="프로젝트 전체 관리 화면으로 이동"
            >
              <FolderKanban className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center justify-center"
              title="닫기"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-slate-200 bg-slate-50">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="프로젝트명, 사역지 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>

        {/* Projects List */}
        <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              일치하는 비전트립 프로젝트가 없습니다.
            </div>
          ) : (
            filtered.map((project) => {
              const isActive = project.id === activeProjectId;
              return (
                <div
                  key={project.id}
                  className={`p-3 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-teal-50/70 border-teal-400 shadow-2xs'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-300">
                          <span className="w-1 h-1 rounded-full bg-teal-600 animate-pulse" />
                          작업중
                        </span>
                      )}
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {project.country}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {project.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 truncate">
                      {project.name}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500 mt-1">
                      <span className="flex items-center gap-1 text-teal-700">
                        <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                        <span className="truncate">{project.destination}</span>
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{project.startDate}</span>
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{project.stats?.confirmedAttendees || 0}/{project.targetAttendeesCount}명</span>
                      </span>
                    </div>
                  </div>

                  {/* Action Button: Icon-Only */}
                  <div>
                    {isActive ? (
                      <span className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-teal-600" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelect(project.id)}
                        disabled={isActivatingId === project.id}
                        className="p-2 rounded-lg text-slate-600 hover:text-teal-700 bg-slate-100 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 transition cursor-pointer flex items-center justify-center disabled:opacity-50"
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
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>총 {projects.length}개 비전트립 프로젝트</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreateProject();
              }}
              className="p-1.5 rounded-md text-teal-700 hover:text-teal-800 bg-white hover:bg-teal-50 border border-teal-200 transition cursor-pointer shadow-2xs flex items-center justify-center"
              title="새 비전트립 프로젝트 등록"
              aria-label="새 비전트립 프로젝트 등록"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer shadow-2xs flex items-center justify-center"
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
