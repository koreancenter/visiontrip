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
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col font-sans pb-24 antialiased selection:bg-[#E4E4E7] selection:text-[#09090B]">
      {/* Top Mobile Concierge Header - 15% Sticky Cap Compliant */}
      <header className="sticky top-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-b border-[#18181B] px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          {/* Brand & Project Info */}
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-semibold tracking-wider uppercase text-[#71717A]">
              비전트립 ViTA
            </span>
            <h1 className="text-sm font-semibold tracking-tight text-[#FAFAFA] truncate max-w-[180px] xs:max-w-[220px]">
              {activeProject?.name || '비전트립 사역 관리'}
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
                className="w-8 h-8 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 hover:text-indigo-300 transition flex items-center justify-center cursor-pointer"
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
                className="w-8 h-8 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] text-indigo-400 hover:text-indigo-300 transition flex items-center justify-center cursor-pointer"
                title="비전트립 ViTA 소개 및 이용 안내"
                aria-label="비전트립 ViTA 소개 및 이용 안내"
              >
                <Compass className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Network / Offline Status Badge */}
            <div
              className="flex items-center justify-center w-8 h-8 rounded-lg border border-[#18181B] bg-white/[0.02] transition"
              title={
                !isOnline
                  ? '오프라인 모드: 로컬 캐시 데이터로 작동 중'
                  : serverStatus === 'connected'
                  ? '서버와 실시간 연동 중'
                  : '서버 연결 확인 중'
              }
            >
              {!isOnline ? (
                <WifiOff className="w-3.5 h-3.5 text-[#52525B]" />
              ) : serverStatus === 'connected' ? (
                <span className="w-1.5 h-1.5 rounded-full bg-[#E4E4E7]" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#A1A1AA]" />
              )}
            </div>

            {/* Manual Sync Icon-Only Button */}
            <button
              type="button"
              onClick={onManualSync}
              disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
              className="relative w-8 h-8 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA] transition flex items-center justify-center cursor-pointer disabled:opacity-40"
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
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#FAFAFA]' : ''}`} />
              {pendingSyncCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E4E4E7] text-[#09090B] font-bold text-[9px] flex items-center justify-center ring-2 ring-[#09090B]">
                  {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                </span>
              )}
            </button>

            {/* Desktop Mode Switcher Icon-Only Button */}
            <button
              type="button"
              onClick={onSwitchToDesktopMode}
              className="w-8 h-8 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA] transition flex items-center justify-center cursor-pointer"
              title="데스크탑 전체 관리자 화면으로 전환"
              aria-label="데스크탑 전체 관리자 화면으로 전환"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>

            {/* User Profile / Login Icon-Only Button */}
            <button
              type="button"
              onClick={onOpenLogin}
              className="w-8 h-8 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA] transition flex items-center justify-center cursor-pointer"
              title={currentUser ? `${currentUser.name} (${currentUser.role}) 로그인됨` : '팀원 로그인'}
              aria-label={currentUser ? `${currentUser.name} 계정` : '팀원 로그인'}
            >
              {currentUser ? (
                <div className="w-5 h-5 rounded-full bg-white/[0.06] text-[#FAFAFA] font-semibold text-[10px] flex items-center justify-center">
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
                className="w-8 h-8 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] text-[#52525B] hover:text-[#FAFAFA] transition flex items-center justify-center cursor-pointer"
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
        <div className="bg-indigo-950/90 border-b border-indigo-500/30 px-4 py-2.5 text-xs text-indigo-200 flex items-center justify-between gap-2.5 animate-in fade-in duration-150">
          <span className="leading-snug">
            💡 Safari 하단 공유 버튼(⎋) → <strong>[홈 화면에 추가]</strong>를 눌러 오프라인 현장 앱으로 설치하세요.
          </span>
          <button
            type="button"
            onClick={() => setShowIOSInstallGuide(false)}
            className="w-6 h-6 rounded-md hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
            title="안내 닫기"
            aria-label="안내 닫기"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Copy Toast Notification */}
      {copiedText && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#09090B] text-[#FAFAFA] border border-[#18181B] text-xs flex items-center gap-2">
          <span>{copiedText} 복사되었습니다</span>
        </div>
      )}

      {/* Main Tab Content */}
      <main className="flex-1 px-4 py-4 max-w-lg mx-auto w-full space-y-4">
        {/* ==================== 1. TODAY TAB ==================== */}
        {activeTab === 'today' && (
          <div className="space-y-4">
            {/* Horizontal Day Scroller Carousel */}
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
                    className={`flex flex-col items-center justify-center min-w-[56px] py-2 px-2.5 rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#ECEEF2] border-[#ECEEF2] text-[#111215] shadow-xs'
                        : 'bg-[#16181D] border-[#23262F] text-[#9BA1AE] hover:bg-[#1C1E24]'
                    }`}
                    title={`${dateStr} (${dayName}요일) 사역 일정 보기`}
                    aria-label={`${dateStr} (${dayName}요일) 사역 일정 보기`}
                  >
                    <span className="text-[10px] font-normal opacity-70">
                      {idx + 1}일차
                    </span>
                    <span className="text-sm font-semibold font-mono tabular-nums">{monthDay}</span>
                    <span className="text-[10px] opacity-80">{dayName}</span>
                  </button>
                );
              })}
            </div>

            {/* QT / Prayer Topic Minimal Card */}
            {(dayQtAndPrayer.passage || dayQtAndPrayer.prayer) && (
              <div className="p-4 rounded-2xl bg-[#16181D] border border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)] space-y-2">
                <div className="flex items-center gap-1.5 text-xs text-[#ECEEF2] font-medium">
                  <BookOpen className="w-3.5 h-3.5 text-[#9BA1AE]" />
                  <span>오늘의 말씀 & 중보기도</span>
                </div>
                {dayQtAndPrayer.passage && (
                  <p className="text-xs text-[#9BA1AE] font-serif leading-relaxed">
                    {dayQtAndPrayer.passage}
                  </p>
                )}
                {dayQtAndPrayer.prayer && (
                  <div className="pt-2 border-t border-[#23262F] text-[11px] text-[#9BA1AE]">
                    <span className="text-[#ECEEF2] font-medium mr-1.5">중보:</span>
                    {dayQtAndPrayer.prayer}
                  </div>
                )}
              </div>
            )}

            {/* Timeline Events List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#9BA1AE] px-1">
                <span className="font-medium text-[#ECEEF2]">사역 일정</span>
                <span className="font-mono tabular-nums text-[11px]">{dayEvents.length}건</span>
              </div>

              {dayEvents.length === 0 ? (
                <div className="py-12 text-center rounded-2xl bg-[#16181D] border border-[#23262F] text-[#616773] text-xs">
                  등록된 사역 일정이 없습니다.
                </div>
              ) : (
                dayEvents.map((evt) => {
                  const isExpanded = expandedEventId === evt.id;
                  const isDone = evt.status === '완료';

                  return (
                    <div
                      key={evt.id}
                      className={`rounded-2xl border transition overflow-hidden ${
                        isDone
                          ? 'bg-[#16181D]/60 border-[#23262F] opacity-65'
                          : 'bg-[#16181D] border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)]'
                      }`}
                    >
                      <div
                        className="p-4 cursor-pointer"
                        onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                      >
                        {/* Time & Unboxed Metadata */}
                        <div className="flex items-center justify-between gap-2 text-xs text-[#9BA1AE] mb-1.5">
                          <div className="flex items-center gap-1.5 text-[#ECEEF2] font-mono tabular-nums font-medium">
                            <Clock className="w-3 h-3 text-[#9BA1AE]" />
                            <span>
                              {evt.startTime || '00:00'} - {evt.endTime || '00:00'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#616773]">
                            <span>{evt.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className={isDone ? 'text-[#ECEEF2] font-medium' : 'text-[#9BA1AE]'}>
                              {evt.status}
                            </span>
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="text-sm font-semibold text-[#ECEEF2] mb-1">
                          {evt.title}
                        </h3>

                        {/* Location & Staff */}
                        <div className="flex items-center gap-2 text-xs text-[#9BA1AE]">
                          {evt.location && (
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 text-[#616773] shrink-0" />
                              <span className="truncate">{evt.location}</span>
                            </span>
                          )}
                          {evt.assignedStaff && (
                            <>
                              <span aria-hidden="true" className="text-[#353A47]">·</span>
                              <span className="text-[#9BA1AE] truncate">
                                담당: {evt.assignedStaff}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Expanded Memo Details */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-3 border-t border-[#23262F] bg-[#1C1E24]/60 space-y-3">
                          {evt.memo ? (
                            <div className="text-xs text-[#ECEEF2] whitespace-pre-wrap leading-relaxed font-sans">
                              {evt.memo}
                            </div>
                          ) : (
                            <p className="text-xs text-[#616773]">상세 메모가 없습니다.</p>
                          )}

                          {/* Quick Icon-Only Actions */}
                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#23262F]">
                            {evt.location && (
                              <button
                                type="button"
                                onClick={() => handleCopy(evt.location, '장소')}
                                className="w-8 h-8 rounded-lg bg-[#16181D] border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] transition flex items-center justify-center cursor-pointer shadow-2xs"
                                title="장소 주소 복사"
                                aria-label="장소 주소 복사"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {evt.contact && (
                              <a
                                href={`tel:${evt.contact}`}
                                className="w-8 h-8 rounded-lg bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] transition flex items-center justify-center shadow-2xs"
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
          <div className="space-y-4">
            {/* User ID Card Strip */}
            <div className="p-4 rounded-2xl bg-[#16181D] border border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1C1E24] border border-[#23262F] text-[#ECEEF2] font-semibold text-sm flex items-center justify-center">
                  {(currentUser?.name || linkedAttendee?.name || '팀').slice(0, 1)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#ECEEF2]">
                      {currentUser?.name || linkedAttendee?.name || '방문자'}
                    </h2>
                    <span className="text-[11px] text-[#9BA1AE]">
                      {linkedAttendee?.role || currentUser?.role || '팀원'}
                    </span>
                  </div>
                  <p className="text-xs text-[#616773]">
                    {linkedAttendee?.organization || activeProject?.name || '비전트립 선교팀'}
                  </p>
                </div>
              </div>

              {!currentUser && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-8 h-8 rounded-lg bg-[#2D3342] text-[#ECEEF2] transition flex items-center justify-center cursor-pointer shadow-xs"
                  title="팀원 로그인"
                  aria-label="팀원 로그인"
                >
                  <LogIn className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Accommodation Card */}
            <div className="rounded-2xl bg-[#16181D] border border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#ECEEF2] text-xs font-semibold">
                  <Bed className="w-4 h-4 text-[#9BA1AE]" />
                  <span>배정 숙소 & 방 번호</span>
                </div>
                {linkedAttendee?.roomNumber && (
                  <span className="text-xs font-semibold text-[#ECEEF2] px-2 py-0.5 rounded-md bg-[#1C1E24] border border-[#23262F]">
                    {linkedAttendee.roomNumber}
                  </span>
                )}
              </div>

              {myAccommodation ? (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#ECEEF2]">
                    {myAccommodation.name}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-[#9BA1AE]">
                    <span className="truncate pr-2">{myAccommodation.address}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(myAccommodation.address, '숙소 주소')}
                      className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#222227] text-[#9BA1AE] hover:text-[#ECEEF2] border border-[#23262F] flex items-center justify-center shrink-0 cursor-pointer"
                      title="숙소 주소 복사"
                      aria-label="숙소 주소 복사"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Roommates list */}
                  <div className="pt-3 border-t border-[#23262F]">
                    <span className="text-[11px] text-[#616773] block mb-2 font-medium">
                      룸메이트 ({roommates.length}명)
                    </span>
                    {roommates.length === 0 ? (
                      <p className="text-xs text-[#616773]">배정된 룸메이트가 없습니다.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {roommates.map((rm) => (
                          <div
                            key={rm.id}
                            className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-[#1C1E24] border border-[#23262F] text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-[#ECEEF2]">{rm.name}</span>
                              <span className="text-[11px] text-[#9BA1AE]">{rm.role}</span>
                            </div>
                            {rm.phone && (
                              <a
                                href={`tel:${rm.phone}`}
                                className="w-7 h-7 rounded-md bg-[#16181D] border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center shadow-2xs"
                                title={`${rm.name} 통화`}
                                aria-label={`${rm.name} 통화`}
                              >
                                <Phone className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#616773]">배정된 숙소 정보가 없습니다.</p>
              )}
            </div>

            {/* Vehicle Card */}
            <div className="rounded-2xl bg-[#16181D] border border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#ECEEF2] text-xs font-semibold">
                  <Car className="w-4 h-4 text-[#9BA1AE]" />
                  <span>배정 탑승 차량</span>
                </div>
                {myVehicle?.licensePlate && (
                  <span className="text-xs font-mono font-medium text-[#9BA1AE]">
                    {myVehicle.licensePlate}
                  </span>
                )}
              </div>

              {myVehicle ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEEF2]">
                      {myVehicle.name} ({myVehicle.model})
                    </h3>
                    <div className="text-xs text-[#9BA1AE] mt-1">
                      <span>{myVehicle.type}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#353A47]">·</span>
                      <span className="font-mono tabular-nums">정원 {myVehicle.capacity}인승</span>
                    </div>
                  </div>

                  {/* Driver Contact & WhatsApp */}
                  {myVehicle.driverName && (
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#1C1E24] border border-[#23262F]">
                      <div>
                        <span className="text-[10px] text-[#616773] block">운전 기사</span>
                        <span className="text-xs font-semibold text-[#ECEEF2]">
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
                              className="w-8 h-8 rounded-lg bg-[#16181D] text-[#ECEEF2] border border-[#23262F] hover:bg-[#222227] flex items-center justify-center transition"
                              title="기사님 WhatsApp 메시지"
                              aria-label="기사님 WhatsApp 메시지"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <a
                              href={`tel:${myVehicle.driverContact}`}
                              className="w-8 h-8 rounded-lg bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] flex items-center justify-center transition shadow-2xs"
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
                  <div className="pt-2">
                    <span className="text-[11px] text-[#616773] block mb-1.5 font-medium">
                      동승 팀원 ({coPassengers.length}명)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {coPassengers.map((cp) => (
                        <span
                          key={cp.id}
                          className="text-xs px-2 py-0.5 rounded-md bg-[#1C1E24] text-[#9BA1AE] border border-[#23262F]"
                        >
                          {cp.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#616773]">배정된 차량 정보가 없습니다.</p>
              )}
            </div>
          </div>
        )}

        {/* ==================== 3. TASKS TAB (내 과제 & 체크리스트) ==================== */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#ECEEF2]">준비 과제 & 물품</h2>
                <span className="text-[11px] text-[#9BA1AE] font-mono tabular-nums">
                  완료 {myTasks.filter((t) => t.status === '완료').length} / {myTasks.length}건
                </span>
              </div>

              {/* Add Task Icon-Only Button per RULE[AGENTS_md] */}
              <button
                type="button"
                onClick={() => setIsNewTaskModalOpen(true)}
                className="w-8 h-8 rounded-lg bg-[#ECEEF2] hover:bg-[#252831] text-[#111215] flex items-center justify-center transition cursor-pointer shadow-xs"
                title="새 준비 과제 또는 물품 등록"
                aria-label="새 준비 과제 또는 물품 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Tasks List */}
            <div className="space-y-2">
              {myTasks.length === 0 ? (
                <div className="py-12 text-center rounded-2xl bg-[#16181D] border border-[#23262F] text-[#616773] text-xs">
                  등록된 과제나 물품이 없습니다.
                </div>
              ) : (
                myTasks.map((task) => {
                  const isDone = task.status === '완료';

                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 rounded-2xl border transition flex items-start gap-3 ${
                        isDone
                          ? 'bg-[#16181D]/60 border-[#23262F] opacity-60'
                          : 'bg-[#16181D] border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)]'
                      }`}
                    >
                      {/* Icon-Only Toggle Button */}
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="mt-0.5 w-6 h-6 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center shrink-0 cursor-pointer"
                        title={isDone ? '완료 취소' : '과제 완료 처리'}
                        aria-label={isDone ? '완료 취소' : '과제 완료 처리'}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#ECEEF2]" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#616773] hover:text-[#9BA1AE]" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-xs font-medium leading-snug break-words ${
                            isDone ? 'line-through text-[#616773]' : 'text-[#ECEEF2]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-[#616773] mt-1">
                          <span>{task.category}</span>
                          {task.assignee && (
                            <>
                              <span aria-hidden="true" className="text-[#353A47]">·</span>
                              <span>담당: {task.assignee}</span>
                            </>
                          )}
                          {task.dueDate && (
                            <>
                              <span aria-hidden="true" className="text-[#353A47]">·</span>
                              <span className="font-mono tabular-nums">마감: {task.dueDate}</span>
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
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-[#ECEEF2]">현지 비상 연락망</h2>
              <span className="text-[11px] text-[#9BA1AE]">
                위급 상황 발생 시 즉시 연락 바랍니다
              </span>
            </div>

            {/* Leader Emergency Card */}
            {activeProject?.leaderName && (
              <div className="p-4 rounded-2xl bg-[#1C1E24] border border-[#23262F] shadow-xs space-y-2">
                <span className="text-[10px] font-semibold text-[#ECEEF2] uppercase tracking-wider">
                  인솔 단장 / 책임 교역자
                </span>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEEF2]">
                      {activeProject.leaderName}
                    </h3>
                    <p className="text-xs text-[#9BA1AE] font-mono tabular-nums">{activeProject.leaderContact}</p>
                  </div>
                  {activeProject.leaderContact && (
                    <a
                      href={`tel:${activeProject.leaderContact}`}
                      className="w-9 h-9 rounded-xl bg-[#ECEEF2] hover:bg-[#252831] text-[#111215] flex items-center justify-center transition shadow-xs"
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
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#9BA1AE] px-1">
                협력 선교사 및 현지 동역자 ({vendors.length}명)
              </span>
              {vendors.map((vnd) => (
                <div
                  key={vnd.id}
                  className="p-3.5 rounded-2xl bg-[#16181D] border border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)] flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <h4 className="text-xs font-semibold text-[#ECEEF2] truncate">
                      {vnd.name}
                    </h4>
                    <p className="text-[11px] text-[#616773] truncate">
                      {vnd.category} · {vnd.contactPerson || ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {vnd.phone && (
                      <a
                        href={`https://wa.me/${vnd.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-8 h-8 rounded-lg bg-[#1C1E24] text-[#ECEEF2] border border-[#23262F] hover:bg-[#222227] flex items-center justify-center transition"
                        title="WhatsApp 대화"
                        aria-label="WhatsApp 대화"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {vnd.phone && (
                      <a
                        href={`tel:${vnd.phone}`}
                        className="w-8 h-8 rounded-lg bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] flex items-center justify-center transition shadow-2xs"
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
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-[#9BA1AE] px-1">
                사역지 및 현지 교회 위치 ({venues.length}곳)
              </span>
              {venues.map((venue) => (
                <div
                  key={venue.id}
                  className="p-3.5 rounded-2xl bg-[#16181D] border border-[#23262F] shadow-[0_1px_3px_rgba(0,0,0,0.5)] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-[#ECEEF2]">{venue.name}</h4>
                    <button
                      type="button"
                      onClick={() => handleCopy(venue.address, '사역지 주소')}
                      className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#222227] text-[#9BA1AE] hover:text-[#ECEEF2] border border-[#23262F] flex items-center justify-center cursor-pointer"
                      title="주소 복사"
                      aria-label="주소 복사"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#9BA1AE]">{venue.address}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* New Task Modal */}
      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#16181D] border border-[#23262F] w-full max-w-sm rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#ECEEF2]">새 과제 / 개인 준비물</h3>
              <button
                type="button"
                onClick={() => setIsNewTaskModalOpen(false)}
                className="w-7 h-7 rounded-lg text-[#616773] hover:text-[#ECEEF2] hover:bg-[#1C1E24] flex items-center justify-center cursor-pointer"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="text-[11px] text-[#9BA1AE] block mb-1">내용 / 물품명</label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="예: 상비약 챙기기, 통역 자료 복사"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#1C1E24] border border-[#23262F] text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#ECEEF2]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#9BA1AE] block mb-1">분류</label>
                <select
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#1C1E24] border border-[#23262F] text-[#ECEEF2] focus:outline-hidden focus:border-[#ECEEF2]"
                >
                  <option value="물품/패킹">물품/패킹</option>
                  <option value="사역준비/대본">사역준비/대본</option>
                  <option value="영적훈련/기도">영적훈련/기도</option>
                  <option value="행정/여권비자">행정/여권비자</option>
                  <option value="미디어/보고">미디어/보고</option>
                  <option value="기타">기타</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="w-10 h-10 rounded-xl bg-[#ECEEF2] hover:bg-[#252831] text-[#111215] flex items-center justify-center transition cursor-pointer shadow-xs"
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
      <nav aria-label="모바일 하단 내비게이션" className="fixed bottom-0 inset-x-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-t border-[#18181B] px-6 py-2 pb-safe">
        <div className="max-w-md mx-auto flex items-center justify-between">
          {/* Tab 1: Today */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition cursor-pointer ${
              activeTab === 'today'
                ? 'bg-[#E4E4E7] text-[#09090B]'
                : 'text-[#52525B] hover:text-[#FAFAFA] hover:bg-white/[0.04]'
            }`}
            title="오늘 사역 타임라인"
            aria-label="오늘 사역 타임라인"
          >
            <Calendar className="w-5 h-5" />
          </button>

          {/* Tab 2: Logistics */}
          <button
            type="button"
            onClick={() => setActiveTab('logistics')}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition cursor-pointer ${
              activeTab === 'logistics'
                ? 'bg-[#E4E4E7] text-[#09090B]'
                : 'text-[#52525B] hover:text-[#FAFAFA] hover:bg-white/[0.04]'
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
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition cursor-pointer ${
              activeTab === 'tasks'
                ? 'bg-[#E4E4E7] text-[#09090B]'
                : 'text-[#52525B] hover:text-[#FAFAFA] hover:bg-white/[0.04]'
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
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition cursor-pointer ${
              activeTab === 'emergency'
                ? 'bg-[#E4E4E7] text-[#09090B]'
                : 'text-[#52525B] hover:text-[#FAFAFA] hover:bg-white/[0.04]'
            }`}
            title="현지 비상 연락망 및 사역지 안내"
            aria-label="현지 비상 연락망 및 사역지 안내"
          >
            <Phone className="w-5 h-5" />
          </button>
        </div>
      </nav>
    </div>
  );
}
