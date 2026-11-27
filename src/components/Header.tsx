import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Home,
  LayoutDashboard,
  Calendar,
  Users,
  Bed,
  Car,
  MapPin,
  Handshake,
  CheckSquare,
  RefreshCw,
  FileText,
  FileSpreadsheet,
  User,
  ShieldCheck,
  UserPlus,
  LogIn,
  LogOut,
  Smartphone,
  RotateCcw,
  Download,
  ChevronDown,
  X,
  Menu,
  Check,
  Plus,
  Compass,
  Shield,
  Search,
  Zap,
  Sun,
  Moon,
} from 'lucide-react';
import {
  MainTabType,
  VisionTripProject,
  UserAccount,
  ScheduleEvent,
  Attendee,
  Task,
  OfficialDocument,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
} from '../types';
import { ProjectWithStats } from '../services/api';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { useFieldPower } from '../context/FieldPowerContext';
import { useTheme } from '../context/ThemeContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { IntroPageId } from './ViTAFooter';
import { ViTABrandMark } from './ViTALayout';
import {
  EffectiveProjectAccess,
  SHORT_ROLE_LABELS,
  isUserSuperAdmin,
} from '../utils/permissions';

interface SearchableData {
  events: ScheduleEvent[];
  attendees: Attendee[];
  tasks: Task[];
  documents: OfficialDocument[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  venues: Venue[];
  vendors: Vendor[];
}

interface SearchMatchItem {
  id: string;
  tab: MainTabType;
  categoryLabel: string;
  title: string;
  subtitle: string;
}

interface HeaderProps {
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  serverStatus: 'connected' | 'connecting' | 'error';
  onResetData: () => void;
  isResetting: boolean;
  activeProject?: VisionTripProject | null;
  projects?: (ProjectWithStats | VisionTripProject)[];
  onActivateProject?: (id: string) => Promise<void>;
  onOpenProjectSelector?: () => void;
  currentUser?: UserAccount | null;
  onOpenLogin?: () => void;
  onLogout?: () => void;
  onOpenSuperAdminRegister?: () => void;
  onOpenPermissionsManage?: () => void;
  isOnline?: boolean;
  isSyncing?: boolean;
  pendingSyncCount?: number;
  onManualSync?: () => void;
  onSwitchToMobileMode?: () => void;
  onRefreshData?: () => Promise<void> | void;
  isRefreshingData?: boolean;
  onTriggerCreateProject?: () => void;
  onOpenIntro?: (page?: IntroPageId) => void;
  searchableData?: SearchableData;
  effectiveAccess?: EffectiveProjectAccess;
  onOpenSuperAdminConsole?: () => void;
  isDemoMode?: boolean;
  onEnterLoginFromDemo?: () => void;
}

function getShortenedProjectTitle(name: string): string {
  if (!name) return '';
  const clean = name.replace(/\.\.\.$/, '').trim();
  const halfLen = Math.ceil(clean.length / 2);
  return `${clean.slice(0, halfLen).trim()}...`;
}

// Group 2: Field Logistics Tabs (현장 지원)
const LOGISTICS_TABS: { id: MainTabType; label: string; icon: typeof Bed }[] = [
  { id: 'accommodations', label: '숙소 배정', icon: Bed },
  { id: 'vehicles', label: '이동·수송', icon: Car },
  { id: 'venues', label: '선교지/사역지', icon: MapPin },
  { id: 'vendors', label: '협력 선교사', icon: Handshake },
  { id: 'tasks', label: '준비·과제', icon: CheckSquare },
];

export function Header({
  currentTab,
  onTabChange,
  onResetData,
  isResetting,
  activeProject,
  projects = [],
  onActivateProject,
  onOpenProjectSelector,
  currentUser,
  onOpenLogin,
  onLogout,
  onOpenSuperAdminRegister,
  onOpenPermissionsManage,
  isOnline = true,
  isSyncing = false,
  pendingSyncCount = 0,
  onManualSync,
  onSwitchToMobileMode,
  onTriggerCreateProject,
  onOpenIntro,
  searchableData,
  effectiveAccess,
  onOpenSuperAdminConsole,
  isDemoMode = false,
  onEnterLoginFromDemo,
}: HeaderProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { isCamouflage, toggleCamouflage, mask, terms } = useSecurityCamouflage();
  const { isDark, toggleTheme } = useTheme();
  const {
    effectiveType,
    isSlowNetwork,
    dataSaverPreference,
    isDataSaverActive,
    cycleDataSaverPreference,
  } = useFieldPower();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isLogisticsOpen, setIsLogisticsOpen] = useState(false);
  const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);

  const isSuperAdmin = isUserSuperAdmin(currentUser);
  const effectiveRole = effectiveAccess
    ? effectiveAccess.effectiveRole
    : currentUser?.role || 'GUEST';
  const isTeamMemberOnly =
    Boolean(currentUser) && effectiveRole === 'TEAM_MEMBER' && !isSuperAdmin;

  const canManageProjects = effectiveAccess
    ? effectiveAccess.permissions.canManageProjects
    : isSuperAdmin;
  const effectiveRoleLabel = SHORT_ROLE_LABELS[effectiveRole];

  const navCoreTabs = useMemo<{ id: MainTabType; label: string; icon: typeof Calendar }[]>(() => {
    if (isSuperAdmin) {
      return [
        { id: 'permissions', label: '총괄 콘솔', icon: ShieldCheck },
        { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
        { id: 'landing', label: '홈', icon: Home },
        { id: 'schedule', label: '사역 일정', icon: Calendar },
        { id: 'attendees', label: '선교 팀원', icon: Users },
        { id: 'budget', label: '선교 재정', icon: FileSpreadsheet },
        { id: 'documents', label: '선교 문서·안전', icon: FileText },
      ];
    }
    if (isTeamMemberOnly) {
      return [
        { id: 'mypage', label: '내 트립', icon: User },
        { id: 'landing', label: '홈', icon: Home },
        { id: 'schedule', label: '사역 일정', icon: Calendar },
        { id: 'attendees', label: '선교 팀원', icon: Users },
        { id: 'documents', label: '선교 문서·안전', icon: FileText },
      ];
    }
    return [
      { id: 'landing', label: '홈', icon: Home },
      { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
      { id: 'mypage', label: '내 트립', icon: User },
      { id: 'schedule', label: '사역 일정', icon: Calendar },
      { id: 'attendees', label: '선교 팀원', icon: Users },
      { id: 'budget', label: '선교 재정', icon: FileSpreadsheet },
      { id: 'documents', label: '선교 문서·안전', icon: FileText },
    ];
  }, [isSuperAdmin, isTeamMemberOnly]);

  // Global search state
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const logisticsDropdownRef = useRef<HTMLDivElement>(null);
  const systemMenuRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const isLogisticsActive = LOGISTICS_TABS.some((t) => t.id === currentTab);
  const currentLogisticsTab = LOGISTICS_TABS.find((t) => t.id === currentTab);

  // Instant search across all loaded domain collections
  const searchMatches = useMemo<SearchMatchItem[]>(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q || !searchableData) return [];

    const results: SearchMatchItem[] = [];

    for (const evt of searchableData.events || []) {
      if (!evt) continue;
      if (
        (evt.title || '').toLowerCase().includes(q) ||
        (evt.location || '').toLowerCase().includes(q) ||
        (evt.category || '').toLowerCase().includes(q)
      ) {
        results.push({
          id: `evt-${evt.id}`,
          tab: 'schedule',
          categoryLabel: '사역 일정',
          title: mask(evt.title),
          subtitle: `${evt.date} ${evt.startTime || ''}${evt.location ? ` · ${mask(evt.location)}` : ''}`,
        });
      }
    }

    for (const att of searchableData.attendees || []) {
      if (!att) continue;
      if (
        (att.name || '').toLowerCase().includes(q) ||
        (att.role || '').toLowerCase().includes(q) ||
        (att.organization || '').toLowerCase().includes(q)
      ) {
        results.push({
          id: `att-${att.id}`,
          tab: 'attendees',
          categoryLabel: '선교 팀원',
          title: att.name,
          subtitle: `${mask(att.role)}${att.organization ? ` · ${mask(att.organization)}` : ''}`,
        });
      }
    }

    for (const doc of searchableData.documents || []) {
      if (!doc) continue;
      if (
        (doc.title || '').toLowerCase().includes(q) ||
        (doc.docNumber || '').toLowerCase().includes(q) ||
        (doc.recipientName || '').toLowerCase().includes(q)
      ) {
        results.push({
          id: `doc-${doc.id}`,
          tab: 'documents',
          categoryLabel: '선교 문서',
          title: mask(doc.title),
          subtitle: `${doc.docNumber} · ${mask(doc.recipientName)}`,
        });
      }
    }

    for (const task of searchableData.tasks || []) {
      if (!task) continue;
      if (
        (task.title || '').toLowerCase().includes(q) ||
        (task.assignee || '').toLowerCase().includes(q) ||
        (task.category || '').toLowerCase().includes(q)
      ) {
        results.push({
          id: `task-${task.id}`,
          tab: 'tasks',
          categoryLabel: '준비 과제',
          title: mask(task.title),
          subtitle: `${task.dueDate}${task.assignee ? ` · ${task.assignee}` : ''}`,
        });
      }
    }

    for (const acc of searchableData.accommodations || []) {
      if (!acc) continue;
      if ((acc.name || '').toLowerCase().includes(q) || (acc.roomNumber || '').toLowerCase().includes(q)) {
        results.push({
          id: `acc-${acc.id}`,
          tab: 'accommodations',
          categoryLabel: '숙소 배정',
          title: acc.roomNumber ? `${acc.name} (${acc.roomNumber})` : acc.name,
          subtitle: `${acc.roomType} · ${acc.status}`,
        });
      }
    }

    for (const veh of searchableData.vehicles || []) {
      if (!veh) continue;
      if ((veh.name || '').toLowerCase().includes(q) || (veh.driverName || '').toLowerCase().includes(q)) {
        results.push({
          id: `veh-${veh.id}`,
          tab: 'vehicles',
          categoryLabel: '이동 차량',
          title: mask(veh.name),
          subtitle: `${veh.driverName || '기사 미정'} · ${veh.status}`,
        });
      }
    }

    for (const ven of searchableData.venues || []) {
      if (!ven) continue;
      if ((ven.name || '').toLowerCase().includes(q) || (ven.managerName || '').toLowerCase().includes(q)) {
        results.push({
          id: `ven-${ven.id}`,
          tab: 'venues',
          categoryLabel: '선교지',
          title: mask(ven.name),
          subtitle: `${mask(ven.facilityType)} · ${ven.status}`,
        });
      }
    }

    for (const vnd of searchableData.vendors || []) {
      if (!vnd) continue;
      if ((vnd.name || '').toLowerCase().includes(q) || (vnd.contactPerson || '').toLowerCase().includes(q)) {
        results.push({
          id: `vnd-${vnd.id}`,
          tab: 'vendors',
          categoryLabel: '협력 선교사',
          title: mask(vnd.name),
          subtitle: `${mask(vnd.category)} · ${mask(vnd.contactPerson)}`,
        });
      }
    }

    return results.slice(0, 8);
  }, [globalSearch, searchableData, mask]);

  const handleSelectSearchMatch = (match: SearchMatchItem) => {
    onTabChange(match.tab);
    setGlobalSearch('');
    setIsSearchOpen(false);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(target)) {
        setIsProjectDropdownOpen(false);
      }
      if (logisticsDropdownRef.current && !logisticsDropdownRef.current.contains(target)) {
        setIsLogisticsOpen(false);
      }
      if (systemMenuRef.current && !systemMenuRef.current.contains(target)) {
        setIsSystemMenuOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setIsSearchOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsProjectDropdownOpen(false);
        setIsLogisticsOpen(false);
        setIsSystemMenuOpen(false);
        setIsMobileDrawerOpen(false);
        setIsSearchOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileDrawerOpen]);

  return (
    <header className="bg-white dark:bg-[#1A1110] sticky top-0 z-40">
      {/* TIER 1: Thin Top Utility Strip (Project Switcher, Quick Status, System Controls) */}
      <div className="bg-[#F1F5F9] dark:bg-[#211715] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-3">
          {/* Left: Inline Project Switcher & Quick Connection Status */}
          <div className="flex items-center gap-3 min-w-0">
            {activeProject ? (
              <div className="relative min-w-0" ref={projectDropdownRef}>
                <button
                  type="button"
                  id="open-project-selector-header-btn"
                  onClick={() => {
                    if (projects && projects.length > 0) {
                      setIsProjectDropdownOpen((prev) => !prev);
                    } else if (onOpenProjectSelector) {
                      onOpenProjectSelector();
                    }
                  }}
                  className="flex items-center gap-2 px-2.5 py-1 bg-white hover:bg-[#F8FAFC] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] hover:border-[#1B4332] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 rounded-[4px] transition text-left cursor-pointer max-w-[200px] sm:max-w-[300px] truncate min-w-0"
                  title={`활성 프로젝트: ${mask(activeProject.name)} (클릭하여 프로젝트 전환)`}
                  aria-label={`활성 프로젝트: ${mask(activeProject.name)} (클릭하여 프로젝트 전환)`}
                  aria-expanded={isProjectDropdownOpen}
                >
                  <span className="font-bold text-[13px] text-[#0F172A] dark:text-[#F7F4ED] truncate min-w-0">
                    {mask(activeProject.name)}
                  </span>
                  {activeProject.country && (
                    <span className="hidden sm:inline px-1.5 py-0.5 text-[12px] font-bold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] dark:bg-[#E2C38B]/15 dark:text-[#E2C38B] dark:border-[#E2C38B]/40 rounded-[3px] leading-none shrink-0">
                      {mask(activeProject.country)}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#64748B] dark:text-[#C7C1B5] shrink-0 transition-transform ${
                      isProjectDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Project Dropdown */}
                {isProjectDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-64 sm:w-72 bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/22 rounded-[6px] shadow-xl dark:shadow-2xl p-2 z-50">
                    <div className="max-h-64 overflow-y-auto space-y-1 custom-scrollbar">
                      {projects.map((proj) => {
                        const isActive = proj.id === activeProject.id;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={async () => {
                              if (onActivateProject && proj.id !== activeProject.id) {
                                await onActivateProject(proj.id);
                              }
                              onTabChange(isTeamMemberOnly ? 'mypage' : 'dashboard');
                              setIsProjectDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-[4px] transition cursor-pointer flex items-center justify-between gap-2 border ${
                              isActive
                                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#1B4332] dark:bg-[#302422] dark:border-[#E2C38B]/50 dark:text-[#F7F4ED] font-bold'
                                : 'border-transparent text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:bg-[#302422]/70 dark:hover:text-[#F7F4ED]'
                            }`}
                          >
                            <span className="text-[14px] truncate flex-1 tracking-tight" title={mask(proj.name)}>
                              {getShortenedProjectTitle(mask(proj.name))}
                            </span>
                            {isActive && <Check className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <span className="text-[13px] font-medium text-[#334155] dark:text-[#C7C1B5]">{terms.brandName}</span>
            )}

            {/* Quick Status Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-[13px] font-medium text-[#334155] dark:text-[#C7C1B5] pl-3 border-l border-[#CBD5E1] dark:border-[#F7F4ED]/14">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  !isOnline
                    ? 'bg-[#D97706] dark:bg-[#FCD34D]'
                    : isSyncing
                    ? 'bg-[#1E3A8A] dark:bg-[#93C5FD]'
                    : 'bg-[#15803D] dark:bg-[#6EE7B7]'
                }`}
              />
              <span>
                {!isOnline
                  ? `오프라인 (${pendingSyncCount}건 대기)`
                  : isSyncing
                  ? '동기화 중...'
                  : '실시간 동기화'}
              </span>
            </div>
          </div>

          {/* Right: Utility Action Controls (Strictly Icon-Only per RULE[AGENTS_md]) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="header-theme-toggle-btn"
              onClick={toggleTheme}
              className={`w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
                isDark
                  ? 'bg-[#302422] text-[#E2C38B] border-[#E2C38B]/40 hover:bg-[#3B2D2A] hover:border-[#E2C38B]'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#1B4332] hover:text-[#1B4332] hover:bg-[#F8FAFC]'
              }`}
              title={
                isDark
                  ? '야간 / 저조도 현장 모드 사용 중 (클릭하여 주간 라이트 모드로 전환)'
                  : '주간 워크스페이스 모드 사용 중 (클릭하여 야간 / 저조도 현장 모드로 전환)'
              }
              aria-label={
                isDark
                  ? '주간 라이트 모드로 전환'
                  : '야간 저조도 현장 모드로 전환'
              }
              aria-pressed={isDark}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              id="header-camouflage-toggle-btn"
              onClick={toggleCamouflage}
              className={`w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
                isCamouflage
                  ? 'bg-[#B45309] text-white border-[#B45309] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#1B4332] hover:text-[#0F172A] hover:bg-[#F8FAFC] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:border-[#F7F4ED]/35 dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title={
                isCamouflage
                  ? '보안 모드 활성화됨 (대외용어 마스킹 중) - 클릭하여 일반 모드로 전환 (단축키: Alt+C)'
                  : '보안 모드 비활성화 - 클릭하여 민감 선교 용어 마스킹 활성화 (단축키: Alt+C)'
              }
              aria-label={
                isCamouflage
                  ? '보안 모드 활성화됨 (클릭하여 일반 모드로 전환)'
                  : '보안 모드 활성화 (민감 용어 마스킹)'
              }
              aria-pressed={isCamouflage}
            >
              <Shield className="w-3.5 h-3.5" />
            </button>

            {onManualSync && (
              <button
                type="button"
                id="manual-offline-sync-btn"
                onClick={onManualSync}
                disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                className="relative w-7 h-7 rounded-[4px] text-[#334155] hover:text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#1B4332] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#F7F4ED]/35 transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
                title={
                  isSyncing
                    ? '서버와 데이터 동기화 진행 중...'
                    : !isOnline
                    ? `오프라인 모드 (${pendingSyncCount}건 동기화 대기)`
                    : pendingSyncCount > 0
                    ? `온라인: ${pendingSyncCount}건 대기 중 (클릭하여 동기화)`
                    : '온라인: 실시간 연동 완료 (클릭하여 새로고침)'
                }
                aria-label={
                  isSyncing
                    ? '서버와 데이터 동기화 진행 중'
                    : !isOnline
                    ? `오프라인 모드 ${pendingSyncCount}건 대기`
                    : '온라인 실시간 연동 완료'
                }
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#1B4332] dark:text-[#E2C38B]' : ''}`} />
                {pendingSyncCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#B91C1C] text-white dark:bg-[#FCA5A5] dark:text-[#1A1110] font-bold text-[11px] flex items-center justify-center leading-none">
                    {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                  </span>
                )}
              </button>
            )}

            {/* DESKTOP: Single Unified System & Account Dropdown Trigger (Icon-Only) */}
            <div className="hidden lg:block relative" ref={systemMenuRef}>
              <button
                type="button"
                id="header-system-menu-btn"
                onClick={() => setIsSystemMenuOpen((prev) => !prev)}
                className={`w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
                  isSystemMenuOpen
                    ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#1B4332] hover:bg-[#F8FAFC] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 dark:hover:border-[#F7F4ED]/40 dark:hover:bg-[#3B2D2A]'
                }`}
                title="시스템 관리 및 계정 메뉴"
                aria-label="시스템 관리 및 계정 메뉴"
                aria-expanded={isSystemMenuOpen}
                aria-haspopup="true"
              >
                {currentUser ? (
                  <div
                    className={`w-5 h-5 rounded-full font-bold text-[12px] flex items-center justify-center leading-none ${
                      isSystemMenuOpen
                        ? 'bg-white text-[#1B4332] dark:bg-[#1A1110] dark:text-[#E2C38B]'
                        : 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]'
                    }`}
                  >
                    {currentUser.name.slice(0, 1)}
                  </div>
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
              </button>

              {isSystemMenuOpen && (
                <div className="absolute top-full right-0 mt-1.5 w-76 bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/22 rounded-[6px] shadow-xl dark:shadow-2xl py-2 z-50">
                  {currentUser ? (
                    <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110] font-bold text-[13px] flex items-center justify-center shrink-0">
                            {currentUser.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] truncate">{currentUser.name}</p>
                            <p className="text-[13px] text-[#334155] dark:text-[#C7C1B5] truncate">
                              {isDemoMode ? '데모 체험 · ' : ''}
                              {SHORT_ROLE_LABELS[currentUser.role]}
                              {activeProject && !isSuperAdmin ? ` · 현 프로젝트: ${effectiveRoleLabel}` : ''}
                            </p>
                          </div>
                        </div>
                        {isSuperAdmin && (
                          <span className="px-2 py-0.5 text-[12px] font-bold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] dark:bg-[#E2C38B]/15 dark:text-[#E2C38B] dark:border-[#E2C38B]/40 rounded-[3px]">
                            ADMIN
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    onOpenLogin && (
                      <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-1">
                        <button
                          type="button"
                          onClick={() => {
                            onOpenLogin();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full py-2.5 text-center text-[15px] font-bold text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] rounded-[4px] transition cursor-pointer"
                        >
                          팀원 로그인
                        </button>
                      </div>
                    )
                  )}

                  {canManageProjects && !isDemoMode && onTriggerCreateProject && (
                    <div className="px-2 py-1.5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                      <button
                        type="button"
                        id="menu-create-project-btn"
                        onClick={() => {
                          setIsSystemMenuOpen(false);
                          onTriggerCreateProject();
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] font-bold text-[#1B4332] dark:text-[#E2C38B] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center justify-between transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Plus className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                          <span>새로 만들기</span>
                        </div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-mono">새 프로젝트</span>
                      </button>
                    </div>
                  )}

                  <div className="px-2 py-2">
                    <div className="px-3 py-1.5 text-[12px] font-bold text-[#64748B] dark:text-[#948E82] uppercase tracking-wider">
                      사역 도구
                    </div>
                    {currentUser && !navCoreTabs.some((t) => t.id === 'mypage') && (
                      <button
                        type="button"
                        id="menu-mypage-btn"
                        onClick={() => {
                          onTabChange('mypage');
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <User className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                        <span>내 트립 (마이페이지)</span>
                      </button>
                    )}
                    {onOpenIntro && (
                      <button
                        type="button"
                        id="menu-open-intro-btn"
                        onClick={() => {
                          onOpenIntro('overview');
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <Compass className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        <span>제품 소개 · 정책 포털</span>
                      </button>
                    )}
                    {onSwitchToMobileMode && (
                      <button
                        type="button"
                        id="menu-switch-mobile-btn"
                        onClick={() => {
                          onSwitchToMobileMode();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <Smartphone className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                        <span>모바일 팀원 컨시어지 뷰</span>
                      </button>
                    )}
                    {!isInstalled && (isInstallable || isIOS) && (
                      <button
                        type="button"
                        id="menu-pwa-install-btn"
                        onClick={() => {
                          setIsSystemMenuOpen(false);
                          if (isIOS) setShowIOSGuide(true);
                          else install();
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <Download className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                        <span>홈 화면에 앱 설치 (PWA)</span>
                      </button>
                    )}
                  </div>

                  <div className="px-2 py-2 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                    <div className="px-3 py-1.5 text-[12px] font-bold text-[#64748B] dark:text-[#948E82] uppercase tracking-wider">
                      시스템 관리
                    </div>
                    <button
                      type="button"
                      id="menu-theme-toggle-btn"
                      onClick={() => {
                        toggleTheme();
                        setIsSystemMenuOpen(false);
                      }}
                      className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center justify-between transition cursor-pointer font-medium"
                    >
                      <div className="flex items-center gap-2.5">
                        {isDark ? (
                          <Sun className="w-4 h-4 text-[#E2C38B]" />
                        ) : (
                          <Moon className="w-4 h-4 text-[#64748B]" />
                        )}
                        <span>야간 / 저조도 현장 모드</span>
                      </div>
                      <span
                        className={`text-[12px] px-2 py-0.5 font-bold border rounded-[3px] ${
                          isDark
                            ? 'bg-[#E2C38B] text-[#1A1110] border-[#E2C38B]'
                            : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1]'
                        }`}
                      >
                        {isDark ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      id="menu-camouflage-toggle-btn"
                      onClick={() => {
                        toggleCamouflage();
                        setIsSystemMenuOpen(false);
                      }}
                      className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center justify-between transition cursor-pointer font-medium"
                    >
                      <div className="flex items-center gap-2.5">
                        <Shield className={`w-4 h-4 ${isCamouflage ? 'text-[#B45309] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`} />
                        <span>보안 모드 (용어 마스킹)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[12px] px-2 py-0.5 font-bold border rounded-[3px] ${
                            isCamouflage
                              ? 'bg-[#B45309] text-white border-[#B45309] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                              : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/16'
                          }`}
                        >
                          {isCamouflage ? 'ON' : 'OFF'}
                        </span>
                        <span className="text-[12px] text-[#64748B] dark:text-[#948E82] font-mono hidden sm:inline">Alt+C</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      id="menu-datasaver-cycle-btn"
                      onClick={cycleDataSaverPreference}
                      className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center justify-between transition cursor-pointer font-medium"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Zap className={`w-4 h-4 shrink-0 ${isDataSaverActive ? 'text-[#B45309] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`} />
                        <span className="truncate">
                          데이터 절약
                          {isSlowNetwork && effectiveType !== 'unknown'
                            ? ` (${effectiveType.toUpperCase()})`
                            : ''}
                        </span>
                      </div>
                      <span
                        className={`text-[12px] px-2 py-0.5 font-bold border rounded-[3px] shrink-0 ${
                          isDataSaverActive
                            ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                            : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/16'
                        }`}
                      >
                        {dataSaverPreference === 'auto'
                          ? isDataSaverActive
                            ? '자동(ON)'
                            : '자동'
                          : dataSaverPreference === 'on'
                          ? '항상 ON'
                          : '항상 OFF'}
                      </span>
                    </button>
                    {isSuperAdmin && !navCoreTabs.some((t) => t.id === 'permissions') && (
                      <button
                        type="button"
                        id="menu-super-admin-console-btn"
                        onClick={() => {
                          if (onOpenSuperAdminConsole) onOpenSuperAdminConsole();
                          else onTabChange('permissions');
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#1B4332] dark:text-[#E2C38B] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-bold"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        <span>최고 관리자 콘솔</span>
                      </button>
                    )}
                    {isSuperAdmin && onOpenPermissionsManage && (
                      <button
                        type="button"
                        id="menu-permissions-manage-btn"
                        onClick={() => {
                          onOpenPermissionsManage();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                        <span>팀원별 권한 빠른 설정</span>
                      </button>
                    )}
                    {isSuperAdmin && onOpenSuperAdminRegister && (
                      <button
                        type="button"
                        id="menu-super-admin-reg-btn"
                        onClick={() => {
                          onOpenSuperAdminRegister();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <UserPlus className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                        <span>최고 관리자 등록/설정</span>
                      </button>
                    )}
                    {isSuperAdmin && !isDemoMode && (
                      <button
                        type="button"
                        id="menu-reset-data-btn"
                        onClick={() => {
                          setIsSystemMenuOpen(false);
                          onResetData();
                        }}
                        disabled={isResetting}
                        className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
                      >
                        <RotateCcw className={`w-4 h-4 text-[#64748B] dark:text-[#C7C1B5] ${isResetting ? 'animate-spin' : ''}`} />
                        <span>초기 샘플 데이터 복원</span>
                      </button>
                    )}
                  </div>

                  {(onOpenLogin || onEnterLoginFromDemo || onLogout) && (
                    <div className="px-2 py-2 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                      {(isDemoMode ? onEnterLoginFromDemo || onOpenLogin : isSuperAdmin && onOpenLogin) && (
                        <button
                          type="button"
                          id="menu-switch-login-btn"
                          onClick={() => {
                            if (isDemoMode && onEnterLoginFromDemo) {
                              onEnterLoginFromDemo();
                            } else if (onOpenLogin) {
                              onOpenLogin();
                            }
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F1F5F9] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                        >
                          <LogIn className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                          <span>{isDemoMode ? '실제 계정 로그인' : '계정 전환'}</span>
                        </button>
                      )}
                      {onLogout && (
                        <button
                          type="button"
                          id="menu-logout-btn"
                          onClick={() => {
                            onLogout();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-[4px] text-left text-[15px] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#2D1919] flex items-center gap-2.5 transition cursor-pointer font-semibold"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{isDemoMode ? '데모 종료 (로그오프)' : '로그오프'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MOBILE/TABLET (< lg): Hamburger Button (Icon-Only per RULE[AGENTS_md]) */}
            <button
              type="button"
              id="mobile-hamburger-btn"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="lg:hidden w-7 h-7 rounded-[4px] text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/22 transition cursor-pointer flex items-center justify-center"
              title="전체 사역 및 시스템 메뉴 열기"
              aria-label="전체 사역 및 시스템 메뉴 열기"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* TIER 2: Main GNB (height: 72px, crisp white in light mode / sumi canvas in dark mode) */}
      <div className="bg-white dark:bg-[#1A1110] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4 lg:gap-8">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('landing')}
            className="flex items-center text-left group cursor-pointer focus:outline-hidden shrink-0"
            title={`${terms.brandName} 메인 홈으로 이동`}
            aria-label={`${terms.brandName} 메인 홈으로 이동`}
          >
            <ViTABrandMark brandName={terms.brandName} brandSub={terms.brandSub} />
          </button>

          {/* Main Semantic Navigation (Desktop >= lg, single-line bold items) */}
          <nav
            className="hidden lg:flex items-center gap-1.5 xl:gap-3.5 overflow-visible"
            aria-label={mask('메인 사역 탭')}
          >
            {navCoreTabs.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-button-${tab.id}`}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`py-2 px-2.5 text-[14.5px] transition cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#1B4332] dark:text-[#F7F4ED] font-bold border-[#1B4332] dark:border-[#E2C38B]'
                      : 'text-[#334155] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] font-medium border-transparent'
                  }`}
                >
                  {mask(tab.label)}
                </button>
              );
            })}

            {/* Logistics Dropdown Group (현장 지원) */}
            <div className="relative shrink-0" ref={logisticsDropdownRef}>
              <button
                type="button"
                onClick={() => setIsLogisticsOpen((prev) => !prev)}
                className={`py-2 px-2.5 text-[15px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 border-b-2 ${
                  isLogisticsActive
                    ? 'text-[#1B4332] dark:text-[#F7F4ED] font-bold border-[#1B4332] dark:border-[#E2C38B]'
                    : 'text-[#334155] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] font-medium border-transparent'
                }`}
                title={mask('현장 물류 및 지원 (숙소, 차량, 사역지, 협력선교사, 준비과제)')}
                aria-expanded={isLogisticsOpen}
                aria-haspopup="true"
              >
                <span>{mask('현장 지원')}</span>
                {isLogisticsActive && currentLogisticsTab && (
                  <span className="text-[13px] font-bold text-[#B45309] dark:text-[#E2C38B]">· {mask(currentLogisticsTab.label)}</span>
                )}
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    isLogisticsActive ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'
                  } ${isLogisticsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isLogisticsOpen && (
                <div className="absolute top-full left-0 mt-2 w-60 bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/22 rounded-[6px] shadow-xl dark:shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 text-[12px] font-bold text-[#64748B] dark:text-[#948E82] uppercase tracking-wider border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 mb-1">
                    {mask('현장 지원 및 물류')}
                  </div>
                  {LOGISTICS_TABS.map((tab) => {
                    const isActive = currentTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        id={`tab-button-${tab.id}`}
                        type="button"
                        onClick={() => {
                          onTabChange(tab.id);
                          setIsLogisticsOpen(false);
                        }}
                        className={`w-full px-4 py-3 text-left text-[15px] flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'bg-[#ECFDF5] text-[#1B4332] dark:bg-[#302422] dark:text-[#E2C38B] font-bold'
                            : 'text-[#0F172A] hover:bg-[#F8FAFC] dark:text-[#F7F4ED] dark:hover:bg-[#302422]/70 font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`} />
                          <span>{mask(tab.label)}</span>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right: Clean Wired Global Search Bar */}
          <div className="relative w-36 xs:w-44 sm:w-64 lg:w-72 shrink-0" ref={searchBoxRef}>
            <div className="flex items-center gap-2 px-3.5 py-2 bg-[#F8FAFC] focus-within:bg-white dark:bg-[#302422] dark:focus-within:bg-[#3B2D2A] border border-[#CBD5E1] focus-within:border-[#1B4332] dark:border-[#F7F4ED]/18 dark:focus-within:border-[#E2C38B] rounded-[4px] transition">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#948E82] shrink-0" />
              <input
                type="text"
                id="global-gnb-search-input"
                value={globalSearch}
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setIsSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchMatches.length > 0) {
                    e.preventDefault();
                    handleSelectSearchMatch(searchMatches[0]);
                  }
                }}
                placeholder={mask('일정·팀원·문서 통합 검색...')}
                aria-label={mask('통합 검색')}
                className="w-full bg-transparent border-0 text-[14px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] focus:outline-hidden min-w-0"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setGlobalSearch('');
                    setIsSearchOpen(false);
                  }}
                  className="text-[#64748B] hover:text-[#0F172A] dark:text-[#948E82] dark:hover:text-[#F7F4ED] transition cursor-pointer shrink-0"
                  title="검색어 지우기"
                  aria-label="검색어 지우기"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Instant Search Results Popover */}
            {isSearchOpen && globalSearch.trim().length > 0 && (
              <div className="absolute top-full right-0 mt-1.5 w-80 sm:w-96 bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/22 rounded-[6px] shadow-xl dark:shadow-2xl z-50 max-h-96 overflow-y-auto custom-scrollbar divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12">
                {searchMatches.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[14px] text-[#64748B] dark:text-[#948E82]">
                    '{globalSearch}'에 대한 검색 결과가 없습니다.
                  </div>
                ) : (
                  searchMatches.map((match) => (
                    <button
                      key={match.id}
                      type="button"
                      onClick={() => handleSelectSearchMatch(match)}
                      className="w-full px-4 py-3 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#302422] transition cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">{match.title}</p>
                        <p className="text-[13px] text-[#334155] dark:text-[#C7C1B5] truncate mt-0.5">{match.subtitle}</p>
                      </div>
                      <span className="px-2 py-0.5 text-[12px] font-bold bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] dark:bg-[#302422] dark:border-[#F7F4ED]/18 dark:text-[#E2C38B] rounded-[3px] shrink-0">
                        {mask(match.categoryLabel)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE SLIDE-OUT DRAWER (SHEET) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/45 dark:bg-black/70 backdrop-blur-[2px] transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed right-0 top-0 bottom-0 w-[300px] sm:w-[340px] bg-white dark:bg-[#261C1A] border-l border-[#E2E8F0] dark:border-[#F7F4ED]/22 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between p-5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-[4px] bg-[#1B4332] text-white dark:bg-[#F7F4ED] dark:text-[#1A1110] flex items-center justify-center font-serif lining-nums font-bold text-sm tracking-tight shrink-0">
                    V
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] truncate">
                      {currentUser?.name || terms.brandName}
                    </p>
                    <p className="text-[13px] text-[#334155] dark:text-[#C7C1B5] truncate">
                      {currentUser
                        ? `${isDemoMode ? '데모 체험 · ' : ''}${
                            activeProject && !isSuperAdmin
                              ? `${SHORT_ROLE_LABELS[currentUser.role]} · 현 프로젝트: ${effectiveRoleLabel}`
                              : SHORT_ROLE_LABELS[currentUser.role]
                          }`
                        : '데모 체험 모드'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-9 h-9 rounded-[4px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] border border-[#CBD5E1] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422] dark:border-[#F7F4ED]/18 transition cursor-pointer flex items-center justify-center"
                  title="메뉴 닫기"
                  aria-label="메뉴 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeProject && (
                <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#F7F4ED]/14 dark:bg-[#211715]">
                  <p className="text-[12px] text-[#64748B] dark:text-[#948E82] font-bold mb-2">현재 활성 프로젝트</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onTabChange(isTeamMemberOnly ? 'mypage' : 'dashboard');
                      if (onOpenProjectSelector) onOpenProjectSelector();
                    }}
                    className="w-full text-left p-3 bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 rounded-[4px] flex items-center justify-between text-[15px] transition cursor-pointer"
                  >
                    <div className="truncate pr-2">
                      <p className="font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">{mask(activeProject.name)}</p>
                      {activeProject.country && (
                        <p className="text-[13px] text-[#B45309] dark:text-[#E2C38B] mt-0.5">{mask(activeProject.country)}</p>
                      )}
                    </div>
                    <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5] shrink-0" />
                  </button>
                </div>
              )}

              {canManageProjects && !isDemoMode && onTriggerCreateProject && (
                <div className="p-4 border-b border-[#E2E8F0] bg-white dark:border-[#F7F4ED]/14 dark:bg-[#261C1A] flex items-center justify-between">
                  <span className="text-[15px] text-[#0F172A] dark:text-[#F7F4ED] font-bold">{mask('새 비전트립 프로젝트')}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onTriggerCreateProject();
                    }}
                    className="w-9 h-9 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center shrink-0"
                    title="새로 만들기"
                    aria-label="새로 만들기"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                <div className="px-1 mb-2.5 text-[12px] font-bold text-[#64748B] dark:text-[#948E82] uppercase tracking-wider">
                  {mask('주요 사역 메뉴')}
                </div>
                <div className="space-y-1">
                  {navCoreTabs.map((tab) => {
                    const isActive = currentTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          onTabChange(tab.id);
                          setIsMobileDrawerOpen(false);
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-[4px] text-[15px] flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'bg-[#ECFDF5] text-[#1B4332] border border-[#A7F3D0] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#E2C38B]/40 font-bold'
                            : 'text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:bg-[#302422]/70 dark:hover:text-[#F7F4ED] font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#948E82]'}`} />
                          <span>{mask(tab.label)}</span>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                <div className="px-1 mb-2.5 text-[12px] font-bold text-[#64748B] dark:text-[#948E82] uppercase tracking-wider">
                  {mask('현장 지원 및 물류')}
                </div>
                <div className="space-y-1">
                  {LOGISTICS_TABS.map((tab) => {
                    const isActive = currentTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          onTabChange(tab.id);
                          setIsMobileDrawerOpen(false);
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-[4px] text-[15px] flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'bg-[#ECFDF5] text-[#1B4332] border border-[#A7F3D0] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#E2C38B]/40 font-bold'
                            : 'text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:bg-[#302422]/70 dark:hover:text-[#F7F4ED] font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#948E82]'}`} />
                          <span>{mask(tab.label)}</span>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4">
                <div className="px-1 mb-2.5 text-[12px] font-bold text-[#64748B] dark:text-[#948E82] uppercase tracking-wider">
                  시스템 도구
                </div>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleTheme()}
                    className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center justify-between transition cursor-pointer font-medium"
                  >
                    <div className="flex items-center gap-2.5">
                      {isDark ? (
                        <Sun className="w-4 h-4 text-[#E2C38B]" />
                      ) : (
                        <Moon className="w-4 h-4 text-[#64748B]" />
                      )}
                      <span>야간 / 저조도 현장 모드</span>
                    </div>
                    <span
                      className={`text-[12px] px-2 py-0.5 font-bold border rounded-[3px] ${
                        isDark
                          ? 'bg-[#E2C38B] text-[#1A1110] border-[#E2C38B]'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1]'
                      }`}
                    >
                      {isDark ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCamouflage()}
                    className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center justify-between transition cursor-pointer font-medium"
                  >
                    <div className="flex items-center gap-2.5">
                      <Shield className={`w-4 h-4 ${isCamouflage ? 'text-[#B45309] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`} />
                      <span>보안 모드 (용어 마스킹)</span>
                    </div>
                    <span
                      className={`text-[12px] px-2 py-0.5 font-bold border rounded-[3px] ${
                        isCamouflage
                          ? 'bg-[#B45309] text-white border-[#B45309] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/16'
                      }`}
                    >
                      {isCamouflage ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={cycleDataSaverPreference}
                    className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center justify-between transition cursor-pointer font-medium"
                  >
                    <div className="flex items-center gap-2.5">
                      <Zap className={`w-4 h-4 ${isDataSaverActive ? 'text-[#B45309] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`} />
                      <span>
                        데이터 절약
                        {effectiveType !== 'unknown' ? ` (${effectiveType.toUpperCase()})` : ''}
                      </span>
                    </div>
                    <span
                      className={`text-[12px] px-2 py-0.5 font-bold border rounded-[3px] ${
                        isDataSaverActive
                          ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/16'
                      }`}
                    >
                      {dataSaverPreference === 'auto'
                        ? isDataSaverActive
                          ? '자동(ON)'
                          : '자동'
                        : dataSaverPreference === 'on'
                        ? '항상 ON'
                        : '항상 OFF'}
                    </span>
                  </button>
                  {onSwitchToMobileMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onSwitchToMobileMode();
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <Smartphone className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                      <span>모바일 팀원 컨시어지 뷰</span>
                    </button>
                  )}

                  {!isInstalled && (isInstallable || isIOS) && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        if (isIOS) setShowIOSGuide(true);
                        else install();
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <Download className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                      <span>홈 화면에 앱 설치 (PWA)</span>
                    </button>
                  )}

                  {isSuperAdmin && !navCoreTabs.some((t) => t.id === 'permissions') && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        if (onOpenSuperAdminConsole) onOpenSuperAdminConsole();
                        else onTabChange('permissions');
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#1B4332] dark:text-[#E2C38B] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-bold"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                      <span>최고 관리자 콘솔</span>
                    </button>
                  )}

                  {isSuperAdmin && onOpenPermissionsManage && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onOpenPermissionsManage();
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                      <span>팀원별 권한 빠른 설정</span>
                    </button>
                  )}

                  {isSuperAdmin && onOpenSuperAdminRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onOpenSuperAdminRegister();
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <UserPlus className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
                      <span>최고 관리자 등록/설정</span>
                    </button>
                  )}

                  {onOpenIntro && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onOpenIntro('overview');
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <Compass className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                      <span>제품 소개 · 정책 포털</span>
                    </button>
                  )}

                  {isSuperAdmin && !isDemoMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onResetData();
                      }}
                      disabled={isResetting}
                      className="w-full px-3.5 py-2.5 rounded-[4px] text-[15px] text-[#0F172A] dark:text-[#F7F4ED] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
                    >
                      <RotateCcw className={`w-4 h-4 text-[#64748B] dark:text-[#C7C1B5] ${isResetting ? 'animate-spin' : ''}`} />
                      <span>초기 샘플 데이터 복원</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#F7F4ED]/14 dark:bg-[#211715] space-y-3">
              <div className="flex items-center justify-between text-[13px] text-[#334155] dark:text-[#C7C1B5] px-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className={`w-2 h-2 rounded-full ${!isOnline ? 'bg-[#D97706] dark:bg-[#FCD34D]' : 'bg-[#15803D] dark:bg-[#6EE7B7]'}`} />
                  {!isOnline ? '오프라인 모드' : '서버 실시간 연동'}
                </span>
                {onManualSync && (
                  <button
                    type="button"
                    onClick={onManualSync}
                    disabled={isSyncing}
                    className="text-[#1B4332] dark:text-[#E2C38B] font-bold hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {isSyncing ? '동기화 중...' : '지금 동기화'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                {(isDemoMode ? onEnterLoginFromDemo || onOpenLogin : isSuperAdmin && onOpenLogin) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      if (isDemoMode && onEnterLoginFromDemo) {
                        onEnterLoginFromDemo();
                      } else if (onOpenLogin) {
                        onOpenLogin();
                      }
                    }}
                    className="flex-1 py-2.5 bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/22 rounded-[4px] text-[15px] font-bold dark:text-[#F7F4ED] text-center transition cursor-pointer"
                  >
                    {isDemoMode ? '실제 로그인' : '계정 전환'}
                  </button>
                )}
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onLogout();
                    }}
                    className="flex-1 py-2.5 text-[15px] font-bold text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#FECACA] dark:text-[#FCA5A5] dark:hover:bg-[#2D1919] dark:border-[#FCA5A5]/35 rounded-[4px] text-center transition cursor-pointer"
                  >
                    {isDemoMode ? '데모 종료' : '로그오프'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* iOS PWA Install Guide Modal */}
      <BaseModal
        isOpen={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        size="sm"
        icon={<Smartphone className="w-4 h-4" />}
        title="iOS 홈 화면에 앱 추가"
        subtitle="Safari 브라우저에서 간편하게 앱처럼 설치하세요"
        footerActions={
          <ModalIconActionButton
            variant="primary"
            onClick={() => setShowIOSGuide(false)}
            icon={<Check className="w-4 h-4" />}
            label="안내 창 닫기 확인"
          />
        }
      >
        <div className="space-y-3 text-sm text-[#334155] dark:text-[#C7C1B5] leading-relaxed">
          <p>인터넷이 불안정한 선교지에서도 홈 화면에서 네이티브 앱처럼 바로 실행할 수 있습니다.</p>
          <div className="bg-[#F8FAFC] dark:bg-[#302422] p-4 space-y-2 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] text-[#0F172A] dark:text-[#F7F4ED]">
            <p>1. Safari 하단 툴바의 <strong className="text-[#1B4332] dark:text-[#E2C38B]">공유</strong> 버튼을 탭합니다.</p>
            <p>2. 메뉴에서 <strong className="text-[#1B4332] dark:text-[#E2C38B]">홈 화면에 추가</strong>를 선택합니다.</p>
          </div>
        </div>
      </BaseModal>
    </header>
  );
}
