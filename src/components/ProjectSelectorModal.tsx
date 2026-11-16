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
import { useSecurityCamouflage, CamouflageText } from '../context/SecurityCamouflageContext';

interface ProjectSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectWithStats[];
  activeProjectId: string;
  onActivateProject: (id: string) => Promise<void>;
  onOpenCreateProject?: () => void;
  onNavigateToDashboard?: () => void;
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
  const { mask } = useSecurityCamouflage();
  const [searchTerm, setSearchTerm] = useState('');
  const [isActivatingId, setIsActivatingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filtered = projects.filter(
    (p) =>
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
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border-2 border-[#111111] w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 bg-[#F8F9FA] border-b-2 border-[#111111] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-extrabold text-[20px] text-[#111111] tracking-tight leading-snug">
              {mask('비전트립 사역 프로젝트 선택')}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenCreateProject && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCreateProject();
                }}
                className="w-8 h-8 text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center"
                title={mask('새 비전트립 프로젝트 등록')}
                aria-label={mask('새 비전트립 프로젝트 등록')}
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onNavigateToDashboard) onNavigateToDashboard();
                else if (onNavigateToProjectsTab) onNavigateToProjectsTab();
              }}
              className="w-8 h-8 text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
              title={mask('사역 대시보드로 이동')}
              aria-label={mask('사역 대시보드로 이동')}
            >
              <LayoutDashboard className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 text-[#111111] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="닫기"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-[#E2E8F0] bg-[#FFFFFF] shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
            <input
              type="text"
              placeholder={mask('프로젝트명, 사역지 검색...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[15px] text-[#111111]"
            />
          </div>
        </div>

        {/* Projects List */}
        <div className="p-4 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-[15px] text-[#555555]">
              {mask('일치하는 비전트립 프로젝트가 없습니다.')}
            </div>
          ) : (
            filtered.map((project) => {
              const isActive = project.id === activeProjectId;
              return (
                <div
                  key={project.id}
                  onClick={() => handleSelect(project.id)}
                  className={`p-4 min-h-[56px] border transition cursor-pointer flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                      : 'bg-[#FFFFFF] hover:bg-[#F8F9FA] border-[#E2E8F0] text-[#111111]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {isActive && (
                        <span className="px-2 py-0.5 bg-[#5BC2E7] text-[#111111] text-[13px] font-bold">
                          현재 활성
                        </span>
                      )}
                      <span className={`text-[13px] font-bold ${isActive ? 'text-[#FFE600]' : 'text-[#111111]'}`}>
                        {project.country}
                      </span>
                      <span className={isActive ? 'text-[#555555]' : 'text-[#CBD5E1]'}>·</span>
                      <span className={`text-[13px] ${isActive ? 'text-[#E2E8F0]' : 'text-[#555555]'}`}>
                        {project.status}
                      </span>
                    </div>

                    <h4 className={`text-[16px] font-extrabold truncate tracking-tight ${isActive ? 'text-[#FFFFFF]' : 'text-[#111111]'}`}>
                      <CamouflageText original={project.name} />
                    </h4>

                    <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] mt-1.5 ${isActive ? 'text-[#E2E8F0]' : 'text-[#555555]'}`}>
                      <span className={`font-semibold truncate ${isActive ? 'text-[#FFFFFF]' : 'text-[#111111]'}`}>
                        {mask(project.destination)}
                      </span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">
                        {project.startDate} ~ {project.endDate}
                      </span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">
                        {project.stats?.confirmedAttendees || 0}/{project.targetAttendeesCount || 15}명
                      </span>
                    </div>
                  </div>

                  {/* Action Indicator: Icon-Only per RULE[AGENTS_md] */}
                  <div className="shrink-0">
                    {isActive ? (
                      <span className="w-8 h-8 bg-[#FFE600] text-[#111111] flex items-center justify-center border border-[#FFE600]">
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
                        className="w-8 h-8 text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#111111] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                        title="이 프로젝트 대시보드 열기"
                        aria-label="이 프로젝트 대시보드 열기"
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
        <div className="px-6 py-3.5 bg-[#F8F9FA] border-t border-[#E2E8F0] flex items-center justify-between text-[13px] text-[#555555] shrink-0">
          <span>총 <strong className="font-mono tabular-nums text-[#111111]">{projects.length}</strong>개 프로젝트</span>
          <div className="flex items-center gap-1.5">
            {onOpenCreateProject && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCreateProject();
                }}
                className="w-8 h-8 text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center"
                title={mask('새 비전트립 프로젝트 등록')}
                aria-label={mask('새 비전트립 프로젝트 등록')}
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="닫기"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
