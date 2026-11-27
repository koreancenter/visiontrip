import { useState, useMemo } from 'react';
import {
  Calendar,
  Bed,
  Car,
  CheckSquare,
  Phone,
  MapPin,
  CheckCircle2,
  Circle,
  Plus,
  X,
  MessageCircle,
  Copy,
  BookOpen,
  Monitor,
  RefreshCw,
  WifiOff,
  LogIn,
  LogOut,
  Send,
  Download,
  Shield,
  Menu,
  Check,
  ChevronDown,
  Zap,
  Sun,
  Moon,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useFieldPower } from '../../context/FieldPowerContext';
import { useTheme } from '../../context/ThemeContext';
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
import { EditorialCategoryBadge } from '../EditorialCategoryBadge';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from '../BaseModal';
import { IntroPageId } from '../ViTAFooter';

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
}: MobileConciergeViewProps) {
  const { isCamouflage, toggleCamouflage, mask, terms } = useSecurityCamouflage();
  const { isDark, toggleTheme } = useTheme();
  const {
    effectiveType,
    isSlowNetwork,
    dataSaverPreference,
    isDataSaverActive,
    cycleDataSaverPreference,
  } = useFieldPower();
  const [activeTab, setActiveTab] = useState<MobileTab>('today');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [showAllRoommates, setShowAllRoommates] = useState(false);
  const [showAllCoPassengers, setShowAllCoPassengers] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<Task['category']>('물품/패킹');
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

  // Filter tasks (User assigned or general)
  const myTasks = useMemo(() => {
    if (!currentUser && !linkedAttendee) return tasks;
    const userName = currentUser?.name || linkedAttendee?.name || '';
    return tasks.filter((t) => {
      if (!t.assignee) return true;
      return t.assignee.includes(userName);
    });
  }, [tasks, currentUser, linkedAttendee]);

  const pendingTaskCount = useMemo(
    () => myTasks.filter((t) => t && t.status !== '완료').length,
    [myTasks]
  );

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
      assignee: currentUser?.name || linkedAttendee?.name || '공통',
    });
    setNewTaskTitle('');
    setIsNewTaskModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#1A1110] text-[#0F172A] dark:text-[#F7F4ED] flex flex-col font-sans pb-24 antialiased selection:bg-[#1B4332] selection:text-white dark:selection:bg-[#E2C38B] dark:selection:text-[#1A1110]">
      {/* Top Mobile Concierge Header (Compact 56px, Icon-Only 44x44px Controls) */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#211715]/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 px-3.5 sm:px-4 py-1.5">
        <div className="flex items-center justify-between gap-2 min-h-[44px]">
          {/* Brand & Active Project Switcher Trigger */}
          <button
            type="button"
            onClick={() => setIsMoreSheetOpen(true)}
            className="flex items-center gap-2.5 min-w-0 text-left py-1 pr-2 cursor-pointer group"
            title={mask('프로젝트 전환 및 메뉴 열기')}
          >
            <div className="w-8 h-8 rounded-[4px] bg-[#1B4332] text-white group-hover:bg-[#143326] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:group-hover:bg-[#E2C38B] flex items-center justify-center font-serif lining-nums font-bold text-sm tracking-tight transition shrink-0">
              V
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#475569] dark:text-[#C7C1B5] truncate">
                <span className="text-[#0F172A] dark:text-[#F7F4ED]">{terms.brandName}</span>
                <span aria-hidden="true">·</span>
                <span className={!isOnline ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : serverStatus === 'connected' ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#475569] dark:text-[#C7C1B5]'}>
                  {!isOnline ? '오프라인' : isSyncing ? '동기화 중' : '온라인'}
                </span>
              </div>
              <div className="flex items-center gap-1 min-w-0">
                <h1 className="text-[14.5px] font-bold tracking-tight text-[#475569] dark:text-[#C7C1B5] truncate max-w-[155px] sm:max-w-[260px]">
                  {mask(activeProject?.name) || terms.brandSub}
                </h1>
                {projects.length > 1 && (
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#0F172A] dark:text-[#C7C1B5] dark:group-hover:text-[#F7F4ED] shrink-0" />
                )}
              </div>
            </div>
          </button>

          {/* Right: 44x44px Icon-Only Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* 1. Night / Field Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border transition flex items-center justify-center cursor-pointer ${
                isDark
                  ? 'bg-[#302422] border-[#E2C38B]/40 text-[#E2C38B] hover:bg-[#3B2D2A]'
                  : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] border-[#CBD5E1] text-[#334155] hover:border-[#1B4332] hover:text-[#1B4332]'
              }`}
              title={isDark ? '야간 / 저조도 현장 모드 ON (주간 라이트 모드로 전환)' : '주간 워크스페이스 모드 (야간 / 저조도 현장 모드로 전환)'}
              aria-label={isDark ? '주간 라이트 모드로 전환' : '야간 저조도 현장 모드로 전환'}
              aria-pressed={isDark}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* 2. Security Camouflage Toggle (Alt+C mobile equivalent) */}
            <button
              type="button"
              onClick={toggleCamouflage}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border transition flex items-center justify-center cursor-pointer ${
                isCamouflage
                  ? 'bg-[#B45309] border-[#B45309] text-white dark:bg-[#E2C38B] dark:border-[#E2C38B] dark:text-[#1A1110]'
                  : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] border-[#CBD5E1] text-[#334155] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:text-[#F7F4ED]'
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
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:text-[#F7F4ED] transition flex items-center justify-center cursor-pointer disabled:opacity-45"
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
                <WifiOff className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5]" />
              ) : (
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-[#1B4332] dark:text-[#E2C38B]' : ''}`} />
              )}
              {pendingSyncCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B91C1C] text-white dark:bg-[#FCA5A5] dark:text-[#1A1110] font-bold text-[11px] flex items-center justify-center leading-none tabular-nums">
                  {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                </span>
              )}
            </button>

            {/* 4. More / Account / System Sheet Trigger */}
            <button
              type="button"
              onClick={() => setIsMoreSheetOpen(true)}
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F8FAFC] hover:bg-[#1B4332] hover:text-white border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#E2C38B] dark:hover:text-[#1A1110] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B] dark:text-[#F7F4ED] transition flex items-center justify-center cursor-pointer"
              title="계정, 프로젝트 전환, 데스크탑 모드 및 안내 메뉴"
              aria-label="전체 메뉴 및 계정 열기"
            >
              <Menu className="w-5 h-5" />
              {!isInstalled && (isInstallable || isIOS) && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1B4332] border border-white dark:bg-[#E2C38B] dark:border-[#1A1110]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* iOS PWA Install Guide Banner */}
      {showIOSInstallGuide && (
        <div className="bg-[#EFF6FF] dark:bg-[#1C2430] border-b border-[#BFDBFE] dark:border-[#93C5FD]/40 px-4 py-3.5 text-[14px] text-[#0F172A] dark:text-[#F7F4ED] flex items-center justify-between gap-3">
          <span className="leading-relaxed font-medium">
            Safari 하단 공유 버튼(⎋) → <strong className="text-[#1E3A8A] dark:text-[#93C5FD]">[홈 화면에 추가]</strong>를 눌러 오프라인 현장 앱으로 설치하세요.
          </span>
          <button
            type="button"
            onClick={() => setShowIOSInstallGuide(false)}
            className="w-11 h-11 rounded-[4px] hover:bg-white dark:hover:bg-[#302422] border border-transparent hover:border-[#BFDBFE] dark:hover:border-[#93C5FD]/40 flex items-center justify-center shrink-0 cursor-pointer text-[#475569] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED]"
            title="안내 닫기"
            aria-label="안내 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Copy Toast Notification */}
      {copiedText && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#2B2519] dark:text-[#F7F4ED] border border-[#1B4332] dark:border-[#E2C38B] shadow-2xl text-[13.5px] font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-[#6EE7B7] dark:text-[#E2C38B]" />
          <span>{copiedText} 복사되었습니다</span>
        </div>
      )}

      {/* Main Tab Content (Compact Mobile Spacing for Fast Field Scanning) */}
      <main className="flex-1 px-3.5 sm:px-4 py-4 sm:py-6 max-w-lg mx-auto w-full space-y-5">
        {/* ==================== 1. TODAY TAB ==================== */}
        {activeTab === 'today' && (
          <div className="space-y-4">
            {/* Compact Horizontal Day Scroller Carousel */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {uniqueDates.map((dateStr, idx) => {
                const isSelected = selectedDate === dateStr;
                const d = new Date(dateStr);
                const monthDay = `${d.getMonth() + 1}.${d.getDate()}`;
                const dayName = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    className={`flex flex-col items-center justify-center min-w-[64px] min-h-[60px] py-1.5 px-2.5 rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#ECFDF5] border-[#1B4332] text-[#0F172A] dark:bg-[#2B2519] dark:border-[#E2C38B] dark:text-[#F7F4ED] shadow-xs dark:shadow-none'
                        : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#1B4332]/40 hover:text-[#0F172A] dark:bg-[#261C1A] dark:border-[#F7F4ED]/15 dark:text-[#C7C1B5] dark:hover:border-[#F7F4ED]/35 dark:hover:text-[#F7F4ED]'
                    }`}
                    title={mask(`${dateStr} (${dayName}요일) 사역 일정 보기`)}
                    aria-label={mask(`${dateStr} (${dayName}요일) 사역 일정 보기`)}
                  >
                    <span className={`text-[12px] font-bold ${isSelected ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`}>
                      {idx + 1}일차
                    </span>
                    <span className="text-[15px] font-extrabold font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED]">{monthDay}</span>
                    <span className={`text-[12px] font-semibold ${isSelected ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`}>
                      {dayName}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* NOW / NEXT 1-Second Spotlight Banner */}
            {spotlightEvent && (
              <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#2B2519] border border-[#A7F3D0] dark:border-[#E2C38B]/40 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B] flex items-center justify-between gap-3 shadow-xs dark:shadow-none">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 text-[13.5px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110] text-[11.5px] leading-none">
                      {spotlightEvent.status === '진행중'
                        ? 'NOW'
                        : spotlightEvent.status === '완료'
                        ? 'DONE'
                        : 'NEXT'}
                    </span>
                    <span className="text-[#1B4332] dark:text-[#E2C38B]">
                      {spotlightEvent.startTime || '00:00'}–{spotlightEvent.endTime || '00:00'}
                    </span>
                  </div>
                  <p className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                    {mask(spotlightEvent.title)}
                  </p>
                  {spotlightEvent.location && (
                    <p className="text-[13.5px] font-medium text-[#334155] dark:text-[#C7C1B5] flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#1B4332] dark:text-[#E2C38B]" />
                      <span className="truncate">{mask(spotlightEvent.location)}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {spotlightEvent.location && (
                    <button
                      type="button"
                      onClick={() => handleCopy(spotlightEvent.location, '장소')}
                      className="w-11 h-11 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#334155] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                      title="다음 일정 장소 복사"
                      aria-label="다음 일정 장소 복사"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                  {spotlightEvent.contact && (
                    <a
                      href={`tel:${spotlightEvent.contact}`}
                      className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] flex items-center justify-center transition"
                      title="담당자 전화 걸기"
                      aria-label="담당자 전화 걸기"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Compact QT / Prayer Topic Card */}
            {(dayQtAndPrayer.passage || dayQtAndPrayer.prayer) && (
              <div className="p-4 rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 space-y-2.5 shadow-xs dark:shadow-none">
                <div className="flex items-center gap-1.5 text-[13.5px] text-[#1B4332] dark:text-[#E2C38B] font-extrabold tracking-wide">
                  <BookOpen className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />
                  <span>{mask('오늘의 말씀 & 중보기도')}</span>
                </div>
                {dayQtAndPrayer.passage && (
                  <p className="text-[15px] text-[#0F172A] dark:text-[#F7F4ED] font-serif leading-relaxed font-medium">
                    {mask(dayQtAndPrayer.passage)}
                  </p>
                )}
                {dayQtAndPrayer.prayer && (
                  <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12 text-[13.5px] text-[#475569] dark:text-[#C7C1B5] leading-relaxed">
                    <span className="text-[#B45309] dark:text-[#E2C38B] font-extrabold mr-1.5">{mask('중보:')}</span>
                    {mask(dayQtAndPrayer.prayer)}
                  </div>
                )}
              </div>
            )}

            {/* High-Density Timeline Events List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[14px] text-[#475569] dark:text-[#C7C1B5] px-0.5 pb-1.5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/20">
                <span className="text-[18px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">{terms.scheduleTab}</span>
                <span className="font-mono tabular-nums text-[13.5px] font-bold text-[#1B4332] dark:text-[#E2C38B]">
                  {dayEvents.length}건
                </span>
              </div>

              {dayEvents.length === 0 ? (
                <div className="py-10 text-center rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 text-[#64748B] dark:text-[#C7C1B5] text-[15px] font-medium p-4 shadow-xs dark:shadow-none">
                  {mask('등록된 사역 일정이 없습니다.')}
                </div>
              ) : (
                dayEvents.map((evt) => {
                  const isExpanded = expandedEventId === evt.id;
                  const isDone = evt.status === '완료';

                  return (
                    <div
                      key={evt.id}
                      className={`rounded-xl border transition overflow-hidden shadow-xs dark:shadow-none ${
                        isDone
                          ? 'bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#211715] dark:border-[#F7F4ED]/12 opacity-80'
                          : 'bg-white border-[#E2E8F0] dark:bg-[#261C1A] dark:border-[#F7F4ED]/15'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                        aria-expanded={isExpanded}
                        className="w-full text-left p-4 cursor-pointer min-h-[56px] flex items-start gap-3"
                      >
                        {/* Left Compact Time Rail */}
                        <div className="w-[54px] shrink-0 font-mono tabular-nums pt-0.5">
                          <p className="text-[14px] font-extrabold text-[#1B4332] dark:text-[#E2C38B] leading-none">
                            {evt.startTime || '00:00'}
                          </p>
                          <p className="text-[12.5px] text-[#64748B] dark:text-[#C7C1B5] mt-1 leading-none">
                            {evt.endTime || '00:00'}
                          </p>
                        </div>

                        {/* Right Title, Badge & Metadata */}
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] leading-snug truncate">
                              {mask(evt.title)}
                            </h3>
                            <span
                              className={`text-[12.5px] font-bold shrink-0 ${
                                isDone ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#475569] dark:text-[#C7C1B5]'
                              }`}
                            >
                              {evt.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-[#475569] dark:text-[#C7C1B5]">
                            <EditorialCategoryBadge category={evt.category} />
                            {evt.location && (
                              <span className="flex items-center gap-1 truncate font-medium max-w-[190px]">
                                <MapPin className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />
                                <span className="truncate">{mask(evt.location)}</span>
                              </span>
                            )}
                            {evt.assignedStaff && (
                              <span className="text-[#0F172A] dark:text-[#F7F4ED] font-semibold truncate">
                                · {evt.assignedStaff}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      {/* Expanded Memo Details */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-3 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12 bg-[#F8FAFC] dark:bg-[#211715] space-y-3">
                          {evt.memo ? (
                            <div className="text-[14px] text-[#334155] dark:text-[#C7C1B5] whitespace-pre-wrap leading-relaxed font-sans">
                              {mask(evt.memo)}
                            </div>
                          ) : (
                            <p className="text-[13.5px] text-[#64748B] dark:text-[#C7C1B5]">상세 메모가 없습니다.</p>
                          )}

                          {/* Quick Icon-Only Actions (44x44px hitboxes) */}
                          {(evt.location || evt.contact) && (
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                              {evt.location && (
                                <button
                                  type="button"
                                  onClick={() => handleCopy(evt.location, '장소')}
                                  className="w-11 h-11 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9] dark:bg-[#302422] dark:border-[#F7F4ED]/18 dark:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] transition flex items-center justify-center cursor-pointer"
                                  title="장소 주소 복사"
                                  aria-label="장소 주소 복사"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                              )}
                              {evt.contact && (
                                <a
                                  href={`tel:${evt.contact}`}
                                  className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] transition flex items-center justify-center"
                                  title={`담당자 전화 걸기: ${evt.contact}`}
                                  aria-label={`담당자 전화 걸기: ${evt.contact}`}
                                >
                                  <Phone className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ==================== 2. LOGISTICS TAB (내 배정) ==================== */}
        {activeTab === 'logistics' && (
          <div className="space-y-4">
            {/* Compact User ID Strip */}
            <div className="p-4 rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 flex items-center justify-between gap-2 shadow-xs dark:shadow-none">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110] font-extrabold text-[15px] flex items-center justify-center shrink-0">
                  {(currentUser?.name || linkedAttendee?.name || '팀').slice(0, 1)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[17px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                      {currentUser?.name || linkedAttendee?.name || '방문자'}
                    </h2>
                    <span className="text-[12.5px] font-bold text-[#1B4332] bg-[#ECFDF5] border border-[#A7F3D0] dark:text-[#E2C38B] dark:bg-[#302422] dark:border-[#E2C38B]/40 px-2 py-0.5 rounded-lg shrink-0">
                      {mask(linkedAttendee?.role || currentUser?.role || '팀원')}
                    </span>
                  </div>
                  <p className="text-[13.5px] font-medium text-[#475569] dark:text-[#C7C1B5] truncate mt-0.5">
                    {mask(linkedAttendee?.organization || activeProject?.name || '비전트립 선교팀')}
                  </p>
                </div>
              </div>

              {!currentUser && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] transition flex items-center justify-center cursor-pointer shrink-0"
                  title="팀원 로그인"
                  aria-label="팀원 로그인"
                >
                  <LogIn className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Top 2-Column Quick Summary Tiles (Zero-Scroll Room Number + Driver Direct Call) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-4 rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 flex flex-col justify-between gap-2.5 min-h-[116px] shadow-xs dark:shadow-none">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[13.5px] font-extrabold text-[#475569] dark:text-[#C7C1B5] flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" />
                    <span>내 숙소</span>
                  </span>
                  {linkedAttendee?.roomNumber && (
                    <span className="text-[12.5px] font-extrabold font-mono px-1.5 py-0.5 rounded-[4px] bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]">
                      {linkedAttendee.roomNumber}
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between gap-1.5">
                  <p className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] leading-snug line-clamp-2">
                    {myAccommodation ? mask(myAccommodation.name) : '미배정'}
                  </p>
                  {myAccommodation?.address && (
                    <button
                      type="button"
                      onClick={() => handleCopy(myAccommodation.address, '숙소 주소')}
                      className="w-11 h-11 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:text-[#F7F4ED] flex items-center justify-center shrink-0 cursor-pointer transition"
                      title="숙소 주소 빠른 복사"
                      aria-label="숙소 주소 빠른 복사"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 flex flex-col justify-between gap-2.5 min-h-[116px] shadow-xs dark:shadow-none">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[13.5px] font-extrabold text-[#475569] dark:text-[#C7C1B5] flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" />
                    <span>탑승 차량</span>
                  </span>
                  {myVehicle?.licensePlate && (
                    <span className="text-[11.5px] font-mono font-bold px-1.5 py-0.5 rounded-[4px] bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] dark:bg-[#302422] dark:border-[#F7F4ED]/16 dark:text-[#C7C1B5] truncate max-w-[78px]">
                      {myVehicle.licensePlate}
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between gap-1.5">
                  <div className="min-w-0">
                    <p className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] leading-snug truncate">
                      {myVehicle ? mask(myVehicle.name) : '미배정'}
                    </p>
                    {myVehicle?.driverName && (
                      <p className="text-[13.5px] font-medium text-[#475569] dark:text-[#C7C1B5] truncate">
                        {myVehicle.driverName} 기사
                      </p>
                    )}
                  </div>
                  {myVehicle?.driverContact && (
                    <a
                      href={`tel:${myVehicle.driverContact}`}
                      className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] flex items-center justify-center shrink-0 transition"
                      title="운전 기사님 바로 전화"
                      aria-label="운전 기사님 바로 전화"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Accommodation Card (With Collapsible Roommates Roster) */}
            <div className="rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 p-4 space-y-3 shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#1B4332] dark:text-[#E2C38B] text-[13.5px] font-extrabold tracking-wide">
                  <Bed className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                  <span>숙소 상세 및 룸메이트</span>
                </div>
                {linkedAttendee?.roomNumber && (
                  <span className="text-[12.5px] font-extrabold text-white dark:text-[#1A1110] px-2 py-0.5 rounded-lg bg-[#1B4332] dark:bg-[#E2C38B] font-mono">
                    {linkedAttendee.roomNumber}
                  </span>
                )}
              </div>

              {myAccommodation ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[13.5px] text-[#475569] dark:text-[#C7C1B5]">
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                        {mask(myAccommodation.name)}
                      </h3>
                      <p className="text-[13.5px] truncate font-medium text-[#475569] dark:text-[#C7C1B5] mt-0.5">{myAccommodation.address}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(myAccommodation.address, '숙소 주소')}
                      className="w-11 h-11 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 flex items-center justify-center shrink-0 cursor-pointer transition"
                      title="숙소 주소 복사"
                      aria-label="숙소 주소 복사"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Collapsible Roommates list */}
                  <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                    <button
                      type="button"
                      onClick={() => setShowAllRoommates((prev) => !prev)}
                      aria-expanded={showAllRoommates}
                      className="w-full min-h-[44px] flex items-center justify-between text-[14px] font-bold text-[#0F172A] dark:text-[#F7F4ED] cursor-pointer"
                    >
                      <span>룸메이트 ({roommates.length}명)</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] dark:text-[#C7C1B5] transition-transform ${
                          showAllRoommates ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {showAllRoommates && (
                      <div className="mt-2 space-y-2">
                        {roommates.length === 0 ? (
                          <p className="text-[13.5px] text-[#64748B] dark:text-[#C7C1B5]">배정된 룸메이트가 없습니다.</p>
                        ) : (
                          roommates.map((rm) => (
                            <div
                              key={rm.id}
                              className="flex items-center justify-between min-h-[52px] py-2 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 text-[15px]"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">{rm.name}</span>
                                <span className="text-[13.5px] font-medium text-[#475569] dark:text-[#C7C1B5] shrink-0">{mask(rm.role)}</span>
                              </div>
                              {rm.phone && (
                                <a
                                  href={`tel:${rm.phone}`}
                                  className="w-11 h-11 rounded-xl bg-white border border-[#CBD5E1] text-[#1B4332] hover:bg-[#1B4332] hover:text-white dark:bg-[#211715] dark:border-[#F7F4ED]/18 dark:text-[#F7F4ED] dark:hover:bg-[#E2C38B] dark:hover:text-[#1A1110] flex items-center justify-center transition shrink-0"
                                  title={`${rm.name} 통화`}
                                  aria-label={`${rm.name} 통화`}
                                >
                                  <Phone className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-[15px] text-[#64748B] dark:text-[#C7C1B5]">배정된 숙소 정보가 없습니다.</p>
              )}
            </div>

            {/* Vehicle Card (With Collapsible Co-Passengers Roster) */}
            <div className="rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 p-4 space-y-3 shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#1B4332] dark:text-[#E2C38B] text-[13.5px] font-extrabold tracking-wide">
                  <Car className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                  <span>차량 상세 및 동승 팀원</span>
                </div>
                {myVehicle?.licensePlate && (
                  <span className="text-[12.5px] font-mono font-bold text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] dark:text-[#C7C1B5] dark:bg-[#302422] dark:border-[#F7F4ED]/16 px-2 py-0.5 rounded-lg">
                    {myVehicle.licensePlate}
                  </span>
                )}
              </div>

              {myVehicle ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                      {mask(myVehicle.name)} ({mask(myVehicle.model)})
                    </h3>
                    <div className="text-[13.5px] text-[#475569] dark:text-[#C7C1B5] font-medium mt-0.5">
                      <span>{mask(myVehicle.type)}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#CBD5E1] dark:text-[#F7F4ED]/25">|</span>
                      <span className="font-mono tabular-nums font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                        정원 {myVehicle.capacity}인승
                      </span>
                    </div>
                  </div>

                  {/* Driver Contact & WhatsApp */}
                  {myVehicle.driverName && (
                    <div className="flex items-center justify-between min-h-[56px] p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/15">
                      <div>
                        <span className="text-[13.5px] font-bold text-[#475569] dark:text-[#C7C1B5] block">운전 기사</span>
                        <span className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">
                          {myVehicle.driverName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {myVehicle.driverContact && (
                          <>
                            <a
                              href={`https://wa.me/${myVehicle.driverContact.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="w-11 h-11 rounded-xl bg-white text-[#334155] border border-[#CBD5E1] hover:border-[#1B4332] hover:text-[#1B4332] dark:bg-[#211715] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B] flex items-center justify-center transition"
                              title="기사님 WhatsApp 메시지"
                              aria-label="기사님 WhatsApp 메시지"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <a
                              href={`tel:${myVehicle.driverContact}`}
                              className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] flex items-center justify-center transition"
                              title="기사님 직통 전화"
                              aria-label="기사님 직통 전화"
                            >
                              <Phone className="w-4 h-4" />
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Collapsible Co-passengers list */}
                  <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                    <button
                      type="button"
                      onClick={() => setShowAllCoPassengers((prev) => !prev)}
                      aria-expanded={showAllCoPassengers}
                      className="w-full min-h-[44px] flex items-center justify-between text-[14px] font-bold text-[#0F172A] dark:text-[#F7F4ED] cursor-pointer"
                    >
                      <span>동승 팀원 ({coPassengers.length}명)</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] dark:text-[#C7C1B5] transition-transform ${
                          showAllCoPassengers ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {showAllCoPassengers && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {coPassengers.length === 0 ? (
                          <p className="text-[13.5px] text-[#64748B] dark:text-[#C7C1B5]">배정된 동승 팀원이 없습니다.</p>
                        ) : (
                          coPassengers.map((cp) => (
                            <span
                              key={cp.id}
                              className="text-[13.5px] px-3 py-1.5 rounded-lg bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] dark:bg-[#302422] dark:text-[#F7F4ED] font-semibold dark:border-[#F7F4ED]/15"
                            >
                              {cp.name}
                            </span>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-[15px] text-[#64748B] dark:text-[#C7C1B5]">배정된 차량 정보가 없습니다.</p>
              )}
            </div>
          </div>
        )}

        {/* ==================== 3. TASKS TAB (내 과제 & 체크리스트) ==================== */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/20">
              <div>
                <h2 className="text-[18px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">준비 과제 & 물품</h2>
                <span className="text-[13.5px] font-bold text-[#475569] dark:text-[#C7C1B5] font-mono tabular-nums">
                  완료 {myTasks.filter((t) => t.status === '완료').length} / {myTasks.length}건
                </span>
              </div>

              {/* Add Task Icon-Only Button per RULE[AGENTS_md] (44x44px) */}
              <button
                type="button"
                onClick={() => setIsNewTaskModalOpen(true)}
                className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] flex items-center justify-center transition cursor-pointer shadow-xs dark:shadow-none"
                title="새 준비 과제 또는 물품 등록"
                aria-label="새 준비 과제 또는 물품 등록"
              >
                <Plus className="w-5 h-5 stroke-[2.25]" />
              </button>
            </div>

            {/* Tasks List */}
            <div className="space-y-3">
              {myTasks.length === 0 ? (
                <div className="py-12 text-center rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 text-[#64748B] dark:text-[#C7C1B5] text-[15px] font-medium p-4 shadow-xs dark:shadow-none">
                  등록된 과제나 물품이 없습니다.
                </div>
              ) : (
                myTasks.map((task) => {
                  const isDone = task.status === '완료';

                  return (
                    <div
                      key={task.id}
                      className={`p-4 min-h-[60px] rounded-xl border transition flex items-start gap-3 shadow-xs dark:shadow-none ${
                        isDone
                          ? 'bg-[#F8FAFC] border-[#E2E8F0] dark:bg-[#211715] dark:border-[#F7F4ED]/12 opacity-80'
                          : 'bg-white border-[#E2E8F0] dark:bg-[#261C1A] dark:border-[#F7F4ED]/15'
                      }`}
                    >
                      {/* Icon-Only Toggle Button (44x44px hitbox) */}
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="w-11 h-11 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/16 dark:text-[#F7F4ED] flex items-center justify-center shrink-0 cursor-pointer transition"
                        title={isDone ? '완료 취소' : '과제 완료 처리'}
                        aria-label={isDone ? '완료 취소' : '과제 완료 처리'}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#6EE7B7]" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#64748B] hover:text-[#1B4332] dark:text-[#C7C1B5] dark:hover:text-[#E2C38B]" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2">
                          <EditorialCategoryBadge category={task.category} className="mt-0.5 shrink-0" />
                          <p
                            className={`text-[15px] font-bold leading-relaxed break-words ${
                              isDone ? 'line-through text-[#64748B] dark:text-[#C7C1B5]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
                            }`}
                          >
                            {mask(task.title)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-[#475569] dark:text-[#C7C1B5] mt-2 font-medium">
                          <span>{mask(task.category)}</span>
                          {task.assignee && (
                            <>
                              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/25">|</span>
                              <span>담당: {task.assignee}</span>
                            </>
                          )}
                          {task.dueDate && (
                            <>
                              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/25">|</span>
                              <span className="font-mono tabular-nums font-bold text-[#B45309] dark:text-[#E2C38B]">마감: {task.dueDate}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ==================== 4. EMERGENCY TAB (비상 연락망) ==================== */}
        {activeTab === 'emergency' && (
          <div className="space-y-6">
            <div className="pb-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/20">
              <h2 className="text-[20px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">현지 비상 연락망</h2>
              <span className="text-[13.5px] font-medium text-[#475569] dark:text-[#C7C1B5]">
                위급 상황 발생 시 즉시 연락 바랍니다
              </span>
            </div>

            {/* Leader Emergency Card */}
            {activeProject?.leaderName && (
              <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#2B2519] border border-[#A7F3D0] dark:border-[#E2C38B]/40 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B] space-y-2.5 shadow-xs dark:shadow-none">
                <span className="text-[13.5px] font-extrabold text-[#1B4332] dark:text-[#E2C38B] tracking-wide">
                  {mask('인솔 단장 / 책임 교역자')}
                </span>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[16px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">
                      {activeProject.leaderName}
                    </h3>
                    <p className="text-[14px] font-bold text-[#334155] dark:text-[#C7C1B5] font-mono tabular-nums mt-0.5">
                      {activeProject.leaderContact}
                    </p>
                  </div>
                  {activeProject.leaderContact && (
                    <a
                      href={`tel:${activeProject.leaderContact}`}
                      className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] flex items-center justify-center transition shrink-0"
                      title="단장님께 전화 걸기"
                      aria-label="단장님께 전화 걸기"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Mission Vendors / Missionaries Card */}
            <div className="space-y-3">
              <span className="text-[13.5px] font-extrabold text-[#1B4332] dark:text-[#E2C38B] px-0.5 block">
                {mask('협력 선교사 및 현지 동역자')} ({vendors.length}명)
              </span>
              {vendors.map((vnd) => (
                <div
                  key={vnd.id}
                  className="p-4 min-h-[60px] rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 flex items-center justify-between gap-2 shadow-xs dark:shadow-none"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <EditorialCategoryBadge category={vnd.category} />
                    <div className="min-w-0">
                      <h4 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                        {mask(vnd.name)}
                      </h4>
                      <p className="text-[13.5px] text-[#475569] dark:text-[#C7C1B5] font-medium truncate">
                        {mask(vnd.category)}{vnd.contactPerson ? ` · ${vnd.contactPerson}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {vnd.phone && (
                      <a
                        href={`https://wa.me/${vnd.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-11 h-11 rounded-xl bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] hover:border-[#1B4332] hover:text-[#1B4332] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B] flex items-center justify-center transition"
                        title="WhatsApp 대화"
                        aria-label="WhatsApp 대화"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    )}
                    {vnd.phone && (
                      <a
                        href={`tel:${vnd.phone}`}
                        className="w-11 h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#1B4332] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:border-[#F7F4ED] dark:text-[#1A1110] flex items-center justify-center transition"
                        title="전화 통화"
                        aria-label="전화 통화"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Mission Venues List */}
            <div className="space-y-3 pt-2">
              <span className="text-[13.5px] font-extrabold text-[#1B4332] dark:text-[#E2C38B] px-0.5 block">
                {mask('사역지 및 현지 교회 위치')} ({venues.length}곳)
              </span>
              {venues.map((venue) => (
                <div
                  key={venue.id}
                  className="p-4 min-h-[60px] rounded-xl bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/15 space-y-2 shadow-xs dark:shadow-none"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">{mask(venue.name)}</h4>
                    <button
                      type="button"
                      onClick={() => handleCopy(venue.address, mask('사역지 주소'))}
                      className="w-11 h-11 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 flex items-center justify-center cursor-pointer shrink-0 transition"
                      title="주소 복사"
                      aria-label="주소 복사"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[13.5px] font-medium text-[#475569] dark:text-[#C7C1B5]">{mask(venue.address)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* New Task Modal */}
      <BaseModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        size="md"
        onSubmit={handleCreateTask}
        icon={<CheckSquare className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />}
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
            <label className="block text-xs font-semibold text-[#475569] dark:text-[#C7C1B5] mb-1.5">내용 / 물품명</label>
            <input
              type="text"
              required
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="예: 상비약 챙기기, 통역 자료 복사"
              className="w-full h-11 px-3.5 text-[16px] rounded-xl bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569] dark:text-[#C7C1B5] mb-1.5">분류</label>
            <select
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value as any)}
              className="w-full h-11 px-3.5 text-[16px] rounded-xl bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            >
              <option value="물품/패킹" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">물품/패킹</option>
              <option value="사역준비/대본" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역준비/대본')}</option>
              <option value="영적훈련/기도" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('영적훈련/기도')}</option>
              <option value="행정/여권비자" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">행정/여권비자</option>
              <option value="미디어/보고" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미디어/보고</option>
              <option value="기타" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">기타</option>
            </select>
          </div>
        </div>
      </BaseModal>

      {/* ==================== THUMB-ZONE MORE / SETTINGS / PROJECT BOTTOM SHEET ==================== */}
      {isMoreSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/45 dark:bg-[#0F0908]/75 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="현장 컨시어지 메뉴 및 설정"
          onClick={() => setIsMoreSheetOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B] border-x border-[#E2E8F0] dark:border-[#F7F4ED]/18 rounded-t-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle & Header */}
            <div className="pt-2.5 pb-3 px-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1] dark:bg-[#F7F4ED]/20 mx-auto mb-3" />
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5]">
                    {currentUser ? `${currentUser.name} (${isDemoMode ? '체험 모드' : currentUser.role})` : '현장 게스트'}
                  </p>
                  <p className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                    {mask(activeProject?.name) || mask('현장 컨시어지 설정')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMoreSheetOpen(false)}
                  className="w-11 h-11 rounded-xl border border-[#CBD5E1] hover:border-[#1B4332] bg-white text-[#334155] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B] dark:bg-[#302422] dark:text-[#F7F4ED] flex items-center justify-center shrink-0 cursor-pointer transition"
                  title="닫기"
                  aria-label="메뉴 닫기"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px] font-medium text-[#475569] dark:text-[#C7C1B5]">
                <span className={!isOnline ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold' : 'text-[#15803D] dark:text-[#6EE7B7] font-bold'}>
                  {!isOnline ? '오프라인 캐시 모드' : '네트워크 연결됨'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {lastSyncTime
                    ? `최근 동기화 ${new Date(lastSyncTime).toLocaleTimeString('ko-KR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : '로컬 캐시 대기'}
                </span>
                {pendingSyncCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#B91C1C] dark:text-[#FCA5A5] font-bold tabular-nums">
                      미전송 {pendingSyncCount}건
                    </span>
                  </>
                )}
                {isDataSaverActive && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#1B4332] dark:text-[#E2C38B]">
                      데이터 절약{isSlowNetwork && dataSaverPreference === 'auto' ? ` (${effectiveType})` : ''}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 space-y-5 overflow-y-auto pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {/* Top 3-Column 1-Tap Field Controls */}
              <section className="space-y-2">
                <h2 className="text-[12.5px] font-extrabold text-[#475569] dark:text-[#C7C1B5] tracking-wider">
                  현장 모드 빠른 전환
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-pressed={isDark}
                    className={`min-h-[60px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[12px] font-bold transition cursor-pointer ${
                      isDark
                        ? 'bg-[#E2C38B] border-[#E2C38B] text-[#1A1110]'
                        : 'bg-[#F8FAFC] border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:border-[#F7F4ED]/16 dark:text-[#F7F4ED]'
                    }`}
                  >
                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    <span>야간 모드</span>
                    <span className="text-[11px] font-mono">{isDark ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleCamouflage}
                    aria-pressed={isCamouflage}
                    className={`min-h-[60px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[12px] font-bold transition cursor-pointer ${
                      isCamouflage
                        ? 'bg-[#B45309] border-[#B45309] text-white dark:bg-[#E2C38B] dark:border-[#E2C38B] dark:text-[#1A1110]'
                        : 'bg-[#F8FAFC] border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:border-[#F7F4ED]/16 dark:hover:border-[#F7F4ED]/35 dark:text-[#F7F4ED]'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>보안 마스킹</span>
                    <span className="text-[11px] font-mono">{isCamouflage ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={cycleDataSaverPreference}
                    className={`min-h-[60px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[12px] font-bold transition cursor-pointer ${
                      isDataSaverActive
                        ? 'bg-[#1B4332] border-[#1B4332] text-white dark:bg-[#E2C38B] dark:border-[#E2C38B] dark:text-[#1A1110]'
                        : 'bg-[#F8FAFC] border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:border-[#F7F4ED]/16 dark:hover:border-[#F7F4ED]/35 dark:text-[#F7F4ED]'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    <span>데이터 절약</span>
                    <span className="text-[11px] font-mono">
                      {dataSaverPreference === 'auto'
                        ? isDataSaverActive
                          ? '자동(ON)'
                          : '자동'
                        : dataSaverPreference === 'on'
                        ? '항상 ON'
                        : '항상 OFF'}
                    </span>
                  </button>
                </div>
              </section>

              {/* Project Switcher */}
              {projects.length > 0 && onActivateProject && (
                <section className="space-y-2">
                  <h2 className="text-[12.5px] font-extrabold text-[#475569] dark:text-[#C7C1B5] tracking-wider">
                    {mask('진행 프로젝트 전환')}
                  </h2>
                  <div className="space-y-1.5">
                    {projects.map((proj) => {
                      const isActive = proj.id === activeProject?.id;
                      return (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={async () => {
                            if (!isActive) {
                              await onActivateProject(proj.id);
                            }
                            setIsMoreSheetOpen(false);
                          }}
                          className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                            isActive
                              ? 'bg-[#ECFDF5] border-[#1B4332] font-bold text-[#0F172A] dark:bg-[#2B2519] dark:border-[#E2C38B] dark:text-[#F7F4ED]'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#F1F5F9] font-medium text-[#334155] dark:bg-[#211715] dark:border-[#F7F4ED]/14 dark:hover:bg-[#302422] dark:text-[#C7C1B5]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[15px] truncate text-[#0F172A] dark:text-[#F7F4ED]">{mask(proj.name)}</p>
                            {proj.destination && (
                              <p className="text-[13px] text-[#475569] dark:text-[#C7C1B5] truncate">{mask(proj.destination)}</p>
                            )}
                          </div>
                          {isActive && <Check className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* App Install & Mode Switch */}
              <section className="space-y-2">
                <h2 className="text-[12.5px] font-extrabold text-[#475569] dark:text-[#C7C1B5] tracking-wider">
                  앱 환경 전환
                </h2>
                <div className="space-y-1.5">
                  {!isInstalled && (isInstallable || isIOS) && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreSheetOpen(false);
                        if (isInstallable) {
                          install();
                        } else if (isIOS) {
                          setShowIOSInstallGuide((prev) => !prev);
                        }
                      }}
                      className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#1B4332] bg-[#1B4332] hover:bg-[#143326] text-white dark:border-[#E2C38B] dark:bg-[#E2C38B] dark:hover:bg-[#EDD2A0] dark:text-[#1A1110] flex items-center justify-between text-[14.5px] font-bold transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Download className="w-4 h-4" />
                        <span>오프라인 현장 앱 설치 (홈 화면 추가)</span>
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreSheetOpen(false);
                      onSwitchToDesktopMode();
                    }}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#1B4332] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] flex items-center justify-between text-[14.5px] font-bold transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Monitor className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                      <span>전체 관리자 데스크탑 모드로 전환</span>
                    </span>
                  </button>
                </div>
              </section>

              {/* Compact Portal & Policy Links */}
              {onOpenIntro && (
                <section className="space-y-2">
                  <h2 className="text-[12.5px] font-extrabold text-[#475569] dark:text-[#C7C1B5] tracking-wider">
                    서비스 안내 및 정책
                  </h2>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'overview', label: '앱 소개·특징' },
                        { id: 'privacy', label: '개인정보처리방침' },
                        { id: 'terms', label: '이용약관' },
                        { id: 'opensource', label: '오픈소스(MIT)' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setIsMoreSheetOpen(false);
                          onOpenIntro(item.id);
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#1B4332] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[13.5px] font-semibold text-[#334155] hover:text-[#0F172A] dark:border-[#F7F4ED]/14 dark:hover:border-[#E2C38B]/60 dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] text-left cursor-pointer transition"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Account Actions */}
              <section className="pt-2 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreSheetOpen(false);
                    onOpenLogin();
                  }}
                  className="flex-1 min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#1B4332] bg-[#1B4332] hover:bg-[#143326] text-white dark:border-[#F7F4ED] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[14.5px] font-bold flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{currentUser ? '계정 전환' : '로그인'}</span>
                </button>
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreSheetOpen(false);
                      onLogout();
                    }}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#FECACA] bg-[#F8FAFC] hover:bg-[#FEF2F2] text-[#334155] hover:text-[#B91C1C] dark:border-[#F7F4ED]/20 dark:hover:border-[#FCA5A5]/60 dark:bg-[#302422] dark:hover:bg-[#2D1919] dark:text-[#F7F4ED] dark:hover:text-[#FCA5A5] text-[14.5px] font-bold flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>로그오프</span>
                  </button>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4-TAB BOTTOM CONCIERGE BAR (Thumb Zone) ==================== */}
      <nav
        aria-label="모바일 하단 내비게이션"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#211715]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-[#F7F4ED]/18 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 items-stretch">
          {/* Tab 1: Today */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            aria-current={activeTab === 'today' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'today'
                ? 'text-[#1B4332] dark:text-[#E2C38B]'
                : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED]'
            }`}
            title={mask('오늘 일정')}
            aria-label={mask('오늘 일정')}
          >
            {activeTab === 'today' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-[#1B4332] dark:bg-[#E2C38B]" />
            )}
            <Calendar className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">오늘 일정</span>
          </button>

          {/* Tab 2: Logistics */}
          <button
            type="button"
            onClick={() => setActiveTab('logistics')}
            aria-current={activeTab === 'logistics' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'logistics'
                ? 'text-[#1B4332] dark:text-[#E2C38B]'
                : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED]'
            }`}
            title="숙소·차량"
            aria-label="숙소·차량"
          >
            {activeTab === 'logistics' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-[#1B4332] dark:bg-[#E2C38B]" />
            )}
            <Bed className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">숙소·차량</span>
          </button>

          {/* Tab 3: Tasks */}
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            aria-current={activeTab === 'tasks' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'tasks'
                ? 'text-[#1B4332] dark:text-[#E2C38B]'
                : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED]'
            }`}
            title={
              pendingTaskCount > 0
                ? `내 준비물 (미완료 ${pendingTaskCount}건)`
                : '내 준비물'
            }
            aria-label={
              pendingTaskCount > 0
                ? `내 준비물 미완료 ${pendingTaskCount}건`
                : '내 준비물'
            }
          >
            {activeTab === 'tasks' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-[#1B4332] dark:bg-[#E2C38B]" />
            )}
            <div className="relative">
              <CheckSquare className="w-5 h-5" />
              {pendingTaskCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110] text-[10px] font-extrabold flex items-center justify-center leading-none tabular-nums">
                  {pendingTaskCount > 9 ? '9+' : pendingTaskCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">내 준비물</span>
          </button>

          {/* Tab 4: Emergency */}
          <button
            type="button"
            onClick={() => setActiveTab('emergency')}
            aria-current={activeTab === 'emergency' ? 'page' : undefined}
            className={`relative min-h-[52px] h-14 px-1 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'emergency'
                ? 'text-[#1B4332] dark:text-[#E2C38B]'
                : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED]'
            }`}
            title={mask('비상연락')}
            aria-label={mask('비상연락')}
          >
            {activeTab === 'emergency' && (
              <span aria-hidden="true" className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-[#1B4332] dark:bg-[#E2C38B]" />
            )}
            <Phone className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">비상연락</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
