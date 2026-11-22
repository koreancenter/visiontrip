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
    <div className="space-y-10 text-[#111111]">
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
          <div className="flex items-center gap-3 text-[14px] text-[#555555]">
            <span>
              {mask('배정 사역:')} <strong className="text-[#111111] font-bold">{myEvents.length}건</strong>
            </span>
            <span className="text-[#CBD5E1]">|</span>
            <span>
              담당 과제: <strong className="text-[#111111] font-bold">{myTasks.length}건</strong>
            </span>
            {myAccommodation && (
              <>
                <span className="text-[#CBD5E1]">|</span>
                <span>
                  숙소: <strong className="text-[#111111] font-bold">{mask(myAccommodation.name)} ({myAccommodation.roomNumber})</strong>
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
                className="p-2.5 text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
                title={onOpenSuperAdminConsole ? '최고 관리자 통합 콘솔 열기' : '팀원 권한 부여 관리'}
                aria-label={onOpenSuperAdminConsole ? '최고 관리자 통합 콘솔 열기' : '팀원 권한 부여 관리'}
              >
                <ShieldCheck className="w-4 h-4" />
              </button>
            )}
            {onSwitchToMobileMode && (
              <button
                type="button"
                onClick={onSwitchToMobileMode}
                className="p-2.5 text-[#111111] bg-[#FFFFFF] hover:bg-[#5BC2E7] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
                title="모바일 현장 컨시어지 뷰로 전환"
                aria-label="모바일 현장 컨시어지 뷰로 전환"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            )}
            {!isDemoMode && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="p-2.5 text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
                title="개인 프로필 및 비상연락처 수정"
                aria-label="개인 프로필 및 비상연락처 수정"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onRefresh}
              className="p-2.5 text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="마이페이지 새로고침"
              aria-label="마이페이지 새로고침"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="p-2.5 text-[#E53E3E] bg-[#FFFFFF] hover:bg-[#FEF2F2] border border-[#E2E8F0] hover:border-[#E53E3E] transition cursor-pointer flex items-center justify-center"
              title={isDemoMode ? '데모 체험 종료 및 포털로 돌아가기' : '로그아웃'}
              aria-label={isDemoMode ? '데모 체험 종료 및 포털로 돌아가기' : '로그아웃'}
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
          className="bg-[#F8F9FA] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold text-[#555555]">
              <span className="text-[#111111]">{mask('참여 중인 프로젝트')}</span>
              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
              <span className="text-[#111111]">{mask(activeProject.country || activeProject.destination)}</span>
              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
              <span className="font-mono tabular-nums">{activeProject.startDate} ~ {activeProject.endDate}</span>
            </div>
            <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#111111] tracking-tight truncate">
              {mask(activeProject.name)}
            </h2>
            {activeProject.leaderName && (
              <p className="text-[13.5px] text-[#555555]">
                {mask('인솔 담당')}: <strong className="text-[#111111]">{activeProject.leaderName}</strong>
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
                  className="px-4 py-2 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>{mask('전체 사역 일정')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('landing')}
                  className="px-4 py-2 bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111] border border-[#111111] text-[13.5px] font-bold transition cursor-pointer whitespace-nowrap"
                >
                  {mask('통합 캘린더')}
                </button>
              </>
            )}
            {onSwitchToMobileMode && (
              <button
                type="button"
                onClick={onSwitchToMobileMode}
                className="px-4 py-2 bg-[#FFFFFF] hover:bg-[#5BC2E7] text-[#111111] border border-[#E2E8F0] hover:border-[#111111] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>모바일 컨시어지 뷰</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Main Profile Info Card */}
      <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#111111] text-[#FFFFFF] font-extrabold text-xl flex items-center justify-center">
              {currentUser.name.slice(0, 1)}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-[20px] sm:text-[24px] font-bold text-[#111111]">{currentUser.name}</h3>
                <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                <span className="text-[15px] font-bold text-[#111111]">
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
                    <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                    <span className="text-[13px] text-[#111111] font-bold bg-[#5BC2E7] px-2.5 py-0.5">
                      {linkedAttendee.trainingStatus}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[15px] text-[#555555] mt-1 font-medium leading-relaxed">{mask(currentUser.organization)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-2.5 text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center"
            title="프로필 수정"
            aria-label="프로필 수정"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>

        {/* Detailed Profile Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#E2E8F0] text-[15px]">
          <div className="p-4 bg-[#F8F9FA] border border-[#E2E8F0]">
            <span className="text-[13px] text-[#555555] flex items-center gap-1.5 font-medium">
              <Phone className="w-3.5 h-3.5 text-[#111111]" /> 연락처
            </span>
            <span className="font-bold text-[#111111] mt-1.5 block font-mono tabular-nums text-[15px]">
              {currentUser.phone || linkedAttendee?.phone || '미등록'}
            </span>
          </div>

          <div className="p-4 bg-[#F8F9FA] border border-[#E2E8F0]">
            <span className="text-[13px] text-[#555555] flex items-center gap-1.5 font-medium">
              <Mail className="w-3.5 h-3.5 text-[#111111]" /> 이메일
            </span>
            <span className="font-bold text-[#111111] mt-1.5 block truncate text-[15px]">
              {currentUser.email}
            </span>
          </div>

          <div className="p-4 bg-[#F8F9FA] border border-[#E2E8F0]">
            <span className="text-[13px] text-[#555555] flex items-center gap-1.5 font-medium">
              <HeartPulse className="w-3.5 h-3.5 text-[#E53E3E]" /> 국내 비상연락망
            </span>
            <span className="font-bold text-[#111111] mt-1.5 block truncate font-mono tabular-nums text-[15px]">
              {linkedAttendee?.emergencyContact || '미등록'}
            </span>
          </div>

          <div className="p-4 bg-[#F8F9FA] border border-[#E2E8F0]">
            <span className="text-[13px] text-[#555555] block font-medium">식단 / 특이사항</span>
            <span className="font-bold text-[#111111] mt-1.5 block truncate text-[15px]">
              {linkedAttendee?.dietaryReq || '특이사항 없음'}
            </span>
          </div>
        </div>

        {linkedAttendee?.notes && (
          <div className="mt-5 p-4 bg-[#F8F9FA] border border-[#E2E8F0] text-[15px] text-[#555555] leading-relaxed">
            <strong className="font-bold text-[#111111] mr-2">{mask('개인 사역 및 기도제목:')}</strong>
            <span>{mask(linkedAttendee.notes)}</span>
          </div>
        )}
      </div>

      {/* Tab Navigation Filter (Icon-Only per RULE[AGENTS_md]) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`p-3 transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'all'
              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
              : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111]'
          }`}
          title="전체 보기"
          aria-label="전체 보기"
        >
          <BookOpen className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`p-3 transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'schedule'
              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
              : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111]'
          }`}
          title={mask('나의 사역 일정 필터')}
          aria-label={mask('나의 사역 일정 필터')}
        >
          <Calendar className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`p-3 transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'tasks'
              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
              : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111]'
          }`}
          title="나의 과제 필터"
          aria-label="나의 과제 필터"
        >
          <CheckSquare className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('lodging')}
          className={`p-3 transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'lodging'
              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
              : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111]'
          }`}
          title="숙소 정보 필터"
          aria-label="숙소 정보 필터"
        >
          <Bed className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vehicle')}
          className={`p-3 transition cursor-pointer flex items-center justify-center border ${
            activeTab === 'vehicle'
              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
              : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111]'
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
            <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-[#111111]" />
                    <h4 className="font-bold text-[20px] sm:text-[22px] text-[#111111]">{mask('나의 배정 사역 일정')}</h4>
                  </div>
                  <span className="text-[13px] font-mono font-bold tabular-nums text-[#555555]">
                    {myEvents.length}건
                  </span>
                </div>

                {myEvents.length === 0 ? (
                  <div className="py-12 text-center text-[15px] text-[#555555] leading-relaxed">
                    {mask('본인이 담당자로 지정된 사역 일정이 없습니다.')}
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                    {myEvents.map((evt) => (
                      <div key={evt.id} className="py-4 first:pt-0 hover:bg-[#F8F9FA] px-2 transition min-h-[52px]">
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <div className="flex items-center gap-2.5">
                            <EditorialCategoryBadge category={evt.category} />
                            <span className="font-bold text-[#111111] font-mono tabular-nums">
                              {evt.date} ({evt.startTime} ~ {evt.endTime})
                            </span>
                          </div>
                          <span className="text-[13px] font-bold text-[#555555]">{evt.status}</span>
                        </div>
                        <h5 className="font-bold text-[16px] text-[#111111] mt-2 leading-relaxed">{mask(evt.title)}</h5>
                        <div className="flex items-center gap-2 text-[14px] text-[#555555] mt-1.5">
                          <MapPin className="w-4 h-4 text-[#555555] shrink-0" />
                          <span>{mask(evt.location)}</span>
                        </div>
                        {evt.qtPassage && (
                          <div className="mt-2.5 text-[14px] text-[#111111] bg-[#F8F9FA] px-3 py-2 border border-[#E2E8F0] leading-relaxed">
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
            <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
                  <div className="flex items-center gap-2.5">
                    <CheckSquare className="w-5 h-5 text-[#111111]" />
                    <h4 className="font-bold text-[20px] sm:text-[22px] text-[#111111]">나의 담당 준비 과제</h4>
                  </div>
                  <span className="text-[13px] font-mono font-bold tabular-nums text-[#555555]">
                    {myTasks.length}건
                  </span>
                </div>

                {myTasks.length === 0 ? (
                  <div className="py-12 text-center text-[15px] text-[#555555] leading-relaxed">
                    본인에게 할당된 준비 과제가 없습니다.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] max-h-96 overflow-y-auto pr-1 custom-scrollbar">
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
                          className="mt-0.5 text-[#555555] hover:text-[#111111] transition cursor-pointer shrink-0"
                          title={t.status === '완료' ? '미완료로 변경' : '완료로 표시'}
                          aria-label={t.status === '완료' ? '미완료로 변경' : '완료로 표시'}
                        >
                          <CheckCircle2
                            className={`w-5 h-5 ${t.status === '완료' ? 'text-[#38A169]' : 'text-[#CBD5E1]'}`}
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-bold text-[15px] leading-relaxed ${
                                t.status === '완료' ? 'line-through text-[#555555]' : 'text-[#111111]'
                              }`}
                            >
                              {mask(t.title)}
                            </span>
                            <span className="text-[13px] font-mono font-bold text-[#111111] border border-[#111111] px-2 py-0.5 bg-[#F8F9FA]">
                              {t.priority}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[13px] text-[#555555] mt-1.5">
                            <EditorialCategoryBadge category={t.category} />
                            <span className="flex items-center gap-1 font-mono tabular-nums">
                              <Clock className="w-3.5 h-3.5" />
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
            <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
                <div className="flex items-center gap-2.5">
                  <Bed className="w-5 h-5 text-[#111111]" />
                  <h4 className="font-bold text-[20px] sm:text-[22px] text-[#111111]">배정 숙소 및 룸메이트</h4>
                </div>
              </div>

              {myAccommodation ? (
                <div className="space-y-5 text-[15px]">
                  <div className="p-5 bg-[#F8F9FA] border border-[#E2E8F0]">
                    <div className="font-bold text-[#111111] text-[18px]">{mask(myAccommodation.name)}</div>
                    <div className="flex items-center gap-2 text-[#555555] mt-2 text-[14px]">
                      <span>호실: <strong className="text-[#111111]">{myAccommodation.roomNumber}</strong></span>
                      <span>·</span>
                      <span>유형: <strong className="text-[#111111]">{myAccommodation.roomType}</strong></span>
                    </div>
                    <p className="text-[13px] text-[#555555] mt-2 leading-relaxed">{mask(myAccommodation.address)}</p>
                  </div>

                  <div>
                    <span className="font-bold text-[14px] text-[#111111] block mb-2.5">
                      같은 방 룸메이트 ({roommates.length}명)
                    </span>
                    {roommates.length === 0 ? (
                      <span className="text-[#555555] text-[14px]">혼자 사용하는 호실입니다.</span>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {roommates.map((r) => (
                          <span
                            key={r.id}
                            className="px-3 py-1.5 bg-[#F8F9FA] text-[#111111] font-semibold text-[13px] border border-[#E2E8F0]"
                          >
                            {r.name} ({mask(r.role)})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[15px] text-[#555555]">
                  배정된 숙소 호실이 없습니다.
                </div>
              )}
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'vehicle') && (
            <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
                <div className="flex items-center gap-2.5">
                  <Car className="w-5 h-5 text-[#111111]" />
                  <h4 className="font-bold text-[20px] sm:text-[22px] text-[#111111]">배정 이동 차량</h4>
                </div>
              </div>

              {myVehicle ? (
                <div className="space-y-5 text-[15px]">
                  <div className="p-5 bg-[#F8F9FA] border border-[#E2E8F0]">
                    <div className="font-bold text-[#111111] text-[18px]">{mask(myVehicle.name)}</div>
                    <div className="flex items-center gap-2 text-[#555555] mt-2 text-[14px]">
                      <span>차종: <strong className="text-[#111111]">{myVehicle.model}</strong></span>
                      <span>·</span>
                      <span>차량번호: <strong className="text-[#111111] font-mono">{myVehicle.licensePlate}</strong></span>
                    </div>
                    <div className="text-[13px] text-[#555555] mt-2 font-mono tabular-nums">
                      운전자: {myVehicle.driverName} ({myVehicle.driverContact})
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-[14px] text-[#111111] block mb-2.5">
                      함께 탑승하는 팀원 ({fellowPassengers.length}명)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {fellowPassengers.map((p) => (
                        <span
                          key={p.id}
                          className="px-3 py-1.5 bg-[#F8F9FA] text-[#111111] font-semibold text-[13px] border border-[#E2E8F0]"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[15px] text-[#555555]">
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
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">연락처</label>
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full h-10 px-3.5 bg-white border border-zinc-300 rounded-xl text-zinc-950 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              새 비밀번호 / PIN 변경
            </label>
            <input
              type="password"
              placeholder="변경할 비밀번호 (미변경 시 비워둠)"
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              className="w-full h-10 px-3.5 bg-white border border-zinc-300 rounded-xl text-zinc-950 placeholder:text-zinc-400 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
