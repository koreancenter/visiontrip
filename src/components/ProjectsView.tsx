import { useState, useMemo } from 'react';
import {
  FolderKanban,
  Plus,
  RefreshCw,
  Search,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Pencil,
  Trash2,
  Copy,
  BookOpen,
  X,
  Save,
  Compass,
  ArrowRight,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { VisionTripProject } from '../types';
import { ProjectWithStats } from '../services/api';
import { ViewHeader } from './ViewHeader';
import { formatCurrency } from '../utils/format';

interface ProjectsViewProps {
  projects: ProjectWithStats[];
  activeProjectId: string;
  onActivateProject: (id: string) => Promise<void>;
  onCreateProject: (
    data: Partial<VisionTripProject>,
    copyFromActive?: boolean,
    activateNow?: boolean
  ) => Promise<void>;
  onUpdateProject: (id: string, updates: Partial<VisionTripProject>) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onDuplicateProject: (id: string, customName?: string) => Promise<void>;
  onRefresh: () => Promise<void>;
  onNavigateToSchedule?: () => void;
  onOpenPermissionsManage?: () => void;
  onOpenSuperAdminRegister?: () => void;
}

export function ProjectsView({
  projects = [],
  activeProjectId,
  onActivateProject,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onDuplicateProject,
  onRefresh,
  onNavigateToSchedule,
  onOpenPermissionsManage,
  onOpenSuperAdminRegister,
}: ProjectsViewProps) {
  const safeProjects = Array.isArray(projects) ? projects : [];
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<VisionTripProject | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isActivatingId, setIsActivatingId] = useState<string | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formDestination, setFormDestination] = useState('');
  const [formCountry, setFormCountry] = useState('인도네시아');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formTheme, setFormTheme] = useState('');
  const [formTargetGroup, setFormTargetGroup] = useState('청년선교부');
  const [formLeaderName, setFormLeaderName] = useState('');
  const [formLeaderContact, setFormLeaderContact] = useState('');
  const [formStatus, setFormStatus] = useState<VisionTripProject['status']>('준비중');
  const [formTargetAttendees, setFormTargetAttendees] = useState(15);
  const [formEstimatedBudget, setFormEstimatedBudget] = useState(18000000);
  const [formDescription, setFormDescription] = useState('');
  const [formCopyActive, setFormCopyActive] = useState(false);
  const [formActivateNow, setFormActivateNow] = useState(true);
  const [formError, setFormError] = useState('');

  // Extract unique countries
  const countries = useMemo(() => {
    const set = new Set(safeProjects.map((p) => p?.country).filter(Boolean));
    return Array.from(set);
  }, [safeProjects]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return safeProjects.filter((project) => {
      if (!project) return false;
      const matchSearch =
        !searchTerm.trim() ||
        (project.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.destination || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.country || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.leaderName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.targetGroup || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = statusFilter === 'all' || project.status === statusFilter;
      const matchCountry = countryFilter === 'all' || project.country === countryFilter;

      return matchSearch && matchStatus && matchCountry;
    });
  }, [safeProjects, searchTerm, statusFilter, countryFilter]);

  // Overall Statistics
  const totalProjectsCount = safeProjects.length;
  const activeProject = safeProjects.find((p) => p?.id === activeProjectId);
  const totalTargetAttendees = safeProjects.reduce((acc, p) => acc + (p?.targetAttendeesCount || 0), 0);
  const totalBudgetAcross = safeProjects.reduce((acc, p) => acc + (p?.estimatedBudget || 0), 0);

  // Helper for D-Day calculation
  const getDDay = (startDateStr: string, endDateStr: string) => {
    if (!startDateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDateStr);
    start.setHours(0, 0, 0, 0);

    const end = endDateStr ? new Date(endDateStr) : start;
    end.setHours(23, 59, 59, 999);

    const diffDays = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return { text: `D-${diffDays}` };
    } else if (diffDays === 0) {
      return { text: 'D-Day' };
    } else if (today.getTime() <= end.getTime()) {
      return { text: '사역 진행중' };
    } else {
      return { text: '사역 완료' };
    }
  };

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingProject(null);
    setFormName('');
    setFormDestination('');
    setFormCountry('인도네시아');
    setFormStartDate(new Date().toISOString().slice(0, 10));
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    setFormEndDate(nextWeek.toISOString().slice(0, 10));
    setFormTheme('땅 끝까지 이르러 내 증인이 되리라 (행 1:8)');
    setFormTargetGroup('청년선교부');
    setFormLeaderName('');
    setFormLeaderContact('');
    setFormStatus('준비중');
    setFormTargetAttendees(15);
    setFormEstimatedBudget(15000000);
    setFormDescription('');
    setFormCopyActive(false);
    setFormActivateNow(true);
    setFormError('');
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (project: VisionTripProject) => {
    setEditingProject(project);
    setFormName(project.name);
    setFormDestination(project.destination);
    setFormCountry(project.country || '인도네시아');
    setFormStartDate(project.startDate || '');
    setFormEndDate(project.endDate || '');
    setFormTheme(project.theme || '');
    setFormTargetGroup(project.targetGroup || '청년선교부');
    setFormLeaderName(project.leaderName || '');
    setFormLeaderContact(project.leaderContact || '');
    setFormStatus(project.status);
    setFormTargetAttendees(project.targetAttendeesCount || 15);
    setFormEstimatedBudget(project.estimatedBudget || 15000000);
    setFormDescription(project.description || '');
    setFormCopyActive(false);
    setFormActivateNow(false);
    setFormError('');
    setIsModalOpen(true);
  };

  // Submit Form
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError('프로젝트 명칭을 입력해주세요.');
      return;
    }
    if (!formDestination.trim()) {
      setFormError('선교 사역지를 입력해주세요.');
      return;
    }
    if (!formStartDate || !formEndDate) {
      setFormError('파견 시작일과 종료일을 지정해주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError('');

      const projectData: Partial<VisionTripProject> = {
        name: formName.trim(),
        destination: formDestination.trim(),
        country: formCountry.trim() || '인도네시아',
        startDate: formStartDate,
        endDate: formEndDate,
        theme: formTheme.trim(),
        targetGroup: formTargetGroup.trim(),
        leaderName: formLeaderName.trim(),
        leaderContact: formLeaderContact.trim(),
        status: formStatus,
        targetAttendeesCount: Number(formTargetAttendees) || 0,
        estimatedBudget: Number(formEstimatedBudget) || 0,
        description: formDescription.trim(),
      };

      if (editingProject) {
        await onUpdateProject(editingProject.id, projectData);
      } else {
        await onCreateProject(projectData, formCopyActive, formActivateNow);
      }

      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Switch / Activate
  const handleSwitchProject = async (id: string) => {
    try {
      setIsActivatingId(id);
      await onActivateProject(id);
    } finally {
      setIsActivatingId(null);
    }
  };

  // Handle Delete
  const handleDelete = async (project: VisionTripProject) => {
    if (projects.length <= 1) {
      alert('최소 하나 이상의 비전트립 프로젝트가 등록되어 있어야 합니다.');
      return;
    }
    if (!confirm(`'${project.name}' 프로젝트를 삭제하시겠습니까?\n프로젝트의 모든 사역 일정, 팀원, 재정 데이터가 함께 삭제됩니다.`)) {
      return;
    }
    await onDeleteProject(project.id);
  };

  // Handle Duplicate
  const handleDuplicate = async (project: VisionTripProject) => {
    const defaultName = `${project.name} (차기 프로젝트)`;
    const newName = prompt('복제할 새 프로젝트 명칭을 입력하세요:', defaultName);
    if (!newName) return;
    await onDuplicateProject(project.id, newName.trim());
  };

  return (
    <div className="space-y-4">
      {/* View Header */}
      <ViewHeader
        id="projects-view-header"
        icon={FolderKanban}
        title="비전트립 프로젝트 관리"
        badge={`등록 프로젝트 ${totalProjectsCount}개`}
        subtitle="교회 파견 비전트립 프로젝트 등록, 활성화 전환 및 사역 진행 현황"
        stats={
          <div className="flex items-center gap-3 text-xs text-[#9BA1AE]">
            <span>
              활성 사역: <strong className="text-[#ECEEF2]">{activeProject ? activeProject.name : '없음'}</strong>
            </span>
            <span className="text-[#2D313C]">·</span>
            <span>
              목표 총 인원: <strong className="text-[#ECEEF2] font-mono tabular-nums">{totalTargetAttendees}명</strong>
            </span>
            <span className="text-[#2D313C]">·</span>
            <span>
              총 예산: <strong className="text-[#ECEEF2] font-mono tabular-nums">₩{formatCurrency(totalBudgetAcross)}</strong>
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            {onOpenPermissionsManage && (
              <button
                type="button"
                onClick={onOpenPermissionsManage}
                className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                title="팀원 권한 부여 관리"
                aria-label="팀원 권한 부여 관리"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
              </button>
            )}
            {onOpenSuperAdminRegister && (
              <button
                type="button"
                onClick={onOpenSuperAdminRegister}
                className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                title="최고 관리자 등록 및 설정"
                aria-label="최고 관리자 등록 및 설정"
              >
                <UserPlus className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              id="refresh-projects-btn"
              onClick={onRefresh}
              className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
              title="프로젝트 목록 새로고침"
              aria-label="프로젝트 목록 새로고침"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              id="open-create-project-btn"
              onClick={handleOpenCreate}
              className="p-1.5 rounded-md text-[#ECEEF2] bg-[#252831] hover:bg-[#303441] border border-[#3A404F] transition cursor-pointer flex items-center justify-center"
              title="새 비전트립 프로젝트 등록"
              aria-label="새 비전트립 프로젝트 등록"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <div className="bg-[#16181D] rounded-lg border border-[#23262F] p-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#616773]" />
            <input
              type="text"
              placeholder="프로젝트명, 사역지, 국가, 인솔자 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-[#131417] border border-[#23262F] rounded-md focus:outline-hidden focus:ring-1 focus:ring-[#4A5060] text-xs text-[#ECEEF2] placeholder-[#616773]"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060] [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
            aria-label="진행 상태 필터"
          >
            <option value="all">전체 상태</option>
            <option value="계획단계">계획단계</option>
            <option value="준비중">준비중</option>
            <option value="진행중">진행중</option>
            <option value="완료">완료</option>
          </select>

          {/* Country Filter */}
          {countries.length > 1 && (
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060] [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
              aria-label="국가 필터"
            >
              <option value="all">전체 국가</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="text-[#9BA1AE] text-[11px]">
          검색 결과 <strong className="text-[#ECEEF2]">{filteredProjects.length}</strong>개
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="bg-[#16181D] rounded-lg border border-[#23262F] p-12 text-center">
          <FolderKanban className="w-12 h-12 text-[#3A404F] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#ECEEF2]">해당 조건의 비전트립 프로젝트가 없습니다.</p>
          <p className="text-xs text-[#9BA1AE] mt-1">검색어를 변경하거나 새 비전트립 프로젝트를 등록해 보세요.</p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="p-2 rounded-lg bg-[#252831] text-[#ECEEF2] border border-[#3A404F] hover:bg-[#303441] transition cursor-pointer flex items-center justify-center"
              title="새 비전트립 프로젝트 등록"
              aria-label="새 비전트립 프로젝트 등록"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredProjects.map((project) => {
            const isActive = project.id === activeProjectId;
            const dDay = getDDay(project.startDate, project.endDate);
            const stats = project.stats;

            // Attendance rate
            const targetAtt = project.targetAttendeesCount || 1;
            const confirmedAtt = stats?.confirmedAttendees || 0;
            const attRate = Math.min(100, Math.round((confirmedAtt / targetAtt) * 100));

            // Tasks rate
            const totalTasks = stats?.totalTasks || 0;
            const completedTasks = stats?.completedTasks || 0;
            const taskRate = totalTasks > 0 ? Math.min(100, Math.round((completedTasks / totalTasks) * 100)) : 0;

            // Budget balance
            const balance = stats?.currentBudgetBalance || 0;

            return (
              <div
                key={project.id}
                className={`bg-[#16181D] rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                  isActive
                    ? 'border-[#4A5062] ring-1 ring-[#4A5062]/30 shadow-xs'
                    : 'border-[#23262F] hover:border-[#2F3440]'
                }`}
              >
                {/* Top Section */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {/* Metas / Zero-Pill */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-2 text-xs">
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#ECEEF2]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#525866]" />
                            현재 활성
                          </span>
                        )}
                        {isActive && <span className="text-[#2D313C]">·</span>}
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9BA1AE]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#616773]" />
                          {project.status}
                        </span>
                        {dDay && (
                          <>
                            <span className="text-[#2D313C]">·</span>
                            <span className="text-[11px] font-mono tabular-nums font-semibold text-[#ECEEF2]">
                              {dDay.text}
                            </span>
                          </>
                        )}
                        <span className="text-[#2D313C]">·</span>
                        <span className="text-[11px] text-[#616773]">
                          {project.country || '인도네시아'}
                        </span>
                      </div>

                      {/* Project Title */}
                      <h3 className="text-base sm:text-lg font-bold text-[#ECEEF2] tracking-tight leading-snug line-clamp-2">
                        {project.name}
                      </h3>

                      {/* Destination & Target Group */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-[#9BA1AE]">
                        <span className="flex items-center gap-1 text-[#ECEEF2] font-medium">
                          <MapPin className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          {project.destination}
                        </span>
                        <span className="text-[#2D313C]">·</span>
                        <span className="text-[#9BA1AE] font-medium">{project.targetGroup}</span>
                      </div>
                    </div>

                    {/* Quick Activate Icon-Only Button on top-right */}
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => handleSwitchProject(project.id)}
                        disabled={isActivatingId === project.id}
                        className="p-2 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer shrink-0 disabled:opacity-50"
                        title="이 프로젝트를 현재 작업 사역으로 전환"
                        aria-label="이 프로젝트를 현재 작업 사역으로 전환"
                      >
                        <Compass className={`w-4 h-4 ${isActivatingId === project.id ? 'animate-spin' : ''}`} />
                      </button>
                    )}
                  </div>

                  {/* Theme / Motto Scripture */}
                  {project.theme && (
                    <div className="mt-3.5 px-3 py-2 rounded-lg bg-[#131417] border border-[#23262F] flex items-start gap-2 text-xs text-[#9BA1AE]">
                      <BookOpen className="w-3.5 h-3.5 text-[#616773] shrink-0 mt-0.5" />
                      <p className="italic font-medium leading-relaxed">{project.theme}</p>
                    </div>
                  )}

                  {/* Period & Leader info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs text-[#9BA1AE]">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span>파견 기간:</span>
                      <strong className="text-[#ECEEF2] font-mono tabular-nums">
                        {project.startDate} ~ {project.endDate}
                      </strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span>인솔 책임자:</span>
                      <strong className="text-[#ECEEF2]">
                        {project.leaderName || '미지정'}
                        {project.leaderContact && ` (${project.leaderContact})`}
                      </strong>
                    </div>
                  </div>

                  {/* Progress KPIs */}
                  <div className="mt-4 pt-3.5 border-t border-[#23262F] grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                    {/* Confirmed Team */}
                    <div className="p-2 bg-[#131417] rounded-lg border border-[#23262F]">
                      <div className="text-[11px] text-[#9BA1AE] font-medium">선교 팀원</div>
                      <div className="text-sm font-bold text-[#ECEEF2] mt-0.5 font-mono tabular-nums">
                        {confirmedAtt} <span className="text-[11px] font-normal text-[#616773]">/ {project.targetAttendeesCount}명</span>
                      </div>
                      <div className="w-full bg-[#23262F] rounded-full h-1 mt-1.5 overflow-hidden">
                        <div className="bg-[#525866] h-1 rounded-full transition-all" style={{ width: `${attRate}%` }} />
                      </div>
                    </div>

                    {/* Scheduled Events */}
                    <div className="p-2 bg-[#131417] rounded-lg border border-[#23262F]">
                      <div className="text-[11px] text-[#9BA1AE] font-medium">사역 일정</div>
                      <div className="text-sm font-bold text-[#ECEEF2] mt-0.5 font-mono tabular-nums">
                        {stats?.totalEvents || 0} <span className="text-[11px] font-normal text-[#616773]">건</span>
                      </div>
                      <div className="text-[10px] text-[#9BA1AE] mt-1.5 font-medium">3단 캘린더 등록</div>
                    </div>

                    {/* Tasks */}
                    <div className="p-2 bg-[#131417] rounded-lg border border-[#23262F]">
                      <div className="text-[11px] text-[#9BA1AE] font-medium">준비 과제</div>
                      <div className="text-sm font-bold text-[#ECEEF2] mt-0.5 font-mono tabular-nums">
                        {completedTasks} <span className="text-[11px] font-normal text-[#616773]">/ {totalTasks}건</span>
                      </div>
                      <div className="w-full bg-[#23262F] rounded-full h-1 mt-1.5 overflow-hidden">
                        <div className="bg-[#525866] h-1 rounded-full transition-all" style={{ width: `${taskRate}%` }} />
                      </div>
                    </div>

                    {/* Budget */}
                    <div className="p-2 bg-[#131417] rounded-lg border border-[#23262F]">
                      <div className="text-[11px] text-[#9BA1AE] font-medium">선교 재정 잔액</div>
                      <div className="text-sm font-bold text-[#ECEEF2] mt-0.5 font-mono tabular-nums">
                        ₩{formatCurrency(balance)}
                      </div>
                      <div className="text-[10px] text-[#616773] mt-1.5 truncate font-mono tabular-nums">
                        목표 ₩{formatCurrency(project.estimatedBudget || 0)}
                      </div>
                    </div>
                  </div>

                  {/* Description preview */}
                  {project.description && (
                    <p className="mt-3 text-xs text-[#9BA1AE] line-clamp-2 leading-relaxed bg-[#131417] p-2 rounded border border-[#23262F]">
                      {project.description}
                    </p>
                  )}
                </div>

                {/* Card Bottom Action Bar (Icon-Only Buttons) */}
                <div className="px-4 py-2.5 bg-[#131417] border-t border-[#23262F] rounded-b-xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#ECEEF2]">
                        <CheckCircle2 className="w-4 h-4 text-[#8B93A7]" />
                        현재 작업중인 비전트립
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSwitchProject(project.id)}
                        disabled={isActivatingId === project.id}
                        className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                        title="이 프로젝트로 사역 전환"
                        aria-label="이 프로젝트로 사역 전환"
                      >
                        <Compass className={`w-3.5 h-3.5 ${isActivatingId === project.id ? 'animate-spin' : ''}`} />
                      </button>
                    )}
                  </div>

                  {/* Right Action Buttons: All Icon-Only */}
                  <div className="flex items-center gap-1.5">
                    {isActive && onNavigateToSchedule && (
                      <button
                        type="button"
                        onClick={onNavigateToSchedule}
                        className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                        title="사역 일정 캘린더로 바로 이동"
                        aria-label="사역 일정 캘린더로 바로 이동"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(project)}
                      className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                      title="프로젝트 복제"
                      aria-label="프로젝트 복제"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(project)}
                      className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
                      title="프로젝트 정보 수정"
                      aria-label="프로젝트 정보 수정"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
                      disabled={projects.length <= 1}
                      className="p-1.5 rounded-md text-[#616773] hover:text-[#EF4444] hover:bg-red-500/10 bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] hover:border-red-500/20 transition cursor-pointer flex items-center justify-center disabled:opacity-40"
                      title="프로젝트 삭제"
                      aria-label="프로젝트 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Register / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#16181D] rounded-2xl shadow-2xl border border-[#23262F] w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8 flex flex-col">
            {/* Modal Header */}
            <div className="px-5 py-4 bg-[#131417] border-b border-[#23262F] flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-semibold text-sm text-[#ECEEF2] tracking-tight">
                  {editingProject ? '비전트립 프로젝트 정보 수정' : '새 비전트립 프로젝트 등록'}
                </h3>
                <p className="text-[11px] text-[#9BA1AE] mt-0.5 font-normal">사역지 일정, 목표 팀원 및 예산을 설정합니다</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#616773] hover:text-[#ECEEF2] hover:bg-white/[0.05] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmitForm} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
              {formError && (
                <div className="p-3 rounded-lg bg-[#1C1E24] border border-[#EF4444]/30 text-[#EF4444] text-xs">
                  {formError}
                </div>
              )}

              {/* Project Name */}
              <div>
                <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                  프로젝트 명칭 *
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 2026 인도네시아 발리 케이웨이브 미션 선교센터 비전트립"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                />
              </div>

              {/* Country & Destination */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    파견 국가 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 인도네시아, 태국, 캄보디아"
                    value={formCountry}
                    onChange={(e) => setFormCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    선교 사역지 / 선교센터 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 발리 케이웨이브 미션 선교센터"
                    value={formDestination}
                    onChange={(e) => setFormDestination(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    파견 시작일 *
                  </label>
                  <input
                    type="date"
                    required
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    파견 종료일 *
                  </label>
                  <input
                    type="date"
                    required
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
              </div>

              {/* Theme Verse */}
              <div>
                <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                  주제 말씀 / 표어
                </label>
                <input
                  type="text"
                  placeholder="예: 땅 끝까지 이르러 내 증인이 되리라 (행 1:8)"
                  value={formTheme}
                  onChange={(e) => setFormTheme(e.target.value)}
                  className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                />
              </div>

              {/* Target Group & Leader */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    파견 대상 부서
                  </label>
                  <input
                    type="text"
                    placeholder="예: 청년선교부 & 대학부"
                    value={formTargetGroup}
                    onChange={(e) => setFormTargetGroup(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    인솔 단장 / 책임자
                  </label>
                  <input
                    type="text"
                    placeholder="예: 이진우 목사"
                    value={formLeaderName}
                    onChange={(e) => setFormLeaderName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    인솔자 비상 연락처
                  </label>
                  <input
                    type="text"
                    placeholder="010-0000-0000"
                    value={formLeaderContact}
                    onChange={(e) => setFormLeaderContact(e.target.value)}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
              </div>

              {/* Status, Target Attendees & Budget */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    진행 상태
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as VisionTripProject['status'])}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060] [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                  >
                    <option value="계획단계">계획단계</option>
                    <option value="준비중">준비중</option>
                    <option value="진행중">진행중</option>
                    <option value="완료">완료</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    목표 팀원 수 (명)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={formTargetAttendees}
                    onChange={(e) => setFormTargetAttendees(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                    책정 예산 (원)
                  </label>
                  <input
                    type="number"
                    step="100000"
                    min="0"
                    value={formEstimatedBudget}
                    onChange={(e) => setFormEstimatedBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-[#9BA1AE] mb-1">
                  사역 비전 및 개요
                </label>
                <textarea
                  rows={3}
                  placeholder="현지 사역 목표, 협력 교회, 어린이 VBS, K-Wave 문화사역, 기도제목 등을 입력하세요."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#131417] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060] resize-none"
                />
              </div>

              {/* Options for Create */}
              {!editingProject && (
                <div className="p-3 bg-[#131417] rounded-lg border border-[#23262F] space-y-2 text-xs text-[#9BA1AE]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formCopyActive}
                      onChange={(e) => setFormCopyActive(e.target.checked)}
                      className="rounded border-[#23262F] text-[#4A5060] focus:ring-[#4A5060]"
                    />
                    <span>현재 활성 프로젝트의 기본 데이터(일정, 팀원, 숙소, 차량 등) 복제하여 시작하기</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formActivateNow}
                      onChange={(e) => setFormActivateNow(e.target.checked)}
                      className="rounded border-[#23262F] text-[#4A5060] focus:ring-[#4A5060]"
                    />
                    <span>등록 완료 즉시 이 프로젝트를 활성 사역으로 전환하기</span>
                  </label>
                </div>
              )}

              {/* Footer Actions: Icon-Only Buttons */}
              <div className="pt-3 border-t border-[#23262F] flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="p-2 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                  title="취소"
                  aria-label="취소"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="p-2 rounded-lg text-[#ECEEF2] bg-[#252831] hover:bg-[#303441] border border-[#3A404F] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                  title={editingProject ? '프로젝트 수정 저장' : '새 프로젝트 등록'}
                  aria-label={editingProject ? '프로젝트 수정 저장' : '새 프로젝트 등록'}
                >
                  <Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
