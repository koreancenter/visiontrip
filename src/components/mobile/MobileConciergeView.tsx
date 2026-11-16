import { useState, useMemo } from 'react';
import {
  Calendar,
  Bed,
  Car,
  CheckSquare,
  Phone,
  MapPin,
  Clock,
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
  Compass,
  Download,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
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

interface MobileConciergeViewProps {
  currentUser: UserAccount | null;
  activeProject: VisionTripProject | null;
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
  onManualSync: () => void;
  onOpenIntro?: () => void;
}

type MobileTab = 'today' | 'logistics' | 'tasks' | 'emergency';

export function MobileConciergeView({
  currentUser,
  activeProject,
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
  onManualSync,
  onOpenIntro,
}: MobileConciergeViewProps) {
  const { mask, terms } = useSecurityCamouflage();
  const [activeTab, setActiveTab] = useState<MobileTab>('today');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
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
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col font-sans pb-24 antialiased selection:bg-[#FFE600] selection:text-[#111111]">
      {/* Top Mobile Concierge Header */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b-2 border-[#111111] px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Brand & Project Info */}
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-extrabold tracking-wider uppercase text-[#555555] truncate">
              {terms.brandName}
            </span>
            <h1 className="text-[16px] font-extrabold tracking-tight text-[#111111] truncate max-w-[180px] xs:max-w-[220px]">
              {mask(activeProject?.name) || mask('비전트립 사역 관리')}
            </h1>
          </div>

          {/* Right Action Icons (Icon-Only buttons per RULE[AGENTS_md]) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* 1-Tap PWA Install Icon-Only Button */}
            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                onClick={() => {
                  if (isIOS) setShowIOSInstallGuide((prev) => !prev);
                  else install();
                }}
                className="w-8 h-8 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
                title={isIOS ? 'iOS 홈 화면에 앱 추가 방법 안내' : '홈 화면에 앱 설치하기 (오프라인 지원 PWA)'}
                aria-label={isIOS ? 'iOS 홈 화면에 앱 추가 방법 안내' : '홈 화면에 앱 설치하기 (오프라인 지원 PWA)'}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Intro & Guide Icon-Only Button */}
            {onOpenIntro && (
              <button
                type="button"
                onClick={onOpenIntro}
                className="w-8 h-8 rounded-md bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] text-[#111111] transition flex items-center justify-center cursor-pointer"
                title={mask('비전트립 ViTA 소개 및 이용 안내')}
                aria-label={mask('비전트립 ViTA 소개 및 이용 안내')}
              >
                <Compass className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Network / Offline Status Badge */}
            <div
              className="flex items-center justify-center w-8 h-8 rounded-md border border-[#CBD5E1] bg-[#F8F9FA] transition"
              title={
                !isOnline
                  ? '오프라인 모드: 로컬 캐시 데이터로 작동 중'
                  : serverStatus === 'connected'
                  ? '서버와 실시간 연동 중'
                  : '서버 연결 확인 중'
              }
            >
              {!isOnline ? (
                <WifiOff className="w-3.5 h-3.5 text-[#E53E3E]" />
              ) : serverStatus === 'connected' ? (
                <span className="w-2 h-2 rounded-full bg-[#38A169]" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#3182CE]" />
              )}
            </div>

            {/* Manual Sync Icon-Only Button */}
            <button
              type="button"
              onClick={onManualSync}
              disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
              className="relative w-8 h-8 rounded-md bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] text-[#111111] transition flex items-center justify-center cursor-pointer disabled:opacity-40"
              title={
                isSyncing
                  ? '서버와 동기화 중...'
                  : pendingSyncCount > 0
                  ? `${pendingSyncCount}건의 오프라인 변경사항을 서버와 동기화`
                  : '서버와 수동 동기화'
              }
              aria-label={
                isSyncing
                  ? '서버와 동기화 중...'
                  : pendingSyncCount > 0
                  ? `${pendingSyncCount}건의 오프라인 변경사항을 서버와 동기화`
                  : '서버와 수동 동기화'
              }
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#111111]' : ''}`} />
              {pendingSyncCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#E53E3E] text-[#FFFFFF] font-bold text-[13px] flex items-center justify-center ring-2 ring-[#FFFFFF]">
                  {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                </span>
              )}
            </button>

            {/* Desktop Mode Switcher Icon-Only Button */}
            <button
              type="button"
              onClick={onSwitchToDesktopMode}
              className="w-8 h-8 rounded-md bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] text-[#111111] transition flex items-center justify-center cursor-pointer"
              title="데스크탑 전체 관리자 화면으로 전환"
              aria-label="데스크탑 전체 관리자 화면으로 전환"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>

            {/* User Profile / Login Icon-Only Button */}
            <button
              type="button"
              onClick={onOpenLogin}
              className="w-8 h-8 rounded-md bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#CBD5E1] text-[#111111] transition flex items-center justify-center cursor-pointer"
              title={currentUser ? `${currentUser.name} (${currentUser.role}) 로그인됨` : '팀원 로그인'}
              aria-label={currentUser ? `${currentUser.name} 계정` : '팀원 로그인'}
            >
              {currentUser ? (
                <div className="w-6 h-6 rounded-full bg-[#111111] text-[#FFFFFF] font-bold text-[13px] flex items-center justify-center">
                  {currentUser.name.slice(0, 1)}
                </div>
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Logout Icon-Only Button (When logged in) */}
            {currentUser && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-8 h-8 rounded-md bg-[#FFFFFF] hover:bg-[#FFF5F5] border border-[#CBD5E1] hover:border-[#E53E3E] text-[#555555] hover:text-[#E53E3E] transition flex items-center justify-center cursor-pointer"
                title="로그아웃"
                aria-label="로그아웃"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* iOS PWA Install Guide Banner */}
      {showIOSInstallGuide && (
        <div className="bg-[#EBF8FF] border-b border-[#3182CE] px-4 py-3.5 text-[14px] text-[#111111] flex items-center justify-between gap-3">
          <span className="leading-relaxed font-medium">
            Safari 하단 공유 버튼(⎋) → <strong>[홈 화면에 추가]</strong>를 눌러 오프라인 현장 앱으로 설치하세요.
          </span>
          <button
            type="button"
            onClick={() => setShowIOSInstallGuide(false)}
            className="w-8 h-8 rounded-md hover:bg-[#FFFFFF] border border-transparent hover:border-[#3182CE] flex items-center justify-center shrink-0 cursor-pointer"
            title="안내 닫기"
            aria-label="안내 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Copy Toast Notification */}
      {copiedText && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-md bg-[#FFE600] text-[#111111] border border-[#111111] text-[13px] font-bold flex items-center gap-2">
          <span>{copiedText} 복사되었습니다</span>
        </div>
      )}

      {/* Main Tab Content */}
      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full space-y-8">
        {/* ==================== 1. TODAY TAB ==================== */}
        {activeTab === 'today' && (
          <div className="space-y-8">
            {/* Horizontal Day Scroller Carousel */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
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
                    className={`flex flex-col items-center justify-center min-w-[68px] min-h-[72px] py-2.5 px-3 rounded-md border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#111111] border-[#111111] text-[#FFFFFF]'
                        : 'bg-[#F8F9FA] border-[#CBD5E1] text-[#111111] hover:border-[#111111]'
                    }`}
                    title={mask(`${dateStr} (${dayName}요일) 사역 일정 보기`)}
                    aria-label={mask(`${dateStr} (${dayName}요일) 사역 일정 보기`)}
                  >
                    <span className={`text-[13px] font-bold ${isSelected ? 'text-[#5BC2E7]' : 'text-[#555555]'}`}>
                      {idx + 1}일차
                    </span>
                    <span className="text-[15px] font-extrabold font-mono tabular-nums">{monthDay}</span>
                    <span className={`text-[13px] font-semibold ${isSelected ? 'text-[#E2E8F0]' : 'text-[#555555]'}`}>
                      {dayName}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* QT / Prayer Topic Card */}
            {(dayQtAndPrayer.passage || dayQtAndPrayer.prayer) && (
              <div className="p-6 rounded-lg bg-[#F8F9FA] border border-[#E2E8F0] border-t-2 border-t-[#111111] space-y-3">
                <div className="flex items-center gap-2 text-[13px] text-[#111111] font-extrabold uppercase tracking-wider">
                  <BookOpen className="w-4 h-4 text-[#3182CE]" />
                  <span>{mask('오늘의 말씀 & 중보기도')}</span>
                </div>
                {dayQtAndPrayer.passage && (
                  <p className="text-[15px] text-[#111111] font-serif leading-relaxed font-medium">
                    {mask(dayQtAndPrayer.passage)}
                  </p>
                )}
                {dayQtAndPrayer.prayer && (
                  <div className="pt-3 border-t border-[#E2E8F0] text-[14px] text-[#333333] leading-relaxed">
                    <span className="text-[#111111] font-extrabold mr-1.5">{mask('중보:')}</span>
                    {mask(dayQtAndPrayer.prayer)}
                  </div>
                )}
              </div>
            )}

            {/* Timeline Events List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[15px] text-[#555555] px-0.5 pb-2 border-b-2 border-[#111111]">
                <span className="text-[20px] font-bold text-[#111111]">{terms.scheduleTab}</span>
                <span className="font-mono tabular-nums text-[13px] font-bold text-[#111111]">{dayEvents.length}건</span>
              </div>

              {dayEvents.length === 0 ? (
                <div className="py-12 text-center rounded-lg bg-[#F8F9FA] border border-[#E2E8F0] text-[#555555] text-[15px] font-medium">
                  {mask('등록된 사역 일정이 없습니다.')}
                </div>
              ) : (
                dayEvents.map((evt) => {
                  const isExpanded = expandedEventId === evt.id;
                  const isDone = evt.status === '완료';

                  return (
                    <div
                      key={evt.id}
                      className={`rounded-lg border border-t-2 transition overflow-hidden ${
                        isDone
                          ? 'bg-[#F8F9FA] border-[#E2E8F0] border-t-[#94A3B8] opacity-70'
                          : 'bg-[#FFFFFF] border-[#E2E8F0] border-t-[#111111]'
                      }`}
                    >
                      <div
                        className="p-6 cursor-pointer min-h-[54px]"
                        onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                      >
                        {/* Time & Category Metadata */}
                        <div className="flex items-center justify-between gap-2 text-[13px] text-[#555555] mb-2.5">
                          <div className="flex items-center gap-2 text-[#111111] font-mono tabular-nums font-extrabold">
                            <Clock className="w-4 h-4 text-[#555555]" />
                            <span>
                              {evt.startTime || '00:00'} - {evt.endTime || '00:00'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[13px] font-semibold">
                            <EditorialCategoryBadge category={evt.category} />
                            <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
                            <span className={isDone ? 'text-[#38A169] font-bold' : 'text-[#555555]'}>
                              {evt.status}
                            </span>
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="text-[16px] font-extrabold text-[#111111] mb-2 leading-snug">
                          {mask(evt.title)}
                        </h3>

                        {/* Location & Staff */}
                        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#555555]">
                          {evt.location && (
                            <span className="flex items-center gap-1 truncate font-medium">
                              <MapPin className="w-3.5 h-3.5 text-[#555555] shrink-0" />
                              <span className="truncate">{mask(evt.location)}</span>
                            </span>
                          )}
                          {evt.assignedStaff && (
                            <>
                              <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                              <span className="text-[#111111] font-semibold truncate">
                                담당: {evt.assignedStaff}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Expanded Memo Details */}
                      {isExpanded && (
                        <div className="px-6 pb-6 pt-4 border-t border-[#E2E8F0] bg-[#F8F9FA] space-y-3">
                          {evt.memo ? (
                            <div className="text-[15px] text-[#111111] whitespace-pre-wrap leading-relaxed font-sans">
                              {mask(evt.memo)}
                            </div>
                          ) : (
                            <p className="text-[14px] text-[#555555]">상세 메모가 없습니다.</p>
                          )}

                          {/* Quick Icon-Only Actions */}
                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                            {evt.location && (
                              <button
                                type="button"
                                onClick={() => handleCopy(evt.location, '장소')}
                                className="w-8 h-8 rounded-md bg-[#FFFFFF] border border-[#CBD5E1] text-[#111111] hover:border-[#111111] transition flex items-center justify-center cursor-pointer"
                                title="장소 주소 복사"
                                aria-label="장소 주소 복사"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {evt.contact && (
                              <a
                                href={`tel:${evt.contact}`}
                                className="w-8 h-8 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] transition flex items-center justify-center"
                                title={`담당자 전화 걸기: ${evt.contact}`}
                                aria-label={`담당자 전화 걸기: ${evt.contact}`}
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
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
          <div className="space-y-8">
            {/* User ID Card Strip */}
            <div className="p-6 rounded-lg bg-[#F8F9FA] border border-[#E2E8F0] border-t-2 border-t-[#111111] flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#111111] text-[#FFFFFF] font-extrabold text-[15px] flex items-center justify-center shrink-0">
                  {(currentUser?.name || linkedAttendee?.name || '팀').slice(0, 1)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[20px] font-bold text-[#111111]">
                      {currentUser?.name || linkedAttendee?.name || '방문자'}
                    </h2>
                    <span className="text-[13px] font-bold text-[#111111] bg-[#5BC2E7] px-2 py-0.5 rounded-sm">
                      {mask(linkedAttendee?.role || currentUser?.role || '팀원')}
                    </span>
                  </div>
                  <p className="text-[13px] font-medium text-[#555555] mt-0.5">
                    {mask(linkedAttendee?.organization || activeProject?.name || '비전트립 선교팀')}
                  </p>
                </div>
              </div>

              {!currentUser && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-9 h-9 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
                  title="팀원 로그인"
                  aria-label="팀원 로그인"
                >
                  <LogIn className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Accommodation Card */}
            <div className="rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] border-t-2 border-t-[#111111] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#111111] text-[13px] font-extrabold uppercase tracking-wider">
                  <Bed className="w-4 h-4 text-[#111111]" />
                  <span>배정 숙소 & 방 번호</span>
                </div>
                {linkedAttendee?.roomNumber && (
                  <span className="text-[13px] font-extrabold text-[#111111] px-2.5 py-0.5 rounded-sm bg-[#FFE600] border border-[#111111] font-mono">
                    {linkedAttendee.roomNumber}
                  </span>
                )}
              </div>

              {myAccommodation ? (
                <div className="space-y-3">
                  <h3 className="text-[20px] font-bold text-[#111111]">
                    {mask(myAccommodation.name)}
                  </h3>
                  <div className="flex items-center justify-between text-[14px] text-[#555555]">
                    <span className="truncate pr-2 font-medium">{myAccommodation.address}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(myAccommodation.address, '숙소 주소')}
                      className="w-8 h-8 rounded-md bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111] border border-[#CBD5E1] hover:border-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
                      title="숙소 주소 복사"
                      aria-label="숙소 주소 복사"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Roommates list */}
                  <div className="pt-4 border-t border-[#E2E8F0]">
                    <span className="text-[13px] text-[#555555] block mb-2.5 font-bold">
                      룸메이트 ({roommates.length}명)
                    </span>
                    {roommates.length === 0 ? (
                      <p className="text-[14px] text-[#555555]">배정된 룸메이트가 없습니다.</p>
                    ) : (
                      <div className="space-y-2">
                        {roommates.map((rm) => (
                          <div
                            key={rm.id}
                            className="flex items-center justify-between min-h-[52px] py-2.5 px-3.5 rounded-md bg-[#F8F9FA] border border-[#E2E8F0] text-[15px]"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#111111]">{rm.name}</span>
                              <span className="text-[13px] font-medium text-[#555555]">{mask(rm.role)}</span>
                            </div>
                            {rm.phone && (
                              <a
                                href={`tel:${rm.phone}`}
                                className="w-8 h-8 rounded-md bg-[#FFFFFF] border border-[#CBD5E1] text-[#111111] hover:bg-[#FFE600] hover:border-[#111111] flex items-center justify-center transition"
                                title={`${rm.name} 통화`}
                                aria-label={`${rm.name} 통화`}
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-[15px] text-[#555555]">배정된 숙소 정보가 없습니다.</p>
              )}
            </div>

            {/* Vehicle Card */}
            <div className="rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] border-t-2 border-t-[#111111] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#111111] text-[13px] font-extrabold uppercase tracking-wider">
                  <Car className="w-4 h-4 text-[#111111]" />
                  <span>배정 탑승 차량</span>
                </div>
                {myVehicle?.licensePlate && (
                  <span className="text-[13px] font-mono font-bold text-[#111111] bg-[#F8F9FA] border border-[#CBD5E1] px-2.5 py-0.5 rounded-sm">
                    {myVehicle.licensePlate}
                  </span>
                )}
              </div>

              {myVehicle ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-[20px] font-bold text-[#111111]">
                      {mask(myVehicle.name)} ({mask(myVehicle.model)})
                    </h3>
                    <div className="text-[13px] text-[#555555] font-medium mt-1">
                      <span>{mask(myVehicle.type)}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#CBD5E1]">|</span>
                      <span className="font-mono tabular-nums font-bold text-[#111111]">정원 {myVehicle.capacity}인승</span>
                    </div>
                  </div>

                  {/* Driver Contact & WhatsApp */}
                  {myVehicle.driverName && (
                    <div className="flex items-center justify-between min-h-[54px] p-4 rounded-md bg-[#F8F9FA] border border-[#E2E8F0]">
                      <div>
                        <span className="text-[13px] font-bold text-[#555555] block">운전 기사</span>
                        <span className="text-[15px] font-extrabold text-[#111111]">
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
                              className="w-8 h-8 rounded-md bg-[#FFFFFF] text-[#111111] border border-[#CBD5E1] hover:border-[#111111] flex items-center justify-center transition"
                              title="기사님 WhatsApp 메시지"
                              aria-label="기사님 WhatsApp 메시지"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <a
                              href={`tel:${myVehicle.driverContact}`}
                              className="w-8 h-8 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] flex items-center justify-center transition"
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

                  {/* Co-passengers list */}
                  <div className="pt-3 border-t border-[#E2E8F0]">
                    <span className="text-[13px] text-[#555555] block mb-2.5 font-bold">
                      동승 팀원 ({coPassengers.length}명)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {coPassengers.map((cp) => (
                        <span
                          key={cp.id}
                          className="text-[13px] px-3 py-1 rounded-sm bg-[#F8F9FA] text-[#111111] font-semibold border border-[#CBD5E1]"
                        >
                          {cp.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[15px] text-[#555555]">배정된 차량 정보가 없습니다.</p>
              )}
            </div>
          </div>
        )}

        {/* ==================== 3. TASKS TAB (내 과제 & 체크리스트) ==================== */}
        {activeTab === 'tasks' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[#111111]">
              <div>
                <h2 className="text-[20px] font-bold text-[#111111]">준비 과제 & 물품</h2>
                <span className="text-[13px] font-bold text-[#555555] font-mono tabular-nums">
                  완료 {myTasks.filter((t) => t.status === '완료').length} / {myTasks.length}건
                </span>
              </div>

              {/* Add Task Icon-Only Button per RULE[AGENTS_md] */}
              <button
                type="button"
                onClick={() => setIsNewTaskModalOpen(true)}
                className="w-9 h-9 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] flex items-center justify-center transition cursor-pointer"
                title="새 준비 과제 또는 물품 등록"
                aria-label="새 준비 과제 또는 물품 등록"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" />
              </button>
            </div>

            {/* Tasks List */}
            <div className="space-y-3">
              {myTasks.length === 0 ? (
                <div className="py-12 text-center rounded-lg bg-[#F8F9FA] border border-[#E2E8F0] text-[#555555] text-[15px] font-medium">
                  등록된 과제나 물품이 없습니다.
                </div>
              ) : (
                myTasks.map((task) => {
                  const isDone = task.status === '완료';

                  return (
                    <div
                      key={task.id}
                      className={`p-5 min-h-[54px] rounded-lg border transition flex items-start gap-3 ${
                        isDone
                          ? 'bg-[#F8F9FA] border-[#E2E8F0] opacity-70'
                          : 'bg-[#FFFFFF] border-[#CBD5E1]'
                      }`}
                    >
                      {/* Icon-Only Toggle Button */}
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="mt-0.5 w-6 h-6 rounded-sm text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
                        title={isDone ? '완료 취소' : '과제 완료 처리'}
                        aria-label={isDone ? '완료 취소' : '과제 완료 처리'}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#38A169]" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#555555] hover:text-[#111111]" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2">
                          <EditorialCategoryBadge category={task.category} className="mt-0.5 shrink-0" />
                          <p
                            className={`text-[15px] font-bold leading-relaxed break-words ${
                              isDone ? 'line-through text-[#94A3B8]' : 'text-[#111111]'
                            }`}
                          >
                            {mask(task.title)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#555555] mt-2 font-medium">
                          <span>{mask(task.category)}</span>
                          {task.assignee && (
                            <>
                              <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                              <span>담당: {task.assignee}</span>
                            </>
                          )}
                          {task.dueDate && (
                            <>
                              <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                              <span className="font-mono tabular-nums font-bold text-[#111111]">마감: {task.dueDate}</span>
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
          <div className="space-y-8">
            <div className="pb-3 border-b-2 border-[#111111]">
              <h2 className="text-[20px] font-bold text-[#111111]">현지 비상 연락망</h2>
              <span className="text-[13px] font-medium text-[#555555]">
                위급 상황 발생 시 즉시 연락 바랍니다
              </span>
            </div>

            {/* Leader Emergency Card */}
            {activeProject?.leaderName && (
              <div className="p-6 rounded-lg bg-[#FFFBEB] border border-[#111111] border-t-2 border-t-[#111111] space-y-2.5">
                <span className="text-[13px] font-extrabold text-[#111111] uppercase tracking-wider">
                  {mask('인솔 단장 / 책임 교역자')}
                </span>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[16px] font-extrabold text-[#111111]">
                      {activeProject.leaderName}
                    </h3>
                    <p className="text-[14px] font-bold text-[#555555] font-mono tabular-nums mt-0.5">
                      {activeProject.leaderContact}
                    </p>
                  </div>
                  {activeProject.leaderContact && (
                    <a
                      href={`tel:${activeProject.leaderContact}`}
                      className="w-10 h-10 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] flex items-center justify-center transition"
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
              <span className="text-[13px] font-extrabold text-[#111111] px-0.5 block">
                {mask('협력 선교사 및 현지 동역자')} ({vendors.length}명)
              </span>
              {vendors.map((vnd) => (
                <div
                  key={vnd.id}
                  className="p-5 min-h-[54px] rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] border-t-2 border-t-[#111111] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <EditorialCategoryBadge category={vnd.category} />
                    <div className="min-w-0">
                      <h4 className="text-[15px] font-bold text-[#111111] truncate">
                        {mask(vnd.name)}
                      </h4>
                      <p className="text-[13px] text-[#555555] font-medium truncate">
                        {mask(vnd.category)} · {vnd.contactPerson || ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {vnd.phone && (
                      <a
                        href={`https://wa.me/${vnd.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-8 h-8 rounded-md bg-[#FFFFFF] text-[#111111] border border-[#CBD5E1] hover:border-[#111111] flex items-center justify-center transition"
                        title="WhatsApp 대화"
                        aria-label="WhatsApp 대화"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {vnd.phone && (
                      <a
                        href={`tel:${vnd.phone}`}
                        className="w-8 h-8 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] flex items-center justify-center transition"
                        title="전화 통화"
                        aria-label="전화 통화"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Mission Venues List */}
            <div className="space-y-3 pt-2">
              <span className="text-[13px] font-extrabold text-[#111111] px-0.5 block">
                {mask('사역지 및 현지 교회 위치')} ({venues.length}곳)
              </span>
              {venues.map((venue) => (
                <div
                  key={venue.id}
                  className="p-5 min-h-[54px] rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] border-t-2 border-t-[#111111] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[15px] font-bold text-[#111111]">{mask(venue.name)}</h4>
                    <button
                      type="button"
                      onClick={() => handleCopy(venue.address, mask('사역지 주소'))}
                      className="w-8 h-8 rounded-md bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111] border border-[#CBD5E1] hover:border-[#111111] flex items-center justify-center cursor-pointer"
                      title="주소 복사"
                      aria-label="주소 복사"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[13px] font-medium text-[#555555]">{mask(venue.address)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* New Task Modal */}
      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border-2 border-[#111111] w-full max-w-sm rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="text-[20px] font-bold text-[#111111]">새 과제 / 개인 준비물</h3>
              <button
                type="button"
                onClick={() => setIsNewTaskModalOpen(false)}
                className="w-8 h-8 rounded-md text-[#111111] hover:bg-[#F8F9FA] border border-[#CBD5E1] flex items-center justify-center cursor-pointer"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="text-[13px] font-bold text-[#555555] block mb-1.5">내용 / 물품명</label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="예: 상비약 챙기기, 통역 자료 복사"
                  className="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] border border-[#CBD5E1] text-[#111111] placeholder:text-[#718096] focus:outline-hidden focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="text-[13px] font-bold text-[#555555] block mb-1.5">분류</label>
                <select
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] border border-[#CBD5E1] text-[#111111] focus:outline-hidden focus:border-[#111111]"
                >
                  <option value="물품/패킹">물품/패킹</option>
                  <option value="사역준비/대본">{mask('사역준비/대본')}</option>
                  <option value="영적훈련/기도">{mask('영적훈련/기도')}</option>
                  <option value="행정/여권비자">행정/여권비자</option>
                  <option value="미디어/보고">미디어/보고</option>
                  <option value="기타">기타</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="w-10 h-10 rounded-md bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] text-[#111111] flex items-center justify-center transition cursor-pointer"
                  title="과제 저장"
                  aria-label="과제 저장"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 4-ICON BOTTOM NAVIGATION BAR (Thumb Zone) ==================== */}
      <nav aria-label="모바일 하단 내비게이션" className="fixed bottom-0 inset-x-0 z-40 bg-[#FFFFFF] border-t-2 border-[#111111] px-6 py-2 pb-safe">
        <div className="max-w-md mx-auto flex items-center justify-between">
          {/* Tab 1: Today */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`w-11 h-11 rounded-md flex items-center justify-center transition cursor-pointer ${
              activeTab === 'today'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#555555] hover:text-[#111111] hover:bg-[#F8F9FA]'
            }`}
            title={mask('오늘 사역 타임라인')}
            aria-label={mask('오늘 사역 타임라인')}
          >
            <Calendar className="w-5 h-5" />
          </button>

          {/* Tab 2: Logistics */}
          <button
            type="button"
            onClick={() => setActiveTab('logistics')}
            className={`w-11 h-11 rounded-md flex items-center justify-center transition cursor-pointer ${
              activeTab === 'logistics'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#555555] hover:text-[#111111] hover:bg-[#F8F9FA]'
            }`}
            title="내 배정 숙소 및 차량"
            aria-label="내 배정 숙소 및 차량"
          >
            <Bed className="w-5 h-5" />
          </button>

          {/* Tab 3: Tasks */}
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`w-11 h-11 rounded-md flex items-center justify-center transition cursor-pointer ${
              activeTab === 'tasks'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#555555] hover:text-[#111111] hover:bg-[#F8F9FA]'
            }`}
            title="준비 과제 및 물품 체크리스트"
            aria-label="준비 과제 및 물품 체크리스트"
          >
            <CheckSquare className="w-5 h-5" />
          </button>

          {/* Tab 4: Emergency */}
          <button
            type="button"
            onClick={() => setActiveTab('emergency')}
            className={`w-11 h-11 rounded-md flex items-center justify-center transition cursor-pointer ${
              activeTab === 'emergency'
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-[#555555] hover:text-[#111111] hover:bg-[#F8F9FA]'
            }`}
            title={mask('현지 비상 연락망 및 사역지 안내')}
            aria-label={mask('현지 비상 연락망 및 사역지 안내')}
          >
            <Phone className="w-5 h-5" />
          </button>
        </div>
      </nav>
    </div>
  );
}
