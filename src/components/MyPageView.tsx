import { useState } from 'react';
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
  Smartphone,
  ArrowRight,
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
import { ViewHeader } from './ViewHeader';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { isUserSuperAdmin } from '../utils/permissions';

interface MyPageViewProps {
  currentUser: UserAccount;
  linkedAttendee?: Attendee | null;
  activeProject?: VisionTripProject | null;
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
  onSwitchToMobileMode?: () => void;
  isDemoMode?: boolean;
}

export function MyPageView({
  currentUser,
  linkedAttendee = null,
  activeProject = null,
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
  onSwitchToMobileMode,
  isDemoMode = false,
}: MyPageViewProps) {
  const { mask } = useSecurityCamouflage();
  const [isEditing, setIsEditing] = useState(false);
  const [editPhone, setEditPhone] = useState(currentUser.phone || linkedAttendee?.phone || '');
  const [editPassword, setEditPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'schedule' | 'tasks' | 'lodging' | 'vehicle'>('all');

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

  return (
    <div className="space-y-10 text-[#0F172A] dark:text-[#F7F4ED]">
      <ViewHeader
        id="mypage-view-header"
        icon={User}
        title={`${currentUser.name} 팀원의 마이페이지`}
        badge={
          currentUser.role === 'SUPER_ADMIN'
            ? '최고 관리자'
            : currentUser.role === 'PROJECT_ADMIN'
            ? mask('사역팀장')
            : currentUser.role === 'FINANCE_ADMIN'
            ? '회계담당'
            : currentUser.role === 'LOGISTICS_ADMIN'
            ? '총무/물류'
            : mask('선교 팀원')
        }
        subtitle={`${mask(currentUser.organization)} · ${mask('개인 배정 사역 및 과제 현황')}`}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-[#475569] dark:text-[#C7C1B5]">
            <span>
              {mask('배정 사역:')} <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-bold">{myEvents.length}건</strong>
            </span>
            <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/25">|</span>
            <span>
              담당 과제: <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-bold">{myTasks.length}건</strong>
            </span>
            {myAccommodation && (
              <>
                <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/25">|</span>
                <span>
                  숙소: <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-bold">{mask(myAccommodation.name)} ({myAccommodation.roomNumber})</strong>
                </span>
              </>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            {isUserSuperAdmin(currentUser) && (onOpenSuperAdminConsole || onOpenPermissionsManage) && (
              <button
                type="button"
                onClick={onOpenSuperAdminConsole || onOpenPermissionsManage}
                className="p-2.5 rounded-[4px] text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] hover:border-[#1B4332]/50 dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 transition cursor-pointer flex items-center justify-center"
                title={onOpenSuperAdminConsole ? '최고 관리자 통합 콘솔 열기' : '팀원 권한 부여 관리'}
                aria-label={onOpenSuperAdminConsole ? '최고 관리자 통합 콘솔 열기' : '팀원 권한 부여 관리'}
              >
                <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
              </button>
            )}
            {onSwitchToMobileMode && (
              <button
                type="button"
                onClick={onSwitchToMobileMode}
                className="p-2.5 rounded-[4px] text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] hover:border-[#1B4332]/50 dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 transition cursor-pointer flex items-center justify-center"
                title="모바일 현장 컨시어지 뷰로 전환"
                aria-label="모바일 현장 컨시어지 뷰로 전환"
              >
                <Smartphone className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
              </button>
            )}
            {!isDemoMode && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="p-2.5 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center"
                title="개인 프로필 및 비상연락처 수정"
                aria-label="개인 프로필 및 비상연락처 수정"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onRefresh}
              className="p-2.5 rounded-[4px] text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] hover:border-[#1B4332]/50 dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 transition cursor-pointer flex items-center justify-center"
              title="마이페이지 새로고침"
              aria-label="마이페이지 새로고침"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="p-2.5 rounded-[4px] text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border-[#FECACA] dark:text-[#FCA5A5] dark:bg-[#2D1919] dark:hover:bg-[#3B2020] border dark:border-[#FCA5A5]/40 transition cursor-pointer flex items-center justify-center"
              title={isDemoMode ? '데모 체험 종료 및 로그인 화면으로' : '로그오프'}
              aria-label={isDemoMode ? '데모 체험 종료 및 로그인 화면으로' : '로그오프'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Active Project Briefing Strip for Member Landing */}
      {activeProject && (
        <section
          aria-label="참여 중인 비전트립 요약"
          className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5]">
              <span className="text-[#1B4332] dark:text-[#E2C38B]">{mask('참여 중인 프로젝트')}</span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/25">·</span>
              <span className="text-[#0F172A] dark:text-[#F7F4ED]">{mask(activeProject.country || activeProject.destination)}</span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/25">·</span>
              <span className="font-mono tabular-nums">{activeProject.startDate} ~ {activeProject.endDate}</span>
            </div>
            <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight truncate">
              {mask(activeProject.name)}
            </h2>
            {activeProject.leaderName && (
              <p className="text-[13.5px] text-[#475569] dark:text-[#C7C1B5]">
                {mask('인솔 담당')}: <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{activeProject.leaderName}</strong>
                {activeProject.leaderContact ? ` (${activeProject.leaderContact})` : ''}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onNavigateTab && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateTab('schedule')}
                  className="px-4 py-2 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>{mask('전체 사역 일정')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('landing')}
                  className="px-4 py-2 rounded-[4px] bg-white hover:bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1] hover:border-[#1B4332]/50 dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] border dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 text-[13.5px] font-bold transition cursor-pointer whitespace-nowrap"
                >
                  {mask('통합 캘린더')}
                </button>
              </>
            )}
            {onSwitchToMobileMode && (
              <button
                type="button"
                onClick={onSwitchToMobileMode}
                className="px-4 py-2 rounded-[4px] bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#1B4332] border-[#A7F3D0] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#E2C38B] border dark:border-[#E2C38B]/40 dark:hover:border-[#E2C38B] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>모바일 컨시어지 뷰</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Main Profile Info Card */}
      <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#ECFDF5] border-[#A7F3D0] text-[#1B4332] dark:bg-[#E2C38B]/18 border dark:border-[#E2C38B]/45 dark:text-[#E2C38B] font-extrabold text-xl flex items-center justify-center">
              {currentUser.name.slice(0, 1)}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-[20px] sm:text-[24px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">{currentUser.name}</h3>
                <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/25" aria-hidden="true">·</span>
                <span className="text-[15px] font-bold text-[#1B4332] dark:text-[#E2C38B]">
                  {currentUser.role === 'SUPER_ADMIN'
                    ? '최고 관리자'
                    : currentUser.role === 'PROJECT_ADMIN'
                    ? mask('사역팀장')
                    : currentUser.role === 'FINANCE_ADMIN'
                    ? '회계/재정'
                    : currentUser.role === 'LOGISTICS_ADMIN'
                    ? '총무/물류'
                    : '일반팀원'}
                </span>
                {linkedAttendee?.trainingStatus && (
                  <>
                    <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/25" aria-hidden="true">·</span>
                    <span className="text-[12.5px] text-[#B45309] bg-[#FFFBEB] border-[#FDE68A] dark:text-[#E2C38B] font-bold dark:bg-[#E2C38B]/15 border dark:border-[#E2C38B]/35 rounded-[4px] px-2.5 py-0.5">
                      {linkedAttendee.trainingStatus}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[15px] text-[#475569] dark:text-[#C7C1B5] mt-1 font-medium leading-relaxed">{mask(currentUser.organization)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-2.5 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center"
            title="프로필 수정"
            aria-label="프로필 수정"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>

        {/* Detailed Profile Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 text-[15px]">
          <div className="p-4 bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#302422] border dark:border-[#F7F4ED]/14 rounded-[4px]">
            <span className="text-[13px] text-[#64748B] dark:text-[#948E82] flex items-center gap-1.5 font-medium">
              <Phone className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" /> 연락처
            </span>
            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5 block font-mono tabular-nums text-[15px]">
              {currentUser.phone || linkedAttendee?.phone || '미등록'}
            </span>
          </div>

          <div className="p-4 bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#302422] border dark:border-[#F7F4ED]/14 rounded-[4px]">
            <span className="text-[13px] text-[#64748B] dark:text-[#948E82] flex items-center gap-1.5 font-medium">
              <Mail className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" /> 이메일
            </span>
            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5 block truncate text-[15px]">
              {currentUser.email}
            </span>
          </div>

          <div className="p-4 bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#302422] border dark:border-[#F7F4ED]/14 rounded-[4px]">
            <span className="text-[13px] text-[#64748B] dark:text-[#948E82] flex items-center gap-1.5 font-medium">
              <HeartPulse className="w-3.5 h-3.5 text-[#B91C1C] dark:text-[#FCA5A5]" /> 국내 비상연락망
            </span>
            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5 block truncate font-mono tabular-nums text-[15px]">
              {linkedAttendee?.emergencyContact || '미등록'}
            </span>
          </div>

          <div className="p-4 bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#302422] border dark:border-[#F7F4ED]/14 rounded-[4px]">
            <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-medium">식단 / 특이사항</span>
            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5 block truncate text-[15px]">
              {linkedAttendee?.dietaryReq || '특이사항 없음'}
            </span>
          </div>
        </div>

        {linkedAttendee?.notes && (
          <div className="mt-5 p-4 bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#302422] border dark:border-[#F7F4ED]/14 rounded-[4px] text-[15px] text-[#334155] dark:text-[#C7C1B5] leading-relaxed">
            <strong className="font-bold text-[#1B4332] dark:text-[#E2C38B] mr-2">{mask('개인 사역 및 기도제목:')}</strong>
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
              ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
              : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#1B4332]/50 hover:text-[#0F172A] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:hover:text-[#F7F4ED]'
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
              ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
              : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#1B4332]/50 hover:text-[#0F172A] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:hover:text-[#F7F4ED]'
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
              ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
              : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#1B4332]/50 hover:text-[#0F172A] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:hover:text-[#F7F4ED]'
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
              ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
              : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#1B4332]/50 hover:text-[#0F172A] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:hover:text-[#F7F4ED]'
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
              ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
              : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#1B4332]/50 hover:text-[#0F172A] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:hover:text-[#F7F4ED]'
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
            <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-5">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                    <h4 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">{mask('나의 배정 사역 일정')}</h4>
                  </div>
                  <span className="text-[13px] font-mono font-bold tabular-nums text-[#475569] dark:text-[#C7C1B5]">
                    {myEvents.length}건
                  </span>
                </div>

                {myEvents.length === 0 ? (
                  <div className="py-12 text-center text-[15px] text-[#64748B] dark:text-[#948E82] leading-relaxed">
                    {mask('본인이 담당자로 지정된 사역 일정이 없습니다.')}
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                    {myEvents.map((evt) => (
                      <div key={evt.id} className="py-4 first:pt-0 hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 px-2 rounded-[4px] transition min-h-[52px]">
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <div className="flex items-center gap-2.5">
                            <EditorialCategoryBadge category={evt.category} />
                            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                              {evt.date} ({evt.startTime} ~ {evt.endTime})
                            </span>
                          </div>
                          <span className="text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5]">{evt.status}</span>
                        </div>
                        <h5 className="font-bold text-[16px] text-[#0F172A] dark:text-[#F7F4ED] mt-2 leading-relaxed">{mask(evt.title)}</h5>
                        <div className="flex items-center gap-2 text-[14px] text-[#475569] dark:text-[#C7C1B5] mt-1.5">
                          <MapPin className="w-4 h-4 text-[#64748B] dark:text-[#948E82] shrink-0" />
                          <span>{mask(evt.location)}</span>
                        </div>
                        {evt.qtPassage && (
                          <div className="mt-2.5 text-[14px] text-[#1B4332] bg-[#ECFDF5] border-[#A7F3D0] dark:text-[#E2C38B] dark:bg-[#302422] px-3 py-2 border dark:border-[#F7F4ED]/14 rounded-[4px] leading-relaxed">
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
            <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-5">
                  <div className="flex items-center gap-2.5">
                    <CheckSquare className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                    <h4 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">나의 담당 준비 과제</h4>
                  </div>
                  <span className="text-[13px] font-mono font-bold tabular-nums text-[#475569] dark:text-[#C7C1B5]">
                    {myTasks.length}건
                  </span>
                </div>

                {myTasks.length === 0 ? (
                  <div className="py-12 text-center text-[15px] text-[#64748B] dark:text-[#948E82] leading-relaxed">
                    본인에게 할당된 준비 과제가 없습니다.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                    {myTasks.map((t) => (
                      <div
                        key={t.id}
                        className={`py-4 px-2 flex items-start gap-3.5 text-[15px] min-h-[52px] ${
                          t.status === '완료' ? 'opacity-60' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleTask(t.id)}
                          className="mt-0.5 text-[#475569] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] transition cursor-pointer shrink-0"
                          title={t.status === '완료' ? '미완료로 변경' : '완료로 표시'}
                          aria-label={t.status === '완료' ? '미완료로 변경' : '완료로 표시'}
                        >
                          <CheckCircle2
                            className={`w-5 h-5 ${t.status === '완료' ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#64748B] dark:text-[#948E82]'}`}
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-bold text-[15px] leading-relaxed ${
                                t.status === '완료' ? 'line-through text-[#64748B] dark:text-[#948E82]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
                              }`}
                            >
                              {mask(t.title)}
                            </span>
                            <span className="text-[12.5px] font-mono font-bold text-[#B45309] border-[#FDE68A] bg-[#FFFBEB] dark:text-[#E2C38B] border dark:border-[#E2C38B]/40 rounded-[4px] px-2 py-0.5 dark:bg-[#302422]">
                              {t.priority}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[13px] text-[#475569] dark:text-[#C7C1B5] mt-1.5">
                            <EditorialCategoryBadge category={t.category} />
                            <span className="flex items-center gap-1 font-mono tabular-nums">
                              <Clock className="w-3.5 h-3.5 text-[#64748B] dark:text-[#948E82]" />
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
            <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-5">
                <div className="flex items-center gap-2.5">
                  <Bed className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                  <h4 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">배정 숙소 및 룸메이트</h4>
                </div>
              </div>

              {myAccommodation ? (
                <div className="space-y-5 text-[15px]">
                  <div className="p-5 bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#302422] border dark:border-[#F7F4ED]/14 rounded-[4px]">
                    <div className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[18px]">{mask(myAccommodation.name)}</div>
                    <div className="flex items-center gap-2 text-[#475569] dark:text-[#C7C1B5] mt-2 text-[14px]">
                      <span>호실: <strong className="text-[#1B4332] dark:text-[#E2C38B]">{myAccommodation.roomNumber}</strong></span>
                      <span>·</span>
                      <span>유형: <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{myAccommodation.roomType}</strong></span>
                    </div>
                    <p className="text-[13px] text-[#64748B] dark:text-[#948E82] mt-2 leading-relaxed">{mask(myAccommodation.address)}</p>
                  </div>

                  <div>
                    <span className="font-bold text-[14px] text-[#0F172A] dark:text-[#F7F4ED] block mb-2.5">
                      같은 방 룸메이트 ({roommates.length}명)
                    </span>
                    {roommates.length === 0 ? (
                      <span className="text-[#64748B] dark:text-[#948E82] text-[14px]">혼자 사용하는 호실입니다.</span>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {roommates.map((r) => (
                          <span
                            key={r.id}
                            className="px-3 py-1.5 bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] dark:bg-[#302422] dark:text-[#F7F4ED] font-semibold text-[13px] border dark:border-[#F7F4ED]/16 rounded-[4px]"
                          >
                            {r.name} ({mask(r.role)})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[15px] text-[#64748B] dark:text-[#948E82]">
                  배정된 숙소 호실이 없습니다.
                </div>
              )}
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'vehicle') && (
            <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-5">
                <div className="flex items-center gap-2.5">
                  <Car className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                  <h4 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">배정 이동 차량</h4>
                </div>
              </div>

              {myVehicle ? (
                <div className="space-y-5 text-[15px]">
                  <div className="p-5 bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#302422] border dark:border-[#F7F4ED]/14 rounded-[4px]">
                    <div className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[18px]">{mask(myVehicle.name)}</div>
                    <div className="flex items-center gap-2 text-[#475569] dark:text-[#C7C1B5] mt-2 text-[14px]">
                      <span>차종: <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{myVehicle.model}</strong></span>
                      <span>·</span>
                      <span>차량번호: <strong className="text-[#1B4332] dark:text-[#E2C38B] font-mono">{myVehicle.licensePlate}</strong></span>
                    </div>
                    <div className="text-[13px] text-[#64748B] dark:text-[#948E82] mt-2 font-mono tabular-nums">
                      운전자: {myVehicle.driverName} ({myVehicle.driverContact})
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-[14px] text-[#0F172A] dark:text-[#F7F4ED] block mb-2.5">
                      함께 탑승하는 팀원 ({fellowPassengers.length}명)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {fellowPassengers.map((p) => (
                        <span
                          key={p.id}
                          className="px-3 py-1.5 bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] dark:bg-[#302422] dark:text-[#F7F4ED] font-semibold text-[13px] border dark:border-[#F7F4ED]/16 rounded-[4px]"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[15px] text-[#64748B] dark:text-[#948E82]">
                  배정된 수송 차량이 없습니다.
                </div>
              )}
            </div>
          )}
        </div>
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
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">연락처</label>
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full h-10 px-3.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-sm focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">
              새 비밀번호 / PIN 변경
            </label>
            <input
              type="password"
              placeholder="변경할 비밀번호 (미변경 시 비워둠)"
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              className="w-full h-10 px-3.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-sm focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
