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
import { BaseModal, ModalIconActionButton } from './BaseModal';

interface ProjectSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectWithStats[];
  activeProjectId: string;
  onActivateProject: (id: string) => Promise<void>;
  onOpenCreateProject?: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToProjectsTab?: () => void;
  canManageProjects?: boolean;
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
  canManageProjects = false,
}: ProjectSelectorModalProps) {
  const { mask } = useSecurityCamouflage();
  const [searchTerm, setSearchTerm] = useState('');
  const [isActivatingId, setIsActivatingId] = useState<string | null>(null);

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
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      fixedBodyHeight="h-[min(400px,56dvh)]"
      icon={<Compass className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />}
      title={mask('비전트립 사역 프로젝트 선택')}
      subtitle="활성화할 비전트립 프로젝트를 선택하거나 신규 등록합니다"
      headerActions={
        <>
          {canManageProjects && onOpenCreateProject && (
            <ModalIconActionButton
              variant="primary"
              onClick={() => {
                onClose();
                onOpenCreateProject();
              }}
              icon={<Plus className="w-4 h-4" />}
              label={mask('새 비전트립 프로젝트 등록')}
              className="w-8 h-8"
            />
          )}
          <ModalIconActionButton
            variant="secondary"
            onClick={() => {
              onClose();
              if (onNavigateToDashboard) onNavigateToDashboard();
              else if (onNavigateToProjectsTab) onNavigateToProjectsTab();
            }}
            icon={<LayoutDashboard className="w-4 h-4" />}
            label={mask('사역 대시보드로 이동')}
            className="w-8 h-8"
          />
        </>
      }
      subHeader={
        <div className="px-6 py-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715]">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#948E82]" />
            <input
              type="text"
              placeholder={mask('프로젝트명, 사역지 검색...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[14px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:border-[#1B4332] dark:focus:border-[#E2C38B] focus:outline-none"
            />
          </div>
        </div>
      }
      footerHint={
        <span>
          총{' '}
          <strong className="font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED]">
            {projects.length}
          </strong>
          개 프로젝트
        </span>
      }
      footerActions={
        <>
          {canManageProjects && onOpenCreateProject && (
            <ModalIconActionButton
              variant="primary"
              onClick={() => {
                onClose();
                onOpenCreateProject();
              }}
              icon={<Plus className="w-4 h-4" />}
              label={mask('새 비전트립 프로젝트 등록')}
            />
          )}
          <ModalIconActionButton
            variant="secondary"
            onClick={onClose}
            icon={<X className="w-4 h-4" />}
            label="닫기"
          />
        </>
      }
    >
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#64748B] dark:text-[#948E82]">
            {mask('일치하는 비전트립 프로젝트가 없습니다.')}
          </div>
        ) : (
          filtered.map((project) => {
            const isActive = project.id === activeProjectId;
            return (
              <div
                key={project.id}
                onClick={() => handleSelect(project.id)}
                className={`p-4 rounded-xl min-h-[56px] border transition cursor-pointer flex items-center justify-between gap-3 ${
                  isActive
                    ? 'bg-[#ECFDF5] dark:bg-[#2B2519] text-[#0F172A] dark:text-[#F7F4ED] border-[#1B4332] dark:border-[#E2C38B]'
                    : 'bg-white dark:bg-[#211715] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] border-[#E2E8F0] dark:border-[#F7F4ED]/14 text-[#0F172A] dark:text-[#F7F4ED]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {isActive && (
                      <span className="px-2 py-0.5 rounded-md bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110] text-[11px] font-bold">
                        현재 활성
                      </span>
                    )}
                    <span
                      className={`text-[12.5px] font-bold ${
                        isActive ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#475569] dark:text-[#C7C1B5]'
                      }`}
                    >
                      {project.country}
                    </span>
                    <span className="text-[#CBD5E1] dark:text-[#948E82]/50">
                      ·
                    </span>
                    <span
                      className={`text-[12.5px] ${
                        isActive ? 'text-[#334155] dark:text-[#C7C1B5]' : 'text-[#64748B] dark:text-[#948E82]'
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <h4 className="text-[15px] font-extrabold truncate tracking-tight text-[#0F172A] dark:text-[#F7F4ED]">
                    <CamouflageText original={project.name} />
                  </h4>

                  <div
                    className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] mt-1.5 ${
                      isActive ? 'text-[#475569] dark:text-[#C7C1B5]' : 'text-[#64748B] dark:text-[#948E82]'
                    }`}
                  >
                    <span className="font-semibold truncate text-[#0F172A] dark:text-[#F7F4ED]">
                      {mask(project.destination)}
                    </span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">
                      {project.startDate} ~ {project.endDate}
                    </span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">
                      {project.stats?.confirmedAttendees || 0}/
                      {project.targetAttendeesCount || 15}명
                    </span>
                  </div>
                </div>

                {/* Action Indicator: Icon-Only per RULE[AGENTS_md] */}
                <div className="shrink-0">
                  {isActive ? (
                    <span
                      className="w-8 h-8 rounded-lg bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B] flex items-center justify-center border"
                      title="현재 활성 프로젝트"
                      aria-label="현재 활성 프로젝트"
                    >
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
                      className="w-8 h-8 rounded-lg text-[#334155] bg-[#F8FAFC] hover:bg-[#1B4332] hover:text-white border border-[#CBD5E1] dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#F7F4ED] dark:hover:text-[#1A1110] dark:border-[#F7F4ED]/20 transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                      title="이 프로젝트 대시보드 열기"
                      aria-label="이 프로젝트 대시보드 열기"
                    >
                      <Compass
                        className={`w-4 h-4 ${
                          isActivatingId === project.id ? 'animate-spin' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </BaseModal>
  );
}
