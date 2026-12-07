import { useState, useEffect } from 'react';
import {
  User,
  Calendar,
  CheckSquare,
  Bed,
  Car,
  Phone,
  Mail,
  HeartPulse,
  Pencil,
  LogOut,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  BookOpen,
  X,
  Save,
  ArrowLeft,
  ArrowRight,
  KeyRound,
} from 'lucide-react';
import {
  UserAccount,
  ScheduleEvent,
  Task,
  Accommodation,
  Vehicle,
  Attendee,
  VisionTripProject,
  MainTabType,
} from '../types';
import { ProjectWithStats } from '../services/api';
import { ViewHeader } from './ViewHeader';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import {
  EffectiveProjectAccess,
  SHORT_ROLE_LABELS,
  isUserSuperAdmin,
} from '../utils/permissions';
import { getProjectColor, formatDateRangeDot } from '../utils/projectShowcase';

interface MyPageViewProps {
  currentUser: UserAccount;
  linkedAttendee?: Attendee | null;
  activeProject?: VisionTripProject | null;
  joinedProjects?: ProjectWithStats[];
  onActivateProject?: (projectId: string) => Promise<void>;
  listResetSignal?: number;
  events: ScheduleEvent[];
  tasks: Task[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  attendees: Attendee[];
  onToggleTask: (taskId: string) => Promise<void>;
  onUpdateProfile: (updates: Partial<UserAccount>) => Promise<void>;
  onLogout: () => void;
  onRefresh: () => Promise<void>;
  onOpenPermissionsManage?: () => void;
  onOpenSuperAdminConsole?: () => void;
  onNavigateTab?: (tab: MainTabType) => void;
  isDemoMode?: boolean;
  effectiveAccess?: EffectiveProjectAccess;
  canJoinViaCode?: boolean;
  onOpenJoinProject?: () => void;
}

export function MyPageView({
  currentUser,
  linkedAttendee = null,
  activeProject = null,
  joinedProjects = [],
  onActivateProject,
  listResetSignal = 0,
  events = [],
  tasks = [],
  accommodations = [],
  vehicles = [],
  attendees = [],
  onToggleTask,
  onUpdateProfile,
  onLogout,
  onRefresh,
  onOpenPermissionsManage,
  onOpenSuperAdminConsole,
  onNavigateTab,
  isDemoMode = false,
  effectiveAccess,
  canJoinViaCode = false,
  onOpenJoinProject,
}: MyPageViewProps) {
  const { mask } = useSecurityCamouflage();
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [activatingProjectId, setActivatingProjectId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editPhone, setEditPhone] = useState(currentUser.phone || linkedAttendee?.phone || '');
  const [editPassword, setEditPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'schedule' | 'tasks' | 'lodging' | 'vehicle'>('all');

  useEffect(() => {
    setViewMode('list');
  }, [listResetSignal]);

  const projectList: VisionTripProject[] =
    joinedProjects && joinedProjects.length > 0
      ? joinedProjects
      : activeProject
      ? [activeProject]
      : [];

  const handleSelectJoinedProject = async (projectId: string) => {
    try {
      if (onActivateProject && projectId !== activeProject?.id) {
        setActivatingProjectId(projectId);
        await onActivateProject(projectId);
      }
      setViewMode('detail');
    } finally {
      setActivatingProjectId(null);
    }
  };

  const canManageTasks = effectiveAccess
    ? effectiveAccess.permissions.canManageTasks
    : isUserSuperAdmin(currentUser);
  const displayRoleLabel = effectiveAccess
    ? `${SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]}${
        effectiveAccess.duty ? ` (${effectiveAccess.duty})` : ''
      }`
    : isUserSuperAdmin(currentUser)
    ? '관리자'
    : '팀 멤버';

  const myEvents = (events || []).filter((e) => {
    if (!e?.assignedStaff) return false;
    return (
      e.assignedStaff.includes(currentUser.name) ||
      (linkedAttendee && e.assignedStaff.includes(linkedAttendee.name))
    );
  });

  const myTasks = (tasks || []).filter((t) => {
    if (!t?.assignee) return false;
    return (
      t.assignee === currentUser.name ||
      t.assignee.includes(currentUser.name) ||
      (linkedAttendee && t.assignee.includes(linkedAttendee.name))
    );
  });

  const myAccommodation = (accommodations || []).find((acc) => {
    if (!acc) return false;
    if (linkedAttendee && linkedAttendee.accommodationId === acc.id) return true;
    if (linkedAttendee && acc.assignedAttendeeIds?.includes(linkedAttendee.id)) return true;
    return false;
  });

  const roommates = myAccommodation
    ? (attendees || []).filter(
        (a) =>
          a &&
          myAccommodation.assignedAttendeeIds?.includes(a.id) &&
          a.id !== linkedAttendee?.id
      )
    : [];

  const myVehicle = (vehicles || []).find((v) => {
    if (!v) return false;
    if (linkedAttendee && v.assignedAttendeeIds?.includes(linkedAttendee.id)) return true;
    return false;
  });

  const fellowPassengers = myVehicle
    ? (attendees || []).filter(
        (a) =>
          a &&
          myVehicle.assignedAttendeeIds?.includes(a.id) &&
          a.id !== linkedAttendee?.id
      )
    : [];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await onUpdateProfile({
        phone: editPhone.trim(),
        password: editPassword.trim() || undefined,
      });
      setIsEditing(false);
      setEditPassword('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const showingDetail = viewMode === 'detail' && Boolean(activeProject);

  return (
    <div className="space-y-10 text-ink">
      <ViewHeader
        id="mypage-view-header"
        icon={User}
        title={`${currentUser.name} 팀원의 마이페이지`}
        badge={mask(displayRoleLabel)}
        subtitle={
          showingDetail
            ? `${mask(currentUser.organization)} · ${mask('개인 배정 사역 및 과제 현황')}`
            : `${mask(currentUser.organization)} · ${mask('소속 비전트립 프로젝트 선택 및 합류')}`
        }
        stats={
          showingDetail ? (
            <div className="flex items-center gap-3 text-[14px] text-ink-secondary">
              <span>
                {mask('배정 사역:')} <strong className="text-ink font-bold">{myEvents.length}건</strong>
              </span>
              <span className="text-[#CBD5E1] dark:text-ink">|</span>
              <span>
                담당 과제: <strong className="text-ink font-bold">{myTasks.length}건</strong>
              </span>
              {myAccommodation && (
                <>
                  <span className="text-[#CBD5E1] dark:text-ink">|</span>
                  <span>
                    숙소: <strong className="text-ink font-bold">{mask(myAccommodation.name)} ({myAccommodation.roomNumber})</strong>
                  </span>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 text-[14px] text-ink-secondary">
              <span>
                {mask('소속 프로젝트:')} <strong className="text-ink font-bold">{projectList.length}개</strong>
              </span>
            </div>
          )
        }
        actions={
          <div className="flex items-center gap-1.5">
            {showingDetail && (
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className="p-2.5 rounded-[4px] text-ink bg-white hover:bg-[#F1F5F9] border-line-strong hover:border-accent dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong border dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
                title="소속 프로젝트 목록으로 돌아가기"
                aria-label="소속 프로젝트 목록으로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            {isUserSuperAdmin(currentUser) && (onOpenSuperAdminConsole || onOpenPermissionsManage) && (
              <button
                type="button"
                onClick={onOpenSuperAdminConsole || onOpenPermissionsManage}
                className="p-2.5 rounded-[4px] text-ink bg-white hover:bg-[#F1F5F9] border-line-strong hover:border-accent dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong border dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
                title={onOpenSuperAdminConsole ? '관리자 통합 콘솔 열기' : '팀원 권한 부여 관리'}
                aria-label={onOpenSuperAdminConsole ? '관리자 통합 콘솔 열기' : '팀원 권한 부여 관리'}
              >
                <ShieldCheck className="w-4 h-4 text-accent" />
              </button>
            )}
            {!isDemoMode && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="p-2.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
                title="개인 프로필 및 비상연락처 수정"
                aria-label="개인 프로필 및 비상연락처 수정"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            {canJoinViaCode && onOpenJoinProject && (
              <button
                type="button"
                onClick={onOpenJoinProject}
                className="p-2.5 rounded-[4px] text-ink bg-white hover:bg-[#F1F5F9] border-line-strong hover:border-accent dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong border dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
                title="참여 코드로 프로젝트 합류"
                aria-label="참여 코드로 프로젝트 합류"
              >
                <KeyRound className="w-4 h-4 text-accent" />
              </button>
            )}
            <button
              type="button"
              onClick={onRefresh}
              className="p-2.5 rounded-[4px] text-ink bg-white hover:bg-[#F1F5F9] border-line-strong hover:border-accent dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong border dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
              title="마이페이지 새로고침"
              aria-label="마이페이지 새로고침"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="p-2.5 rounded-[4px] text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border-[#FECACA] dark:text-[#FCA5A5] dark:bg-status-coral-soft dark:hover:bg-[#321A1D] border dark:border-[#FCA5A5]/40 transition cursor-pointer flex items-center justify-center"
              title={isDemoMode ? '데모 체험 종료 및 로그인 화면으로' : '로그오프'}
              aria-label={isDemoMode ? '데모 체험 종료 및 로그인 화면으로' : '로그오프'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {!showingDetail ? (
        <section
          aria-label="소속 비전트립 프로젝트 목록"
          className="bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] overflow-hidden"
        >
          {projectList.length === 0 ? (
            <div className="py-16 px-6 text-center space-y-4">
              <p className="text-[15px] text-ink-secondary">
                {mask('현재 참여 중인 비전트립 프로젝트가 없습니다.')}
              </p>
              {canJoinViaCode && onOpenJoinProject && (
                <button
                  type="button"
                  onClick={onOpenJoinProject}
                  className="p-2.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer inline-flex items-center justify-center"
                  title="참여 코드로 프로젝트 합류"
                  aria-label="참여 코드로 프로젝트 합류"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-line">
              {projectList.map((proj, idx) => {
                const projColor = getProjectColor(idx);
                const isActive = proj.id === activeProject?.id;
                const isActivating = activatingProjectId === proj.id;

                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => handleSelectJoinedProject(proj.id)}
                    disabled={Boolean(activatingProjectId)}
                    className={`w-full text-left px-5 py-4 sm:px-6 sm:py-5 hover:bg-surface-hover transition cursor-pointer flex items-center justify-between gap-4 group disabled:opacity-60 ${
                      isActive ? 'bg-accent-soft/20 dark:bg-elevated/35' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-bold text-ink-secondary">
                        <span className="inline-flex items-center gap-1.5 text-ink">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: projColor.dot }}
                            aria-hidden="true"
                          />
                          <span>{mask(proj.country || proj.destination)}</span>
                        </span>
                        <span aria-hidden="true" className="text-ink-muted">·</span>
                        <span className="font-mono tabular-nums text-ink-muted">
                          {formatDateRangeDot(proj.startDate, proj.endDate)}
                        </span>
                        {isActive && (
                          <span className="px-1.5 py-0.5 rounded-[3px] bg-accent text-accent-ink text-[11px] font-bold">
                            선택됨
                          </span>
                        )}
                      </div>

                      <h3 className="text-[17px] sm:text-[18px] font-extrabold text-ink tracking-tight group-hover:text-accent transition break-keep">
                        {mask(proj.name)}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-secondary">
                        <span>{mask(proj.destination)}</span>
                        {proj.leaderName && (
                          <>
                            <span aria-hidden="true" className="text-ink-muted">·</span>
                            <span>
                              {mask('인솔 담당')}: <strong className="text-ink">{proj.leaderName}</strong>
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="w-9 h-9 rounded-[4px] border border-line-strong bg-elevated group-hover:bg-accent group-hover:border-accent group-hover:text-accent-ink text-ink-secondary flex items-center justify-center transition shrink-0">
                      <ArrowRight className={`w-4 h-4 ${isActivating ? 'animate-pulse' : ''}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Active Project Briefing Strip for Member Detail */}
          {activeProject && (
            <section
              aria-label="참여 중인 비전트립 요약"
              className="bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold text-ink-secondary">
                  <span className="text-accent">{mask('참여 중인 프로젝트')}</span>
                  <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink">·</span>
                  <span className="text-ink">{mask(activeProject.country || activeProject.destination)}</span>
                  <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink">·</span>
                  <span className="font-mono tabular-nums">{activeProject.startDate} ~ {activeProject.endDate}</span>
                </div>
                <h2 className="text-[20px] sm:text-[22px] font-extrabold text-ink tracking-tight truncate">
                  {mask(activeProject.name)}
                </h2>
                {activeProject.leaderName && (
                  <p className="text-[13.5px] text-ink-secondary">
                    {mask('인솔 담당')}: <strong className="text-ink">{activeProject.leaderName}</strong>
                    {activeProject.leaderContact ? ` (${activeProject.leaderContact})` : ''}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="p-2.5 rounded-[4px] text-ink bg-white hover:bg-[#F1F5F9] border border-line-strong hover:border-accent dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
                  title="소속 프로젝트 목록으로 돌아가기"
                  aria-label="소속 프로젝트 목록으로 돌아가기"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('schedule')}
                    className="px-4 py-2 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>{mask('전체 사역 일정')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </section>
          )}

      {/* Main Profile Info Card */}
      <div className="bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-accent-soft border-accent-soft-border text-accent dark:bg-accent-soft border dark:border-accent dark:text-accent font-extrabold text-xl flex items-center justify-center">
              {currentUser.name.slice(0, 1)}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-[20px] sm:text-[24px] font-bold text-ink">{currentUser.name}</h3>
                <span className="text-[#CBD5E1] dark:text-ink" aria-hidden="true">·</span>
                <span className="text-[15px] font-bold text-accent">
                  {mask(displayRoleLabel)}
                </span>
                {linkedAttendee?.trainingStatus && (
                  <>
                    <span className="text-[#CBD5E1] dark:text-ink" aria-hidden="true">·</span>
                    <span className="text-[12.5px] text-highlight bg-highlight-soft border border-highlight-border font-bold rounded-[4px] px-2.5 py-0.5">
                      {linkedAttendee.trainingStatus}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[15px] text-ink-secondary mt-1 font-medium leading-relaxed">{mask(currentUser.organization)}</p>
            </div>
          </div>

          {!isDemoMode && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="p-2.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
              title="프로필 수정"
              aria-label="프로필 수정"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Detailed Profile Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-line text-[15px]">
          <div className="p-4 bg-[#F8FAFC] border-line dark:bg-elevated border dark:border-line-strong rounded-[4px]">
            <span className="text-[13px] text-ink-muted flex items-center gap-1.5 font-medium">
              <Phone className="w-3.5 h-3.5 text-accent" /> 연락처
            </span>
            <span className="font-bold text-ink mt-1.5 block font-mono tabular-nums text-[15px]">
              {currentUser.phone || linkedAttendee?.phone || '미등록'}
            </span>
          </div>

          <div className="p-4 bg-[#F8FAFC] border-line dark:bg-elevated border dark:border-line-strong rounded-[4px]">
            <span className="text-[13px] text-ink-muted flex items-center gap-1.5 font-medium">
              <Mail className="w-3.5 h-3.5 text-accent" /> 이메일
            </span>
            <span className="font-bold text-ink mt-1.5 block truncate text-[15px]">
              {currentUser.email}
            </span>
          </div>

          <div className="p-4 bg-[#F8FAFC] border-line dark:bg-elevated border dark:border-line-strong rounded-[4px]">
            <span className="text-[13px] text-ink-muted flex items-center gap-1.5 font-medium">
              <HeartPulse className="w-3.5 h-3.5 text-[#B91C1C] dark:text-[#FCA5A5]" /> 국내 비상연락망
            </span>
            <span className="font-bold text-ink mt-1.5 block truncate font-mono tabular-nums text-[15px]">
              {linkedAttendee?.emergencyContact || '미등록'}
            </span>
          </div>

          <div className="p-4 bg-[#F8FAFC] border-line dark:bg-elevated border dark:border-line-strong rounded-[4px]">
            <span className="text-[13px] text-ink-muted block font-medium">식단 / 특이사항</span>
            <span className="font-bold text-ink mt-1.5 block truncate text-[15px]">
              {linkedAttendee?.dietaryReq || '특이사항 없음'}
            </span>
          </div>
        </div>

        {linkedAttendee?.notes && (
          <div className="mt-5 p-4 bg-[#F8FAFC] border-line dark:bg-elevated border dark:border-line-strong rounded-[4px] text-[15px] text-ink-secondary leading-relaxed">
            <strong className="font-bold text-accent mr-2">{mask('개인 사역 및 기도제목:')}</strong>
            <span>{mask(linkedAttendee.notes)}</span>
          </div>
        )}
      </div>

      {/* Tab Navigation Filter (Icon-Only per RULE[AGENTS_md]) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`p-3 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'all'
              ? 'bg-accent text-accent-ink border-accent'
              : 'bg-white text-ink-secondary border-line-strong hover:border-accent hover:text-ink dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:border-accent dark:hover:text-ink'
          }`}
          title="전체 보기"
          aria-label="전체 보기"
        >
          <BookOpen className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`p-3 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'schedule'
              ? 'bg-accent text-accent-ink border-accent'
              : 'bg-white text-ink-secondary border-line-strong hover:border-accent hover:text-ink dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:border-accent dark:hover:text-ink'
          }`}
          title={mask('나의 사역 일정 필터')}
          aria-label={mask('나의 사역 일정 필터')}
        >
          <Calendar className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`p-3 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'tasks'
              ? 'bg-accent text-accent-ink border-accent'
              : 'bg-white text-ink-secondary border-line-strong hover:border-accent hover:text-ink dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:border-accent dark:hover:text-ink'
          }`}
          title="나의 과제 필터"
          aria-label="나의 과제 필터"
        >
          <CheckSquare className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('lodging')}
          className={`p-3 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'lodging'
              ? 'bg-accent text-accent-ink border-accent'
              : 'bg-white text-ink-secondary border-line-strong hover:border-accent hover:text-ink dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:border-accent dark:hover:text-ink'
          }`}
          title="숙소 정보 필터"
          aria-label="숙소 정보 필터"
        >
          <Bed className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vehicle')}
          className={`p-3 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'vehicle'
              ? 'bg-accent text-accent-ink border-accent'
              : 'bg-white text-ink-secondary border-line-strong hover:border-accent hover:text-ink dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:border-accent dark:hover:text-ink'
          }`}
          title="수송 차량 필터"
          aria-label="수송 차량 필터"
        >
          <Car className="w-4 h-4" />
        </button>
      </div>

      {/* Grid: Assigned Schedules & Tasks */}
      {(activeTab === 'all' || activeTab === 'schedule' || activeTab === 'tasks') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {(activeTab === 'all' || activeTab === 'schedule') && (
            <div className="bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-line mb-5">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-accent" />
                    <h4 className="font-bold text-[20px] sm:text-[22px] text-ink">{mask('나의 배정 사역 일정')}</h4>
                  </div>
                  <span className="text-[13px] font-mono font-bold tabular-nums text-ink-secondary">
                    {myEvents.length}건
                  </span>
                </div>

                {myEvents.length === 0 ? (
                  <div className="py-12 text-center text-[15px] text-ink-muted leading-relaxed">
                    {mask('본인이 담당자로 지정된 사역 일정이 없습니다.')}
                  </div>
                ) : (
                  <div className="divide-y divide-line max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                    {myEvents.map((evt) => (
                      <div key={evt.id} className="py-4 first:pt-0 hover:bg-surface-hover px-2 rounded-[4px] transition min-h-[52px]">
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <div className="flex items-center gap-2.5">
                            <EditorialCategoryBadge category={evt.category} />
                            <span className="font-bold text-ink font-mono tabular-nums">
                              {evt.date} ({evt.startTime} ~ {evt.endTime})
                            </span>
                          </div>
                          <span className="text-[13px] font-bold text-ink-secondary">{evt.status}</span>
                        </div>
                        <h5 className="font-bold text-[16px] text-ink mt-2 leading-relaxed">{mask(evt.title)}</h5>
                        <div className="flex items-center gap-2 text-[14px] text-ink-secondary mt-1.5">
                          <MapPin className="w-4 h-4 text-ink-muted shrink-0" />
                          <span>{mask(evt.location)}</span>
                        </div>
                        {evt.qtPassage && (
                          <div className="mt-2.5 text-[14px] text-accent bg-accent-soft border-accent-soft-border dark:text-accent dark:bg-elevated px-3 py-2 border dark:border-line-strong rounded-[4px] leading-relaxed">
                            {mask('묵상 본문')}: {mask(evt.qtPassage)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'tasks') && (
            <div className="bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-line mb-5">
                  <div className="flex items-center gap-2.5">
                    <CheckSquare className="w-5 h-5 text-accent" />
                    <h4 className="font-bold text-[20px] sm:text-[22px] text-ink">나의 담당 준비 과제</h4>
                  </div>
                  <span className="text-[13px] font-mono font-bold tabular-nums text-ink-secondary">
                    {myTasks.length}건
                  </span>
                </div>

                {myTasks.length === 0 ? (
                  <div className="py-12 text-center text-[15px] text-ink-muted leading-relaxed">
                    본인에게 할당된 준비 과제가 없습니다.
                  </div>
                ) : (
                  <div className="divide-y divide-line max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                    {myTasks.map((t) => (
                      <div
                        key={t.id}
                        className={`py-4 px-2 flex items-start gap-3.5 text-[15px] min-h-[52px] ${
                          t.status === '완료' ? 'opacity-60' : ''
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!canManageTasks}
                          onClick={() => canManageTasks && onToggleTask(t.id)}
                          className="mt-0.5 text-ink-secondary hover:text-ink dark:text-ink-secondary dark:hover:text-ink transition cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                          title={
                            !canManageTasks
                              ? '과제 상태 변경은 팀 리더만 가능합니다'
                              : t.status === '완료'
                              ? '미완료로 변경'
                              : '완료로 표시'
                          }
                          aria-label={
                            !canManageTasks
                              ? '과제 상태 변경은 팀 리더만 가능합니다'
                              : t.status === '완료'
                              ? '미완료로 변경'
                              : '완료로 표시'
                          }
                        >
                          <CheckCircle2
                            className={`w-5 h-5 ${t.status === '완료' ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-ink-muted'}`}
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-bold text-[15px] leading-relaxed ${
                                t.status === '완료' ? 'line-through text-ink-muted' : 'text-ink'
                              }`}
                            >
                              {mask(t.title)}
                            </span>
                            <span className="text-[12.5px] font-mono font-bold text-highlight border border-highlight-border bg-highlight-soft rounded-[4px] px-2 py-0.5">
                              {t.priority}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[13px] text-ink-secondary mt-1.5">
                            <EditorialCategoryBadge category={t.category} />
                            <span className="flex items-center gap-1 font-mono tabular-nums">
                              <Clock className="w-3.5 h-3.5 text-ink-muted" />
                              마감: {t.dueDate}
                            </span>
                            <span>·</span>
                            <span>{mask(t.category)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Lodging & Vehicle Assignments */}
      {(activeTab === 'all' || activeTab === 'lodging' || activeTab === 'vehicle') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {(activeTab === 'all' || activeTab === 'lodging') && (
            <div className="bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-line mb-5">
                <div className="flex items-center gap-2.5">
                  <Bed className="w-5 h-5 text-accent" />
                  <h4 className="font-bold text-[20px] sm:text-[22px] text-ink">배정 숙소 및 룸메이트</h4>
                </div>
              </div>

              {myAccommodation ? (
                <div className="space-y-5 text-[15px]">
                  <div className="p-5 bg-[#F8FAFC] border-line dark:bg-elevated border dark:border-line-strong rounded-[4px]">
                    <div className="font-bold text-ink text-[18px]">{mask(myAccommodation.name)}</div>
                    <div className="flex items-center gap-2 text-ink-secondary mt-2 text-[14px]">
                      <span>호실: <strong className="text-accent">{myAccommodation.roomNumber}</strong></span>
                      <span>·</span>
                      <span>유형: <strong className="text-ink">{myAccommodation.roomType}</strong></span>
                    </div>
                    <p className="text-[13px] text-ink-muted mt-2 leading-relaxed">{mask(myAccommodation.address)}</p>
                  </div>

                  <div>
                    <span className="font-bold text-[14px] text-ink block mb-2.5">
                      같은 방 룸메이트 ({roommates.length}명)
                    </span>
                    {roommates.length === 0 ? (
                      <span className="text-ink-muted text-[14px]">혼자 사용하는 호실입니다.</span>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {roommates.map((r) => (
                          <span
                            key={r.id}
                            className="px-3 py-1.5 bg-[#F8FAFC] text-ink border-line dark:bg-elevated dark:text-ink font-semibold text-[13px] border dark:border-line-strong rounded-[4px]"
                          >
                            {r.name} ({mask(r.role)})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[15px] text-ink-muted">
                  배정된 숙소 호실이 없습니다.
                </div>
              )}
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'vehicle') && (
            <div className="bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-line mb-5">
                <div className="flex items-center gap-2.5">
                  <Car className="w-5 h-5 text-accent" />
                  <h4 className="font-bold text-[20px] sm:text-[22px] text-ink">배정 이동 차량</h4>
                </div>
              </div>

              {myVehicle ? (
                <div className="space-y-5 text-[15px]">
                  <div className="p-5 bg-[#F8FAFC] border-line dark:bg-elevated border dark:border-line-strong rounded-[4px]">
                    <div className="font-bold text-ink text-[18px]">{mask(myVehicle.name)}</div>
                    <div className="flex items-center gap-2 text-ink-secondary mt-2 text-[14px]">
                      <span>차종: <strong className="text-ink">{myVehicle.model}</strong></span>
                      <span>·</span>
                      <span>차량번호: <strong className="text-accent font-mono">{myVehicle.licensePlate}</strong></span>
                    </div>
                    <div className="text-[13px] text-ink-muted mt-2 font-mono tabular-nums">
                      운전자: {myVehicle.driverName} ({myVehicle.driverContact})
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-[14px] text-ink block mb-2.5">
                      함께 탑승하는 팀원 ({fellowPassengers.length}명)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {fellowPassengers.map((p) => (
                        <span
                          key={p.id}
                          className="px-3 py-1.5 bg-[#F8FAFC] text-ink border-line dark:bg-elevated dark:text-ink font-semibold text-[13px] border dark:border-line-strong rounded-[4px]"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[15px] text-ink-muted">
                  배정된 수송 차량이 없습니다.
                </div>
              )}
            </div>
          )}
        </div>
      )}
        </>
      )}

      {/* Profile Edit Modal */}
      <BaseModal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        size="md"
        onSubmit={handleSaveProfile}
        preventClose={isSubmitting}
        icon={<Pencil className="w-4 h-4" />}
        title="개인 정보 및 비밀번호 수정"
        subtitle="연락처 및 로그인 보안 비밀번호를 변경합니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setIsEditing(false)}
              disabled={isSubmitting}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              icon={<Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />}
              label="저장"
            />
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">연락처</label>
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full h-10 px-3.5 bg-surface dark:bg-elevated border border-line-strong rounded-[6px] text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              새 비밀번호 / PIN 변경
            </label>
            <input
              type="password"
              placeholder="변경할 비밀번호 (미변경 시 비워둠)"
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              className="w-full h-10 px-3.5 bg-surface dark:bg-elevated border border-line-strong rounded-[6px] text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted text-sm focus:outline-none focus:border-accent"
            />
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
