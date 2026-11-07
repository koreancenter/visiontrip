import { useState, useRef, useEffect } from 'react';
import {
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
  FolderKanban,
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
  Circle,
  Plus,
} from 'lucide-react';
import { MainTabType, VisionTripProject, UserAccount } from '../types';
import { ProjectWithStats } from '../services/api';
import { usePWAInstall } from '../hooks/usePWAInstall';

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
  projectStatusFilter?: string;
  onProjectStatusFilterChange?: (status: string) => void;
  projectCountryFilter?: string;
  onProjectCountryFilterChange?: (country: string) => void;
  countries?: string[];
  onRefreshData?: () => Promise<void> | void;
  isRefreshingData?: boolean;
  onTriggerCreateProject?: () => void;
}

// Helper to shorten project titles by half using an ellipsis
function getShortenedProjectTitle(name: string): string {
  if (!name) return '';
  const clean = name.replace(/\.\.\.$/, '').trim();
  const halfLen = Math.ceil(clean.length / 2);
  return `${clean.slice(0, halfLen).trim()}...`;
}

// Group 1: Core Ministry Tabs
const CORE_TABS: { id: MainTabType; label: string; icon: typeof Calendar }[] = [
  { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
  { id: 'schedule', label: '사역 일정', icon: Calendar },
  { id: 'attendees', label: '선교 팀원', icon: Users },
  { id: 'budget', label: '선교 재정', icon: FileSpreadsheet },
  { id: 'documents', label: '선교 문서·안전', icon: FileText },
];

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
  serverStatus,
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
  projectStatusFilter = 'all',
  onProjectStatusFilterChange,
  projectCountryFilter = 'all',
  onProjectCountryFilterChange,
  countries = [],
  onRefreshData,
  isRefreshingData = false,
  onTriggerCreateProject,
}: HeaderProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isLogisticsOpen, setIsLogisticsOpen] = useState(false);
  const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);

  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const logisticsDropdownRef = useRef<HTMLDivElement>(null);
  const systemMenuRef = useRef<HTMLDivElement>(null);

  const isLogisticsActive = LOGISTICS_TABS.some((t) => t.id === currentTab);
  const currentLogisticsTab = LOGISTICS_TABS.find((t) => t.id === currentTab);

  // Close dropdowns on outside click or escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        projectDropdownRef.current &&
        !projectDropdownRef.current.contains(target)
      ) {
        setIsProjectDropdownOpen(false);
      }
      if (
        logisticsDropdownRef.current &&
        !logisticsDropdownRef.current.contains(target)
      ) {
        setIsLogisticsOpen(false);
      }
      if (
        systemMenuRef.current &&
        !systemMenuRef.current.contains(target)
      ) {
        setIsSystemMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsProjectDropdownOpen(false);
        setIsLogisticsOpen(false);
        setIsSystemMenuOpen(false);
        setIsMobileDrawerOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Prevent background scroll when mobile drawer is open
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
    <header className="bg-[#111215]/95 backdrop-blur-md border-b border-[#23262F] sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-5">
        {/* Unified 48px Header Row */}
        <div className="flex items-center justify-between h-12 gap-2 sm:gap-4">
          
          {/* ZONE 1: Brand & Active Project Selector */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => onTabChange('dashboard')}
              className="flex items-center gap-2 text-left group cursor-pointer focus:outline-hidden"
              title="비전트립 사역 대시보드로 이동"
              aria-label="비전트립 사역 대시보드로 이동"
            >
              <div className="w-7 h-7 rounded-md bg-[#1C1E24] text-[#ECEEF2] border border-[#2B2F3A] flex items-center justify-center font-serif text-xs font-semibold tracking-tighter group-hover:border-[#3D4352] transition">
                선
              </div>
              <span className="font-semibold text-xs tracking-tight text-[#ECEEF2] hidden sm:inline">
                비전트립 사역
              </span>
            </button>

            {/* Inline Project Switcher Pill & Instant Dropdown */}
            {activeProject ? (
              <div className="relative" ref={projectDropdownRef}>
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
                  className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#16181D] hover:bg-[#1C1E24] border border-[#23262F] hover:border-[#2D313D] transition text-left cursor-pointer max-w-[150px] sm:max-w-[240px] truncate"
                  title={`활성 프로젝트: ${activeProject.name} (클릭하여 사역 전환 및 대시보드 보기)`}
                  aria-label={`활성 프로젝트: ${activeProject.name} (클릭하여 사역 전환 및 대시보드 보기)`}
                  aria-expanded={isProjectDropdownOpen}
                >
                  <span className="font-medium text-xs text-[#ECEEF2] truncate">
                    {activeProject.name}
                  </span>
                  {activeProject.country && (
                    <span className="hidden lg:inline px-1 py-0.2 rounded text-[10px] font-medium bg-[#1F222A] text-[#9BA1AE] border border-[#2B2F3A] shrink-0">
                      {activeProject.country}
                    </span>
                  )}
                  <ChevronDown className={`w-3 h-3 text-[#616773] shrink-0 transition-transform ${isProjectDropdownOpen ? 'rotate-180 text-[#ECEEF2]' : ''}`} />
                </button>

                {/* Instant Project Selector Popover Dropdown (Refined Minimalist Luxury) */}
                {isProjectDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-52 sm:w-56 rounded-xl bg-[#14161C]/98 backdrop-blur-xl border border-[#2F3442] ring-1 ring-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.7),0_2px_8px_rgba(0,0,0,0.5)] p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="max-h-60 overflow-y-auto space-y-0.5 custom-scrollbar">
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
                              onTabChange('dashboard');
                              setIsProjectDropdownOpen(false);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded-lg transition cursor-pointer flex items-center justify-between gap-2 ${
                              isActive
                                ? 'bg-[#1E222C] text-[#ECEEF2] font-medium border border-[#3A4154]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                                : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.05] border border-transparent'
                            }`}
                          >
                            <span
                              className="text-xs truncate font-medium flex-1 tracking-tight"
                              title={proj.name}
                            >
                              {getShortenedProjectTitle(proj.name)}
                            </span>
                            {isActive && (
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* ZONE 2 (Desktop): Main Semantic Navigation Tabs + Fast Action Group */}
          <div className="hidden md:flex items-center gap-2">
            <nav className="flex items-center space-x-1" aria-label="메인 사역 탭">
              {CORE_TABS.map((tab) => {
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`tab-button-${tab.id}`}
                    onClick={() => onTabChange(tab.id)}
                    className={`py-1 px-2.5 text-xs rounded-md transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      isActive
                        ? 'text-[#ECEEF2] bg-[#22252E] border border-[#333744] font-medium'
                        : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}

              {/* Logistics Dropdown Group (현장 지원) */}
              <div className="relative" ref={logisticsDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsLogisticsOpen((prev) => !prev)}
                  className={`py-1 px-2.5 text-xs rounded-md transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    isLogisticsActive
                      ? 'text-[#ECEEF2] bg-[#22252E] border border-[#333744] font-medium'
                      : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
                  }`}
                  title="현장 물류 및 지원 (숙소, 차량, 사역지, 협력선교사, 준비과제)"
                  aria-expanded={isLogisticsOpen}
                  aria-haspopup="true"
                >
                  <span>현장 지원</span>
                  {isLogisticsActive && currentLogisticsTab && (
                    <span className="text-[10px] text-[#9BA1AE] font-normal">
                      · {currentLogisticsTab.label}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3 h-3 text-[#616773] transition-transform duration-150 ${
                      isLogisticsOpen ? 'rotate-180 text-[#ECEEF2]' : ''
                    }`}
                  />
                </button>

                {/* Logistics Dropdown Panel */}
                {isLogisticsOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-44 rounded-lg bg-[#16181D] border border-[#2B2F3A] shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-2.5 py-1 text-[10px] font-semibold text-[#616773] uppercase tracking-wider">
                      현장 지원 및 물류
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
                          className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between transition cursor-pointer ${
                            isActive
                              ? 'text-[#ECEEF2] bg-[#222631] font-medium'
                              : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5 text-[#616773]" />
                            <span>{tab.label}</span>
                          </div>
                          {isActive && <Check className="w-3 h-3 text-[#ECEEF2]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>

            {/* Hairline Divider */}
            <div className="h-4 w-px bg-[#23262F] shrink-0" aria-hidden="true" />

            {/* Fast Action Group: 전체 선택, 전체 국가, 새로고침, 새로 만들기 */}
            <div className="flex items-center gap-1.5 shrink-0" aria-label="사역 및 프로젝트 빠른 필터/액션">
              {/* 전체 선택 (진행 상태 필터) */}
              <select
                id="header-status-select"
                value={projectStatusFilter}
                onChange={(e) => onProjectStatusFilterChange?.(e.target.value)}
                className="h-7 px-2 py-0 bg-[#16181D] hover:bg-[#1C1E24] border border-[#23262F] hover:border-[#2D313D] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2] transition"
                title="진행 상태 필터 (전체 선택)"
                aria-label="진행 상태 필터 (전체 선택)"
              >
                <option value="all">전체 선택</option>
                <option value="계획단계">계획단계</option>
                <option value="준비중">준비중</option>
                <option value="진행중">진행중</option>
                <option value="완료">완료</option>
              </select>

              {/* 전체 국가 (국가 필터) */}
              <select
                id="header-country-select"
                value={projectCountryFilter}
                onChange={(e) => onProjectCountryFilterChange?.(e.target.value)}
                className="h-7 px-2 py-0 bg-[#16181D] hover:bg-[#1C1E24] border border-[#23262F] hover:border-[#2D313D] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden focus:ring-1 focus:ring-[#4A5060] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2] transition"
                title="국가 필터 (전체 국가)"
                aria-label="국가 필터 (전체 국가)"
              >
                <option value="all">전체 국가</option>
                {(countries || []).map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>

              {/* 새로 만들기 (Icon-Only per RULE[AGENTS_md]) */}
              <button
                type="button"
                id="header-create-action-btn"
                onClick={() => onTriggerCreateProject?.()}
                className="w-7 h-7 rounded-md text-[#ECEEF2] bg-[#22252E] hover:bg-[#2B2F3A] border border-[#333744] hover:border-[#4A5060] transition cursor-pointer flex items-center justify-center shrink-0"
                title="새로 만들기"
                aria-label="새로 만들기"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* ZONE 3: Right Controls (Sync & Single Unified Menu Button) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Discreet Network & Sync Pill (Icon-Only per RULE[AGENTS_md]) */}
            {onManualSync && (
              <button
                type="button"
                id="manual-offline-sync-btn"
                onClick={onManualSync}
                disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                className="relative w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#16181D] hover:bg-[#1F2229] border border-[#23262F] transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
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
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#ECEEF2]' : ''}`} />
                {/* Subtle Status Dot */}
                <span
                  className={`absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full ${
                    !isOnline ? 'bg-amber-500' : isSyncing ? 'bg-blue-400' : 'bg-emerald-500'
                  }`}
                />
                {pendingSyncCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[12px] h-[12px] px-0.5 rounded-full bg-[#2B2F3A] text-[#ECEEF2] border border-[#3E4452] font-bold text-[8px] flex items-center justify-center"
                  >
                    {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                  </span>
                )}
              </button>
            )}

            {/* DESKTOP: Single Unified System & Account Dropdown Trigger */}
            <div className="hidden md:block relative" ref={systemMenuRef}>
              <button
                type="button"
                id="header-system-menu-btn"
                onClick={() => setIsSystemMenuOpen((prev) => !prev)}
                className={`w-7 h-7 rounded-md transition cursor-pointer flex items-center justify-center border ${
                  isSystemMenuOpen
                    ? 'bg-[#23262F] text-[#ECEEF2] border-[#3D4352]'
                    : 'bg-[#16181D] text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1F2229] border-[#23262F]'
                }`}
                title="시스템 관리 및 계정 메뉴"
                aria-label="시스템 관리 및 계정 메뉴"
                aria-expanded={isSystemMenuOpen}
                aria-haspopup="true"
              >
                {currentUser ? (
                  <div className="w-5 h-5 rounded-full bg-[#23262F] text-[#ECEEF2] font-semibold text-[10px] flex items-center justify-center">
                    {currentUser.name.slice(0, 1)}
                  </div>
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Desktop System & Account Dropdown Popover */}
              {isSystemMenuOpen && (
                <div className="absolute top-full right-0 mt-1.5 w-64 rounded-xl bg-[#16181D] border border-[#2B2F3A] shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  {/* User Profile Card */}
                  {currentUser ? (
                    <div className="px-3 py-2 border-b border-[#23262F] mb-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-6 h-6 rounded-full bg-[#23262F] text-[#ECEEF2] font-semibold text-xs flex items-center justify-center shrink-0">
                            {currentUser.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-xs text-[#ECEEF2] truncate">
                              {currentUser.name}
                            </p>
                            <p className="text-[10px] text-[#616773] truncate">
                              {currentUser.role || (currentUser.isSuperAdmin ? '최고 관리자' : '팀원')}
                            </p>
                          </div>
                        </div>
                        {currentUser.isSuperAdmin && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-[#1F222A] text-[#9BA1AE] border border-[#2B2F3A]">
                            ADMIN
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    onOpenLogin && (
                      <div className="px-3 py-2 border-b border-[#23262F] mb-1">
                        <button
                          type="button"
                          onClick={() => {
                            onOpenLogin();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full py-1.5 text-center text-xs font-medium text-[#ECEEF2] bg-[#22252E] hover:bg-[#2B2F3A] rounded border border-[#333744] transition cursor-pointer"
                        >
                          팀원 로그인
                        </button>
                      </div>
                    )
                  )}

                  {/* Group: 사역 유틸리티 */}
                  <div className="px-1 py-1">
                    <div className="px-2.5 py-0.5 text-[9px] font-semibold text-[#616773] uppercase tracking-wider">
                      사역 도구
                    </div>
                    {onSwitchToMobileMode && (
                      <button
                        type="button"
                        id="menu-switch-mobile-btn"
                        onClick={() => {
                          onSwitchToMobileMode();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-2.5 py-1.5 text-left text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] rounded flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <Smartphone className="w-3.5 h-3.5 text-[#616773]" />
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
                        className="w-full px-2.5 py-1.5 text-left text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] rounded flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#616773]" />
                        <span>홈 화면에 앱 설치 (PWA)</span>
                      </button>
                    )}
                  </div>

                  {/* Group: 관리자 및 시스템 설정 */}
                  <div className="px-1 py-1 border-t border-[#23262F]">
                    <div className="px-2.5 py-0.5 text-[9px] font-semibold text-[#616773] uppercase tracking-wider">
                      시스템 관리
                    </div>
                    {currentUser?.isSuperAdmin && onOpenPermissionsManage && (
                      <button
                        type="button"
                        id="menu-permissions-manage-btn"
                        onClick={() => {
                          onOpenPermissionsManage();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-2.5 py-1.5 text-left text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] rounded flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#616773]" />
                        <span>팀원별 권한 관리</span>
                      </button>
                    )}
                    {onOpenSuperAdminRegister && (
                      <button
                        type="button"
                        id="menu-super-admin-reg-btn"
                        onClick={() => {
                          onOpenSuperAdminRegister();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-2.5 py-1.5 text-left text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] rounded flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-[#616773]" />
                        <span>최고 관리자 등록/설정</span>
                      </button>
                    )}
                    <button
                      type="button"
                      id="menu-reset-data-btn"
                      onClick={() => {
                        setIsSystemMenuOpen(false);
                        onResetData();
                      }}
                      disabled={isResetting}
                      className="w-full px-2.5 py-1.5 text-left text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] rounded flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 text-[#616773] ${isResetting ? 'animate-spin' : ''}`} />
                      <span>초기 샘플 데이터 복원</span>
                    </button>
                  </div>

                  {/* Group: 계정 전환 및 로그아웃 */}
                  {(onOpenLogin || onLogout) && (
                    <div className="px-1 py-1 border-t border-[#23262F]">
                      {onOpenLogin && (
                        <button
                          type="button"
                          id="menu-switch-login-btn"
                          onClick={() => {
                            onOpenLogin();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full px-2.5 py-1.5 text-left text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] rounded flex items-center gap-2.5 transition cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5 text-[#616773]" />
                          <span>계정 전환</span>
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
                          className="w-full px-2.5 py-1.5 text-left text-xs text-[#616773] hover:text-red-400 hover:bg-red-500/10 rounded flex items-center gap-2.5 transition cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>로그아웃</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MOBILE (< md): Hamburger Button (Icon-Only per RULE[AGENTS_md]) */}
            <button
              type="button"
              id="mobile-hamburger-btn"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#16181D] hover:bg-[#1F2229] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
              title="전체 사역 및 시스템 메뉴 열기"
              aria-label="전체 사역 및 시스템 메뉴 열기"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE SLIDE-OUT DRAWER (SHEET) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Surface */}
          <div className="fixed right-0 top-0 bottom-0 w-[290px] sm:w-[320px] bg-[#14161B] border-l border-[#23262F] shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div>
              <div className="flex items-center justify-between p-4 border-b border-[#23262F]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-[#1C1E24] text-[#ECEEF2] border border-[#2B2F3A] flex items-center justify-center font-serif text-xs font-semibold">
                    선
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-xs text-[#ECEEF2] truncate">
                      {currentUser?.name || '비전트립 사역'}
                    </p>
                    <p className="text-[10px] text-[#616773] truncate">
                      {currentUser?.role || (currentUser?.isSuperAdmin ? '최고 관리자' : '게스트')}
                    </p>
                  </div>
                </div>
                {/* Close Button (Icon-Only per RULE[AGENTS_md]) */}
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                  title="메뉴 닫기"
                  aria-label="메뉴 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Active Project Switcher Section */}
              {activeProject && (
                <div className="p-3 border-b border-[#23262F] bg-[#111215]">
                  <p className="text-[10px] text-[#616773] font-medium mb-1">현재 활성 프로젝트</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onTabChange('dashboard');
                      if (onOpenProjectSelector) onOpenProjectSelector();
                    }}
                    className="w-full text-left p-2 rounded-lg bg-[#16181D] hover:bg-[#1C1E24] border border-[#23262F] flex items-center justify-between text-xs transition cursor-pointer"
                  >
                    <div className="truncate pr-2">
                      <p className="font-medium text-[#ECEEF2] truncate">{activeProject.name}</p>
                      {activeProject.country && (
                        <p className="text-[10px] text-[#9BA1AE]">{activeProject.country}</p>
                      )}
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                  </button>
                </div>
              )}

              {/* Mobile Fast Action & Filter Bar: 전체 선택, 전체 국가, 새로고침, 새로 만들기 */}
              <div className="p-3 border-b border-[#23262F] bg-[#16181D]/60 space-y-2">
                <div className="text-[10px] font-semibold text-[#616773] uppercase tracking-wider">
                  빠른 사역 관리
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <select
                    value={projectStatusFilter}
                    onChange={(e) => onProjectStatusFilterChange?.(e.target.value)}
                    className="flex-1 min-w-[100px] h-7 px-2 py-0 bg-[#121316] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden"
                    title="진행 상태 필터 (전체 선택)"
                    aria-label="진행 상태 필터 (전체 선택)"
                  >
                    <option value="all">전체 선택</option>
                    <option value="계획단계">계획단계</option>
                    <option value="준비중">준비중</option>
                    <option value="진행중">진행중</option>
                    <option value="완료">완료</option>
                  </select>

                  <select
                    value={projectCountryFilter}
                    onChange={(e) => onProjectCountryFilterChange?.(e.target.value)}
                    className="flex-1 min-w-[100px] h-7 px-2 py-0 bg-[#121316] border border-[#23262F] rounded-md text-xs text-[#ECEEF2] focus:outline-hidden"
                    title="국가 필터 (전체 국가)"
                    aria-label="국가 필터 (전체 국가)"
                  >
                    <option value="all">전체 국가</option>
                    {(countries || []).map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onTriggerCreateProject?.();
                    }}
                    className="w-7 h-7 rounded-md text-[#ECEEF2] bg-[#22252E] hover:bg-[#2B2F3A] border border-[#333744] transition cursor-pointer flex items-center justify-center shrink-0"
                    title="새로 만들기"
                    aria-label="새로 만들기"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Nav Section 1: 주요 사역 탭 */}
              <div className="p-3 border-b border-[#23262F]">
                <div className="px-1 mb-2 text-[10px] font-semibold text-[#616773] uppercase tracking-wider">
                  주요 사역 메뉴
                </div>
                <div className="space-y-1">
                  {CORE_TABS.map((tab) => {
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
                        className={`w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'text-[#ECEEF2] bg-[#22252E] font-medium border border-[#333744]'
                            : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-[#616773]" />
                          <span>{tab.label}</span>
                        </div>
                        {isActive && <Check className="w-3.5 h-3.5 text-[#ECEEF2]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nav Section 2: 현장 지원 및 물류 */}
              <div className="p-3 border-b border-[#23262F]">
                <div className="px-1 mb-2 text-[10px] font-semibold text-[#616773] uppercase tracking-wider">
                  현장 지원 및 물류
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
                        className={`w-full px-3 py-1.5 rounded-lg text-xs flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'text-[#ECEEF2] bg-[#22252E] font-medium border border-[#333744]'
                            : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-3.5 h-3.5 text-[#616773]" />
                          <span>{tab.label}</span>
                        </div>
                        {isActive && <Check className="w-3.5 h-3.5 text-[#ECEEF2]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nav Section 3: 시스템 및 관리 도구 */}
              <div className="p-3">
                <div className="px-1 mb-2 text-[10px] font-semibold text-[#616773] uppercase tracking-wider">
                  시스템 도구
                </div>
                <div className="space-y-1">
                  {onSwitchToMobileMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onSwitchToMobileMode();
                      }}
                      className="w-full px-3 py-1.5 rounded-lg text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-[#616773]" />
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
                      className="w-full px-3 py-1.5 rounded-lg text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#616773]" />
                      <span>홈 화면에 앱 설치 (PWA)</span>
                    </button>
                  )}

                  {currentUser?.isSuperAdmin && onOpenPermissionsManage && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onOpenPermissionsManage();
                      }}
                      className="w-full px-3 py-1.5 rounded-lg text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#616773]" />
                      <span>팀원 권한 관리</span>
                    </button>
                  )}

                  {onOpenSuperAdminRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onOpenSuperAdminRegister();
                      }}
                      className="w-full px-3 py-1.5 rounded-lg text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#616773]" />
                      <span>최고 관리자 등록</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onResetData();
                    }}
                    disabled={isResetting}
                    className="w-full px-3 py-1.5 rounded-lg text-xs text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 text-[#616773] ${isResetting ? 'animate-spin' : ''}`} />
                    <span>초기 샘플 데이터 복원</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Drawer Footer: Status & Auth */}
            <div className="p-3 border-t border-[#23262F] bg-[#111215] space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#9BA1AE] px-1">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${!isOnline ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                  {!isOnline ? '오프라인 모드' : '서버 실시간 연동'}
                </span>
                {onManualSync && (
                  <button
                    type="button"
                    onClick={onManualSync}
                    disabled={isSyncing}
                    className="text-[#ECEEF2] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {isSyncing ? '동기화 중...' : '지금 동기화'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-[#1C1E24]">
                {onOpenLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onOpenLogin();
                    }}
                    className="flex-1 py-1.5 rounded-md bg-[#1C1E24] hover:bg-[#23262F] border border-[#2B2F3A] text-xs text-[#ECEEF2] text-center transition cursor-pointer"
                  >
                    계정 전환
                  </button>
                )}
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onLogout();
                    }}
                    className="flex-1 py-1.5 rounded-md text-xs text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 text-center transition cursor-pointer"
                  >
                    로그아웃
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* iOS PWA Install Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-xl bg-[#16181D] border border-[#23262F] p-6 text-[#ECEEF2]">
            <div className="flex items-center justify-between pb-3 border-b border-[#23262F] mb-4">
              <h3 className="text-base font-semibold text-[#ECEEF2] tracking-tight">
                iOS 홈 화면에 앱 추가
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#9BA1AE] leading-relaxed">
              <p>인터넷이 불안정한 선교지에서도 홈 화면에서 네이티브 앱처럼 바로 실행할 수 있습니다.</p>
              <div className="bg-white/[0.02] rounded-lg p-3 space-y-1.5 border border-[#23262F]">
                <p>1. Safari 하단 툴바의 <strong>공유</strong> 버튼을 탭합니다.</p>
                <p>2. 메뉴에서 <strong>홈 화면에 추가</strong>를 선택합니다.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#252831] hover:bg-[#2F333E] border border-[#3A404F] py-2 text-xs font-semibold text-[#ECEEF2] transition cursor-pointer flex items-center justify-center"
              title="안내 창 닫기 확인"
              aria-label="안내 창 닫기 확인"
            >
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
