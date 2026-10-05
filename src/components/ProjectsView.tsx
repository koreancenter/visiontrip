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
  DollarSign,
  CheckSquare,
  Clock,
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
  projects,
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
    const set = new Set(projects.map((p) => p.country).filter(Boolean));
    return Array.from(set);
  }, [projects]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchSearch =
        !searchTerm.trim() ||
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.leaderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.targetGroup.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = statusFilter === 'all' || project.status === statusFilter;
      const matchCountry = countryFilter === 'all' || project.country === countryFilter;

      return matchSearch && matchStatus && matchCountry;
    });
  }, [projects, searchTerm, statusFilter, countryFilter]);

  // Overall Statistics
  const totalProjectsCount = projects.length;
  const activeProject = projects.find((p) => p.id === activeProjectId);
  const totalTargetAttendees = projects.reduce((acc, p) => acc + (p.targetAttendeesCount || 0), 0);
  const totalBudgetAcross = projects.reduce((acc, p) => acc + (p.estimatedBudget || 0), 0);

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
      return { text: `D-${diffDays}`, badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    } else if (diffDays === 0) {
      return { text: 'D-Day (오늘 출발)', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold' };
    } else if (today.getTime() <= end.getTime()) {
      return { text: '사역 진행중', badgeClass: 'bg-teal-50 text-teal-700 border-teal-300 font-bold' };
    } else {
      return { text: '사역 완료', badgeClass: 'bg-slate-100 text-slate-500 border-slate-200' };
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
    setFormStatus(project.status || '준비중');
    setFormTargetAttendees(project.targetAttendeesCount || 12);
    setFormEstimatedBudget(project.estimatedBudget || 15000000);
    setFormDescription(project.description || '');
    setFormCopyActive(false);
    setFormActivateNow(false);
    setFormError('');
    setIsModalOpen(true);
  };

  // Submit Modal
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError('프로젝트 명칭을 입력해 주세요.');
      return;
    }
    if (!formDestination.trim()) {
      setFormError('선교 사역지 명칭을 입력해 주세요.');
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
          <div className="flex items-center gap-3">
            <span>
              활성 사역: <strong className="text-teal-700">{activeProject ? activeProject.name : '없음'}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              목표 총 인원: <strong className="text-slate-800">{totalTargetAttendees}명</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              총 예산: <strong className="text-slate-800">₩{formatCurrency(totalBudgetAcross)}</strong>
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            {onOpenPermissionsManage && (
              <button
                type="button"
                onClick={onOpenPermissionsManage}
                className="p-1.5 rounded-md text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition cursor-pointer flex items-center justify-center shadow-2xs"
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
                className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer flex items-center justify-center shadow-2xs"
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
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer flex items-center justify-center shadow-2xs"
              title="프로젝트 목록 새로고침"
              aria-label="프로젝트 목록 새로고침"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              id="open-create-project-btn"
              onClick={handleOpenCreate}
              className="p-1.5 rounded-md text-white bg-teal-600 hover:bg-teal-700 transition cursor-pointer flex items-center justify-center shadow-2xs"
              title="새 비전트립 프로젝트 등록"
              aria-label="새 비전트립 프로젝트 등록"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg border border-slate-200 p-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="프로젝트명, 사역지, 국가, 인솔자 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs text-slate-800 placeholder-slate-400"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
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
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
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

        <div className="text-slate-500 text-[11px]">
          검색 결과 <strong className="text-slate-800">{filteredProjects.length}</strong>개
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center shadow-2xs">
          <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">해당 조건의 비전트립 프로젝트가 없습니다.</p>
          <p className="text-xs text-slate-500 mt-1">검색어를 변경하거나 새 비전트립 프로젝트를 등록해 보세요.</p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="p-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition cursor-pointer shadow-sm flex items-center justify-center"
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
            const estimatedBgt = project.estimatedBudget || 1;
            const budgetRate = Math.min(100, Math.round(((stats?.totalBudgetIncome || 0) / estimatedBgt) * 100));

            return (
              <div
                key={project.id}
                className={`bg-white rounded-xl border transition-all duration-200 shadow-2xs flex flex-col justify-between ${
                  isActive
                    ? 'border-teal-500 ring-2 ring-teal-500/20 shadow-md'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Top Section */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        {isActive && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                            현재 활성 프로젝트
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            project.status === '준비중'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : project.status === '진행중'
                              ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
                              : project.status === '완료'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-purple-50 text-purple-700 border-purple-200'
                          }`}
                        >
                          {project.status}
                        </span>
                        {dDay && (
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${dDay.badgeClass}`}>
                            {dDay.text}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200">
                          {project.country || '인도네시아'}
                        </span>
                      </div>

                      {/* Project Title */}
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-snug line-clamp-2">
                        {project.name}
                      </h3>

                      {/* Destination & Target Group */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1 text-teal-700 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          {project.destination}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-600 font-medium">{project.targetGroup}</span>
                      </div>
                    </div>

                    {/* Quick Activate Icon-Only Button on top-right */}
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => handleSwitchProject(project.id)}
                        disabled={isActivatingId === project.id}
                        className="p-2 rounded-lg text-teal-600 hover:text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition cursor-pointer shrink-0 disabled:opacity-50"
                        title="이 프로젝트를 현재 작업 사역으로 전환"
                        aria-label="이 프로젝트를 현재 작업 사역으로 전환"
                      >
                        <Compass className={`w-4 h-4 ${isActivatingId === project.id ? 'animate-spin' : ''}`} />
                      </button>
                    )}
                  </div>

                  {/* Theme / Motto Scripture */}
                  {project.theme && (
                    <div className="mt-3.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 flex items-start gap-2 text-xs text-slate-700">
                      <BookOpen className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                      <p className="italic font-medium leading-relaxed">{project.theme}</p>
                    </div>
                  )}

                  {/* Period & Leader info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>파견 기간:</span>
                      <strong className="text-slate-800">
                        {project.startDate} ~ {project.endDate}
                      </strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>인솔 책임자:</span>
                      <strong className="text-slate-800">
                        {project.leaderName || '미지정'}
                        {project.leaderContact && ` (${project.leaderContact})`}
                      </strong>
                    </div>
                  </div>

                  {/* Progress KPIs */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                    {/* Confirmed Team */}
                    <div className="p-2 bg-slate-50/80 rounded-lg border border-slate-200/60">
                      <div className="text-[11px] text-slate-500 font-medium">선교 팀원</div>
                      <div className="text-sm font-bold text-slate-800 mt-0.5">
                        {confirmedAtt} <span className="text-[11px] font-normal text-slate-500">/ {project.targetAttendeesCount}명</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1 mt-1.5 overflow-hidden">
                        <div className="bg-teal-500 h-1 rounded-full transition-all" style={{ width: `${attRate}%` }} />
                      </div>
                    </div>

                    {/* Scheduled Events */}
                    <div className="p-2 bg-slate-50/80 rounded-lg border border-slate-200/60">
                      <div className="text-[11px] text-slate-500 font-medium">사역 일정</div>
                      <div className="text-sm font-bold text-slate-800 mt-0.5">
                        {stats?.totalEvents || 0} <span className="text-[11px] font-normal text-slate-500">건</span>
                      </div>
                      <div className="text-[10px] text-teal-600 mt-1.5 font-medium">3단 캘린더 등록</div>
                    </div>

                    {/* Tasks */}
                    <div className="p-2 bg-slate-50/80 rounded-lg border border-slate-200/60">
                      <div className="text-[11px] text-slate-500 font-medium">준비 과제</div>
                      <div className="text-sm font-bold text-slate-800 mt-0.5">
                        {completedTasks} <span className="text-[11px] font-normal text-slate-500">/ {totalTasks}건</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1 mt-1.5 overflow-hidden">
                        <div className="bg-emerald-500 h-1 rounded-full transition-all" style={{ width: `${taskRate}%` }} />
                      </div>
                    </div>

                    {/* Budget */}
                    <div className="p-2 bg-slate-50/80 rounded-lg border border-slate-200/60">
                      <div className="text-[11px] text-slate-500 font-medium">선교 재정 잔액</div>
                      <div className={`text-sm font-bold mt-0.5 ${balance >= 0 ? 'text-teal-700' : 'text-rose-600'}`}>
                        ₩{formatCurrency(balance)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1.5 truncate">
                        목표 ₩{formatCurrency(project.estimatedBudget || 0)}
                      </div>
                    </div>
                  </div>

                  {/* Description preview */}
                  {project.description && (
                    <p className="mt-3 text-xs text-slate-500 line-clamp-2 leading-relaxed bg-slate-50/40 p-2 rounded border border-slate-100">
                      {project.description}
                    </p>
                  )}
                </div>

                {/* Card Bottom Action Bar (Icon-Only Buttons) */}
                <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200/80 rounded-b-xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                        <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        현재 작업중인 비전트립
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSwitchProject(project.id)}
                        disabled={isActivatingId === project.id}
                        className="p-1.5 rounded-md text-teal-700 hover:text-teal-800 bg-white hover:bg-teal-50 border border-teal-300 transition cursor-pointer shadow-2xs flex items-center justify-center disabled:opacity-50"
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
                        className="p-1.5 rounded-md text-slate-600 hover:text-teal-700 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer shadow-2xs flex items-center justify-center"
                        title="사역 일정 캘린더로 바로 이동"
                        aria-label="사역 일정 캘린더로 바로 이동"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(project)}
                      className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer shadow-2xs flex items-center justify-center"
                      title="프로젝트 복제"
                      aria-label="프로젝트 복제"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(project)}
                      className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer shadow-2xs flex items-center justify-center"
                      title="프로젝트 정보 수정"
                      aria-label="프로젝트 정보 수정"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
                      disabled={projects.length <= 1}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition cursor-pointer shadow-2xs flex items-center justify-center disabled:opacity-40"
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-teal-400" />
                <h3 className="font-bold text-sm">
                  {editingProject ? '비전트립 프로젝트 정보 수정' : '새 비전트립 프로젝트 등록'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmitForm} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {formError}
                </div>
              )}

              {/* Project Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  프로젝트 명칭 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 2026 인도네시아 발리 케이웨이브 미션 선교센터 비전트립"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Country & Destination */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    파견 국가 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 인도네시아, 태국, 캄보디아"
                    value={formCountry}
                    onChange={(e) => setFormCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    선교 사역지 / 선교센터 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 발리 케이웨이브 미션 선교센터"
                    value={formDestination}
                    onChange={(e) => setFormDestination(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    파견 시작일 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    파견 종료일 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Theme Verse */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  주제 말씀 / 표어
                </label>
                <input
                  type="text"
                  placeholder="예: 땅 끝까지 이르러 내 증인이 되리라 (행 1:8)"
                  value={formTheme}
                  onChange={(e) => setFormTheme(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Target Group & Leader */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    파견 대상 부서
                  </label>
                  <input
                    type="text"
                    placeholder="예: 청년선교부 & 대학부"
                    value={formTargetGroup}
                    onChange={(e) => setFormTargetGroup(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    인솔 단장 / 책임자
                  </label>
                  <input
                    type="text"
                    placeholder="예: 이진우 목사"
                    value={formLeaderName}
                    onChange={(e) => setFormLeaderName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    인솔자 비상 연락처
                  </label>
                  <input
                    type="text"
                    placeholder="010-0000-0000"
                    value={formLeaderContact}
                    onChange={(e) => setFormLeaderContact(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Status, Target Attendees & Budget */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    진행 상태
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as VisionTripProject['status'])}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="계획단계">계획단계</option>
                    <option value="준비중">준비중</option>
                    <option value="진행중">진행중</option>
                    <option value="완료">완료</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    목표 팀원 수 (명)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={formTargetAttendees}
                    onChange={(e) => setFormTargetAttendees(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    책정 예산 (원)
                  </label>
                  <input
                    type="number"
                    step="100000"
                    min="0"
                    value={formEstimatedBudget}
                    onChange={(e) => setFormEstimatedBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  사역 비전 및 개요
                </label>
                <textarea
                  rows={3}
                  placeholder="현지 사역 목표, 협력 교회, 어린이 VBS, K-Wave 문화사역, 기도제목 등을 입력하세요."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none"
                />
              </div>

              {/* Options for Create */}
              {!editingProject && (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs text-slate-700">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formCopyActive}
                      onChange={(e) => setFormCopyActive(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span>현재 활성 프로젝트의 기본 데이터(일정, 팀원, 숙소, 차량 등) 복제하여 시작하기</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formActivateNow}
                      onChange={(e) => setFormActivateNow(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span>등록 완료 즉시 이 프로젝트를 활성 사역으로 전환하기</span>
                  </label>
                </div>
              )}

              {/* Footer Actions: Icon-Only Buttons */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="p-2 rounded-lg text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                  title="취소"
                  aria-label="취소"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="p-2 rounded-lg text-white bg-teal-600 hover:bg-teal-700 transition cursor-pointer flex items-center justify-center shadow-sm disabled:opacity-50"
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
