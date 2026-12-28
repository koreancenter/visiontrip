import { useState, useMemo } from 'react';
import {
  Calendar,
  Bed,
  CheckSquare,
  Phone,
  X,
  RefreshCw,
  WifiOff,
  Send,
  Shield,
  Menu,
  Check,
  ChevronDown,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { ThemeSelector } from '../ThemeSelector';
import {
  ScheduleEvent,
  Task,
  Accommodation,
  Vehicle,
  Attendee,
  Venue,
  Vendor,
  VisionTripProject,
  UserAccount,
} from '../../types';
import { formatDateStr } from '../../utils/format';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from '../BaseModal';
import { IntroPageId } from '../ViTAFooter';
import { EffectiveProjectAccess, SHORT_ROLE_LABELS } from '../../utils/permissions';
import { MobileTodayTab } from './MobileTodayTab';
import { MobileLogisticsTab } from './MobileLogisticsTab';
import { MobileTasksTab } from './MobileTasksTab';
import { MobileEmergencyTab } from './MobileEmergencyTab';
import { MobileMoreSheet } from './MobileMoreSheet';

interface MobileConciergeViewProps {
  currentUser: UserAccount | null;
  activeProject: VisionTripProject | null;
  projects?: VisionTripProject[];
  onActivateProject?: (projectId: string) => Promise<void>;
  events: ScheduleEvent[];
  tasks: Task[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  attendees: Attendee[];
  venues: Venue[];
  vendors: Vendor[];
  onToggleTask: (taskId: string) => Promise<void>;
  onAddTask?: (task: Partial<Task>) => Promise<void>;
  onSwitchToDesktopMode: () => void;
  onOpenLogin: () => void;
  onLogout?: () => void;
  serverStatus: 'connected' | 'connecting' | 'error';
  isOnline: boolean;
  isSyncing: boolean;
  pendingSyncCount: number;
  lastSyncTime?: number | null;
  onManualSync: () => void;
  onOpenIntro?: (page?: IntroPageId) => void;
  isDemoMode?: boolean;
  effectiveAccess?: EffectiveProjectAccess;
  canJoinViaCode?: boolean;
  onOpenJoinProject?: () => void;
}

type MobileTab = 'today' | 'logistics' | 'tasks' | 'emergency';

export function MobileConciergeView({
  currentUser,
  activeProject,
  projects = [],
  onActivateProject,
  events = [],
  tasks = [],
  accommodations = [],
  vehicles = [],
  attendees = [],
  venues = [],
  vendors = [],
  onToggleTask,
  onAddTask,
  onSwitchToDesktopMode,
  onOpenLogin,
  onLogout,
  serverStatus,
  isOnline,
  isSyncing,
  pendingSyncCount,
  lastSyncTime = null,
  onManualSync,
  onOpenIntro,
  isDemoMode = false,
  effectiveAccess,
  canJoinViaCode = false,
  onOpenJoinProject,
}: MobileConciergeViewProps) {
  const { isCamouflage, toggleCamouflage, mask, terms } = useSecurityCamouflage();
  const isAdminFieldView = Boolean(
    effectiveAccess?.isSuperAdmin || effectiveAccess?.effectiveRole === 'PROJECT_ADMIN'
  );
  const canManageTasks = effectiveAccess
    ? effectiveAccess.permissions.canManageTasks
    : false;
  const mobileRoleBadge = effectiveAccess
    ? `${SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]}${
        effectiveAccess.duty ? ` · ${effectiveAccess.duty}` : ''
      }`
    : SHORT_ROLE_LABELS[currentUser?.role || 'GUEST'];

  const [activeTab, setActiveTab] = useState<MobileTab>('today');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<Task['category']>('물품/패킹');
  const [newTaskAssignee, setNewTaskAssignee] = useState<string>('공통');
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSInstallGuide, setShowIOSInstallGuide] = useState(false);

  // Find linked attendee for current logged-in user
  const linkedAttendee = useMemo(() => {
    if (!currentUser) return null;
    return (
      (attendees || []).find(
        (a) =>
          a &&
          (a.id === currentUser.attendeeId ||
            (a.name || '').trim().toLowerCase() === (currentUser.name || '').trim().toLowerCase())
      ) || null
    );
  }, [currentUser, attendees]);

  // Unique sorted dates from events list
  const uniqueDates = useMemo(() => {
    const dates = Array.from(new Set((events || []).map((e) => e?.date).filter(Boolean))).sort();
    if (dates.length > 0) return dates;
    return [formatDateStr(new Date())];
  }, [events]);

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const todayStr = formatDateStr(new Date());
    if (uniqueDates.includes(todayStr)) return todayStr;
    return uniqueDates[0] || todayStr;
  });

  // Filter events for selected day
  const dayEvents = useMemo(() => {
    return (events || [])
      .filter((e) => e && e.date === selectedDate && !e.isArchived)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  }, [events, selectedDate]);

  // Today's QT & Prayer
  const dayQtAndPrayer = useMemo(() => {
    const withQt = (dayEvents || []).find((e) => e && (e.qtPassage || e.prayerTopic));
    return {
      passage: withQt?.qtPassage || '',
      prayer: withQt?.prayerTopic || '',
    };
  }, [dayEvents]);

  // User's assigned accommodation
  const myAccommodation = useMemo(() => {
    if (!linkedAttendee) return (accommodations || [])[0] || null;
    return (
      (accommodations || []).find((acc) => {
        if (!acc) return false;
        if (linkedAttendee.accommodationId === acc.id) return true;
        if (acc.assignedAttendeeIds?.includes(linkedAttendee.id)) return true;
        return false;
      }) ||
      (accommodations || [])[0] ||
      null
    );
  }, [accommodations, linkedAttendee]);

  // Roommates
  const roommates = useMemo(() => {
    if (!myAccommodation) return [];
    return (attendees || []).filter(
      (a) =>
        a &&
        myAccommodation.assignedAttendeeIds?.includes(a.id) &&
        (!linkedAttendee || a.id !== linkedAttendee.id)
    );
  }, [myAccommodation, attendees, linkedAttendee]);

  // User's assigned vehicle
  const myVehicle = useMemo(() => {
    if (!linkedAttendee) return (vehicles || [])[0] || null;
    return (
      (vehicles || []).find((v) => v && v.assignedAttendeeIds?.includes(linkedAttendee.id)) ||
      (vehicles || [])[0] ||
      null
    );
  }, [vehicles, linkedAttendee]);

  // Vehicle co-passengers
  const coPassengers = useMemo(() => {
    if (!myVehicle) return [];
    return (attendees || []).filter(
      (a) =>
        a &&
        myVehicle.assignedAttendeeIds?.includes(a.id) &&
        (!linkedAttendee || a.id !== linkedAttendee.id)
    );
  }, [myVehicle, attendees, linkedAttendee]);

  // Filter tasks assigned to current user
  const myTasks = useMemo(() => {
    if (!currentUser && !linkedAttendee) return tasks;
    const userName = currentUser?.name || linkedAttendee?.name || '';
    return tasks.filter((t) => {
      if (!t.assignee) return true;
      return t.assignee.includes(userName);
    });
  }, [tasks, currentUser, linkedAttendee]);

  const pendingTaskCount = useMemo(() => {
    const source = isAdminFieldView ? tasks : myTasks;
    return source.filter((t) => t && t.status !== '완료').length;
  }, [isAdminFieldView, tasks, myTasks]);

  const logisticsTotals = useMemo(() => {
    const totalAccCapacity = (accommodations || []).reduce(
      (sum, a) => sum + (Number(a?.capacity) || 0),
      0
    );
    const totalAccAssigned = (accommodations || []).reduce(
      (sum, a) => sum + (a?.assignedAttendeeIds?.length || 0),
      0
    );
    const totalVehCapacity = (vehicles || []).reduce(
      (sum, v) => sum + (Number(v?.capacity) || 0),
      0
    );
    const totalVehAssigned = (vehicles || []).reduce(
      (sum, v) => sum + (v?.assignedAttendeeIds?.length || 0),
      0
    );
    return {
      totalAccCapacity,
      totalAccAssigned,
      totalVehCapacity,
      totalVehAssigned,
    };
  }, [accommodations, vehicles]);

  // Active or upcoming spotlight event for 1-second scan on Today tab
  const spotlightEvent = useMemo(() => {
    if (!dayEvents || dayEvents.length === 0) return null;
    const nextPending = dayEvents.find((e) => e.status !== '완료');
    return nextPending || dayEvents[0];
  }, [dayEvents]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !onAddTask) return;
    await onAddTask({
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      status: '대기',
      assignee: isAdminFieldView
        ? newTaskAssignee || '공통'
        : currentUser?.name || linkedAttendee?.name || '공통',
    });
    setNewTaskTitle('');
    setNewTaskAssignee('공통');
    setIsNewTaskModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-elevated dark:bg-canvas text-ink flex flex-col font-sans pb-24 antialiased selection:bg-accent selection:text-accent-ink">
      {/* Top Mobile Concierge Header (Compact 56px, Icon-Only 44x44px Controls) */}
      <header className="sticky top-0 z-40 bg-surface/95 dark:bg-elevated/95 backdrop-blur-md border-b border-line px-3.5 sm:px-4 py-1.5">
        <div className="flex items-center justify-between gap-2 min-h-[44px]">
          {/* Brand & Active Project Switcher Trigger */}
          <button
            type="button"
            onClick={() => setIsMoreSheetOpen(true)}
            className="flex items-center gap-2.5 min-w-0 text-left py-1 pr-2 cursor-pointer group"
            title={mask('프로젝트 전환 및 메뉴 열기')}
          >
            <div className="w-8 h-8 rounded-[4px] bg-accent text-accent-ink group-hover:bg-accent-hover flex items-center justify-center font-serif lining-nums font-bold text-sm tracking-tight transition shrink-0">
              V
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-ink-secondary truncate">
                <span className="text-ink">{terms.brandName}</span>
                <span aria-hidden="true">·</span>
                <span className={isAdminFieldView ? 'text-accent font-extrabold' : 'text-ink-secondary'}>
                  {isAdminFieldView
                    ? effectiveAccess?.isSuperAdmin
                      ? '현장 운영 (관리자)'
                      : '현장 운영 (팀 리더)'
                    : '팀 멤버 현장 뷰'}
                </span>
                <span aria-hidden="true">·</span>
                <span className={!isOnline ? 'text-status-coral' : serverStatus === 'connected' ? 'text-status-emerald' : 'text-ink-secondary'}>
                  {!isOnline ? '오프라인' : isSyncing ? '동기화 중' : '온라인'}
                </span>
              </div>
              <div className="flex items-center gap-1 min-w-0">
                <h1 className="text-[14.5px] font-bold tracking-tight text-ink-secondary truncate max-w-[155px] sm:max-w-[260px]">
                  {mask(activeProject?.name) || terms.brandSub}
                </h1>
                {projects.length > 1 && (
                  <ChevronDown className="w-3.5 h-3.5 text-ink-muted group-hover:text-ink dark:text-ink-secondary dark:group-hover:text-ink shrink-0" />
                )}
              </div>
            </div>
          </button>

          {/* Right: Icon-Only Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* 1. 6-Theme Selector */}
            <ThemeSelector variant="popover" size="md" />

            {/* 2. Security Camouflage Toggle (Alt+C mobile equivalent) */}
            <button
              type="button"
              onClick={toggleCamouflage}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border transition flex items-center justify-center cursor-pointer ${
                isCamouflage
                  ? 'bg-highlight border-highlight text-white dark:bg-accent dark:border-accent dark:text-accent-ink'
                  : 'bg-elevated hover:bg-surface-hover-strong border-line-strong text-ink-secondary dark:text-ink'
              }`}
              title={isCamouflage ? '보안 마스킹 ON (클릭하여 해제)' : '보안 마스킹 OFF (클릭하여 활성화)'}
              aria-label={isCamouflage ? '보안 마스킹 해제' : '보안 마스킹 활성화'}
              aria-pressed={isCamouflage}
            >
              <Shield className="w-4 h-4" />
            </button>

            {/* 3. Sync / Offline Status Action */}
            <button
              type="button"
              onClick={onManualSync}
              disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-elevated hover:bg-surface-hover-strong border border-line-strong text-ink-secondary dark:text-ink transition flex items-center justify-center cursor-pointer disabled:opacity-45"
              title={
                isSyncing
                  ? '서버와 동기화 중...'
                  : !isOnline
                  ? `오프라인 모드 (${pendingSyncCount}건 대기)`
                  : pendingSyncCount > 0
                  ? `${pendingSyncCount}건의 오프라인 변경사항 동기화`
                  : '서버와 수동 동기화'
              }
              aria-label={
                isSyncing
                  ? '서버와 동기화 중'
                  : !isOnline
                  ? `오프라인 모드 (${pendingSyncCount}건 대기)`
                  : pendingSyncCount > 0
                  ? `${pendingSyncCount}건 동기화`
                  : '수동 동기화'
              }
            >
              {!isOnline && pendingSyncCount === 0 ? (
                <WifiOff className="w-4 h-4 text-status-coral" />
              ) : (
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-accent' : ''}`} />
              )}
              {pendingSyncCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-status-coral text-white dark:text-accent-ink font-bold text-[11px] flex items-center justify-center leading-none tabular-nums">
                  {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                </span>
              )}
            </button>

            {/* 4. More / Account / System Sheet Trigger */}
            <button
              type="button"
              onClick={() => setIsMoreSheetOpen(true)}
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-elevated hover:bg-accent hover:text-accent-ink border border-line-strong hover:border-accent text-ink dark:hover:bg-accent-hover transition flex items-center justify-center cursor-pointer"
              title="계정, 프로젝트 전환, 데스크탑 모드 및 안내 메뉴"
              aria-label="전체 메뉴 및 계정 열기"
            >
              <Menu className="w-5 h-5" />
              {!isInstalled && (isInstallable || isIOS) && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent border border-surface" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* iOS PWA Install Guide Banner */}
      {showIOSInstallGuide && (
        <div className="bg-status-blue-soft border-b border-status-blue-border px-4 py-3.5 text-[14px] text-ink flex items-center justify-between gap-3">
          <span className="leading-relaxed font-medium">
            Safari 하단 공유 버튼(⎋) → <strong className="text-status-blue">[홈 화면에 추가]</strong>를 눌러 오프라인 현장 앱으로 설치하세요.
          </span>
          <button
            type="button"
            onClick={() => setShowIOSInstallGuide(false)}
            className="w-11 h-11 rounded-[4px] hover:bg-surface dark:hover:bg-elevated border border-transparent hover:border-status-blue-border flex items-center justify-center shrink-0 cursor-pointer text-ink-secondary hover:text-ink"
            title="안내 닫기"
            aria-label="안내 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Copy Toast Notification */}
      {copiedText && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-ink text-surface dark:bg-highlight-soft dark:text-ink border border-accent shadow-2xl text-[13.5px] font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-status-emerald dark:text-accent" />
          <span>{copiedText} 복사되었습니다</span>
        </div>
      )}

      {/* Main Tab Content (Compact Mobile Spacing for Fast Field Scanning) */}
      <main className="flex-1 px-3.5 sm:px-4 py-4 sm:py-6 max-w-lg mx-auto w-full space-y-5">
        {/* Admin Multi-Project Quick Switcher Strip */}
        {isAdminFieldView && projects.length > 1 && onActivateProject && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none" aria-label="프로젝트 빠른 전환">
            {projects.map((proj) => {
              const isSelected = proj.id === activeProject?.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => !isSelected && onActivateProject(proj.id)}
                  className={`px-3 py-1.5 rounded-lg border text-[12px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                    isSelected
                      ? 'bg-accent text-accent-ink border-accent'
                      : 'bg-surface text-ink-secondary border-line-strong hover:border-accent hover:text-ink'
                  }`}
                >
                  {mask(proj.country ? `${proj.country} · ${proj.name.slice(0, 10)}` : proj.name.slice(0, 14))}
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'today' && (
          <MobileTodayTab
            isAdminFieldView={isAdminFieldView}
            attendees={attendees}
            accommodations={accommodations}
            vehicles={vehicles}
            tasks={tasks}
            pendingTaskCount={pendingTaskCount}
            uniqueDates={uniqueDates}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            spotlightEvent={spotlightEvent}
            dayQtAndPrayer={dayQtAndPrayer}
            dayEvents={dayEvents}
            onCopy={handleCopy}
            onSwitchTab={setActiveTab}
          />
        )}

        {activeTab === 'logistics' && (
          <MobileLogisticsTab
            isAdminFieldView={isAdminFieldView}
            currentUser={currentUser}
            activeProject={activeProject}
            linkedAttendee={linkedAttendee}
            effectiveAccess={effectiveAccess}
            mobileRoleBadge={mobileRoleBadge}
            accommodations={accommodations}
            vehicles={vehicles}
            attendees={attendees}
            myAccommodation={myAccommodation}
            roommates={roommates}
            myVehicle={myVehicle}
            coPassengers={coPassengers}
            logisticsTotals={logisticsTotals}
            onCopy={handleCopy}
            onOpenLogin={onOpenLogin}
          />
        )}

        {activeTab === 'tasks' && (
          <MobileTasksTab
            isAdminFieldView={isAdminFieldView}
            canManageTasks={canManageTasks}
            tasks={tasks}
            myTasks={myTasks}
            onToggleTask={onToggleTask}
            onOpenNewTaskModal={onAddTask ? () => setIsNewTaskModalOpen(true) : undefined}
          />
        )}

        {activeTab === 'emergency' && (
          <MobileEmergencyTab
            isAdminFieldView={isAdminFieldView}
            activeProject={activeProject}
            attendees={attendees}
            vendors={vendors}
            venues={venues}
            onCopy={handleCopy}
          />
        )}
      </main>

      {/* New Task Modal */}
      <BaseModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        size="md"
        onSubmit={handleCreateTask}
        icon={<CheckSquare className="w-4 h-4 text-accent" />}
        title="새 과제 / 개인 준비물"
        subtitle="개인 패킹 물품 또는 사역 준비 과제를 빠르게 등록합니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setIsNewTaskModalOpen(false)}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              type="submit"
              variant="primary"
              icon={<Send className="w-4 h-4" />}
              label="과제 저장"
            />
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">내용 / 물품명</label>
            <input
              type="text"
              required
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="예: 상비약 챙기기, 통역 자료 복사"
              className="w-full h-11 px-3.5 text-[16px] rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">분류</label>
            <select
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value as Task['category'])}
              className="w-full h-11 px-3.5 text-[16px] rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink focus:outline-none focus:border-accent"
            >
              <option value="물품/패킹" className="bg-surface text-ink">물품/패킹</option>
              <option value="사역준비/대본" className="bg-surface text-ink">{mask('사역준비/대본')}</option>
              <option value="영적훈련/기도" className="bg-surface text-ink">{mask('영적훈련/기도')}</option>
              <option value="행정/여권비자" className="bg-surface text-ink">행정/여권비자</option>
              <option value="미디어/보고" className="bg-surface text-ink">미디어/보고</option>
              <option value="기타" className="bg-surface text-ink">기타</option>
            </select>
          </div>
          {isAdminFieldView && (
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">담당자 배정</label>
              <select
                value={newTaskAssignee}
                onChange={(e) => setNewTaskAssignee(e.target.value)}
                className="w-full h-11 px-3.5 text-[15px] rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink focus:outline-none focus:border-accent"
              >
                <option value="공통" className="bg-surface text-ink">전체 공통</option>
                {attendees.map((att) => (
                  <option key={att.id} value={att.name} className="bg-surface text-ink">
                    {att.name} ({mask(att.position || att.role)})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </BaseModal>

      <MobileMoreSheet
        isOpen={isMoreSheetOpen}
        onClose={() => setIsMoreSheetOpen(false)}
        currentUser={currentUser}
        activeProject={activeProject}
        projects={projects}
        onActivateProject={onActivateProject}
        isDemoMode={isDemoMode}
        isAdminFieldView={isAdminFieldView}
        effectiveAccess={effectiveAccess}
        mobileRoleBadge={mobileRoleBadge}
        isOnline={isOnline}
        lastSyncTime={lastSyncTime}
        pendingSyncCount={pendingSyncCount}
        canJoinViaCode={canJoinViaCode}
        onOpenJoinProject={onOpenJoinProject}
        isInstalled={isInstalled}
        isInstallable={isInstallable}
        isIOS={isIOS}
        onInstallPWA={install}
        onShowIOSGuide={() => setShowIOSInstallGuide((prev) => !prev)}
        onSwitchToDesktopMode={onSwitchToDesktopMode}
        onOpenIntro={onOpenIntro}
        onOpenLogin={onOpenLogin}
        onLogout={onLogout}
      />

      {/* ==================== 4-TAB BOTTOM CONCIERGE BAR (Thumb Zone) ==================== */}
      <nav
        aria-label="모바일 하단 내비게이션"
        className="fixed bottom-0 inset-x-0 z-40 bg-surface/95 dark:bg-elevated/95 backdrop-blur-md border-t border-line pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 items-stretch">
          {/* Tab 1: Today */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            aria-current={activeTab === 'today' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'today'
                ? 'text-accent'
                : 'text-ink-muted hover:text-ink dark:text-ink-secondary dark:hover:text-ink'
            }`}
            title={mask('오늘 일정')}
            aria-label={mask('오늘 일정')}
          >
            {activeTab === 'today' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-accent" />
            )}
            <Calendar className="w-5 h-5" />
            <span className="text-[11.5px] font-bold tracking-tight whitespace-nowrap">오늘 일정</span>
          </button>

          {/* Tab 2: Logistics */}
          <button
            type="button"
            onClick={() => setActiveTab('logistics')}
            aria-current={activeTab === 'logistics' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'logistics'
                ? 'text-accent'
                : 'text-ink-muted hover:text-ink dark:text-ink-secondary dark:hover:text-ink'
            }`}
            title="숙소·차량"
            aria-label="숙소·차량"
          >
            {activeTab === 'logistics' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-accent" />
            )}
            <Bed className="w-5 h-5" />
            <span className="text-[11.5px] font-bold tracking-tight whitespace-nowrap">
              {isAdminFieldView ? '현장 배정' : '숙소·차량'}
            </span>
          </button>

          {/* Tab 3: Tasks */}
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            aria-current={activeTab === 'tasks' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'tasks'
                ? 'text-accent'
                : 'text-ink-muted hover:text-ink dark:text-ink-secondary dark:hover:text-ink'
            }`}
            title={
              pendingTaskCount > 0
                ? `${isAdminFieldView ? '전체 과제' : '내 준비물'} (미완료 ${pendingTaskCount}건)`
                : isAdminFieldView
                ? '전체 과제'
                : '내 준비물'
            }
            aria-label={
              pendingTaskCount > 0
                ? `${isAdminFieldView ? '전체 과제' : '내 준비물'} 미완료 ${pendingTaskCount}건`
                : isAdminFieldView
                ? '전체 과제'
                : '내 준비물'
            }
          >
            {activeTab === 'tasks' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-accent" />
            )}
            <div className="relative">
              <CheckSquare className="w-5 h-5" />
              {pendingTaskCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-accent-ink text-[11px] font-extrabold flex items-center justify-center leading-none tabular-nums">
                  {pendingTaskCount > 9 ? '9+' : pendingTaskCount}
                </span>
              )}
            </div>
            <span className="text-[11.5px] font-bold tracking-tight whitespace-nowrap">
              {isAdminFieldView ? '전체 과제' : '내 준비물'}
            </span>
          </button>

          {/* Tab 4: Emergency */}
          <button
            type="button"
            onClick={() => setActiveTab('emergency')}
            aria-current={activeTab === 'emergency' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'emergency'
                ? 'text-accent'
                : 'text-ink-muted hover:text-ink dark:text-ink-secondary dark:hover:text-ink'
            }`}
            title={mask(isAdminFieldView ? '팀·비상망' : '비상연락')}
            aria-label={mask(isAdminFieldView ? '팀·비상망' : '비상연락')}
          >
            {activeTab === 'emergency' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-accent" />
            )}
            <Phone className="w-5 h-5" />
            <span className="text-[11.5px] font-bold tracking-tight whitespace-nowrap">
              {isAdminFieldView ? '팀·비상망' : '비상연락'}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
