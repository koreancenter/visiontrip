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
} from 'lucide-react';
import { MainTabType, VisionTripProject, UserAccount } from '../types';
import { ProjectWithStats } from '../services/api';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSecurityCamouflage, CamouflageText } from '../context/SecurityCamouflageContext';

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
  onOpenIntro?: () => void;
}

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
}: HeaderProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { isCamouflage, toggleCamouflage, mask, terms } = useSecurityCamouflage();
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
    <header className="bg-[#FFFFFF] border-b-2 border-[#111111] sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-5">
          {/* ZONE 1: Brand & Active Project Selector */}
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => onTabChange('dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-hidden"
              title={`${terms.brandName} 대시보드로 이동`}
              aria-label={`${terms.brandName} 대시보드로 이동`}
            >
              <div className="w-9 h-9 bg-[#111111] text-[#FFFFFF] flex items-center justify-center font-extrabold text-[15px] tracking-tight group-hover:bg-[#FFE600] group-hover:text-[#111111] border border-[#111111] transition">
                V
              </div>
              <div className="hidden sm:flex flex-col min-w-0">
                <CamouflageText
                  original="비전트립 ViTA"
                  camouflaged="문화교류 ViTA"
                  className="font-extrabold text-[15px] tracking-tight text-[#111111] leading-tight"
                />
                <CamouflageText
                  original="Vision Trip Assistant"
                  camouflaged="Global Camp Assistant"
                  className="text-[13px] text-[#555555] font-medium tracking-tight leading-none mt-1"
                />
              </div>
            </button>

            {/* Inline Project Switcher */}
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
                  className="flex items-center gap-2 px-3.5 py-2 bg-[#F8F9FA] hover:bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#111111] transition text-left cursor-pointer max-w-[170px] sm:max-w-[270px] truncate min-w-0"
                  title={`활성 프로젝트: ${mask(activeProject.name)} (클릭하여 프로젝트 전환 및 대시보드 보기)`}
                  aria-label={`활성 프로젝트: ${mask(activeProject.name)} (클릭하여 프로젝트 전환 및 대시보드 보기)`}
                  aria-expanded={isProjectDropdownOpen}
                >
                  <span className="font-bold text-[15px] text-[#111111] truncate min-w-0">
                    {mask(activeProject.name)}
                  </span>
                  {activeProject.country && (
                    <span className="hidden lg:inline px-2 py-0.5 text-[13px] font-bold bg-[#5BC2E7] text-[#111111] shrink-0">
                      {mask(activeProject.country)}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-[#111111] shrink-0 transition-transform ${
                      isProjectDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Project Dropdown */}
                {isProjectDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-64 sm:w-72 bg-[#FFFFFF] border-2 border-[#111111] p-2 z-50">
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
                              onTabChange('dashboard');
                              setIsProjectDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 transition cursor-pointer flex items-center justify-between gap-2 ${
                              isActive
                                ? 'bg-[#111111] text-[#FFFFFF] font-bold'
                                : 'text-[#111111] hover:bg-[#F8F9FA]'
                            }`}
                          >
                            <span className="text-[15px] truncate flex-1 tracking-tight" title={mask(proj.name)}>
                              {getShortenedProjectTitle(mask(proj.name))}
                            </span>
                            {isActive && <Check className="w-4 h-4 text-[#FFE600] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* ZONE 2 (Desktop): Main Semantic Navigation Tabs */}
          <div className="hidden md:flex items-center gap-1.5">
            <nav className="flex items-center gap-1" aria-label={mask('메인 사역 탭')}>
              {CORE_TABS.map((tab) => {
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`tab-button-${tab.id}`}
                    onClick={() => onTabChange(tab.id)}
                    className={`py-2 px-3.5 text-[15px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 border ${
                      isActive
                        ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] font-bold'
                        : 'bg-transparent text-[#111111] border-transparent hover:bg-[#F8F9FA] hover:border-[#E2E8F0] font-medium'
                    }`}
                  >
                    <span>{mask(tab.label)}</span>
                  </button>
                );
              })}

              {/* Logistics Dropdown Group (현장 지원) */}
              <div className="relative" ref={logisticsDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsLogisticsOpen((prev) => !prev)}
                  className={`py-2 px-3.5 text-[15px] transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 border ${
                    isLogisticsActive
                      ? 'bg-[#5BC2E7] text-[#111111] border-[#111111] font-bold'
                      : 'bg-transparent text-[#111111] border-transparent hover:bg-[#F8F9FA] hover:border-[#E2E8F0] font-medium'
                  }`}
                  title={mask('현장 물류 및 지원 (숙소, 차량, 사역지, 협력선교사, 준비과제)')}
                  aria-expanded={isLogisticsOpen}
                  aria-haspopup="true"
                >
                  <span>{mask('현장 지원')}</span>
                  {isLogisticsActive && currentLogisticsTab && (
                    <span className="text-[13px] font-bold">· {mask(currentLogisticsTab.label)}</span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-[#111111] transition-transform duration-150 ${
                      isLogisticsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isLogisticsOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-56 bg-[#FFFFFF] border-2 border-[#111111] py-2 z-50">
                    <div className="px-3.5 py-1.5 text-[13px] font-bold text-[#555555] uppercase tracking-wider border-b border-[#E2E8F0] mb-1">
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
                          className={`w-full px-3.5 py-2.5 text-left text-[15px] flex items-center justify-between transition cursor-pointer ${
                            isActive
                              ? 'bg-[#111111] text-[#FFFFFF] font-bold'
                              : 'text-[#111111] hover:bg-[#F8F9FA] font-medium'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className={`w-4 h-4 ${isActive ? 'text-[#FFE600]' : 'text-[#555555]'}`} />
                            <span>{mask(tab.label)}</span>
                          </div>
                          {isActive && <Check className="w-4 h-4 text-[#FFE600]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* ZONE 3: Right Controls (Strictly Icon-Only Buttons per RULE[AGENTS_md]) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Security Camouflage Mode Toggle */}
            <button
              type="button"
              id="header-camouflage-toggle-btn"
              onClick={toggleCamouflage}
              className={`w-8 h-8 transition cursor-pointer flex items-center justify-center border ${
                isCamouflage
                  ? 'bg-[#FFE600] text-[#111111] border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111] hover:bg-[#F8F9FA]'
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
              <Shield className="w-4 h-4" />
            </button>

            {/* Network & Sync (Icon-Only) */}
            {onManualSync && (
              <button
                type="button"
                id="manual-offline-sync-btn"
                onClick={onManualSync}
                disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                className="relative w-8 h-8 text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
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
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-[#111111]' : ''}`} />
                <span
                  className={`absolute bottom-1 right-1 w-2 h-2 rounded-full border border-white ${
                    !isOnline ? 'bg-[#DD6B20]' : isSyncing ? 'bg-[#3182CE]' : 'bg-[#38A169]'
                  }`}
                />
                {pendingSyncCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E53E3E] text-[#FFFFFF] font-bold text-[13px] flex items-center justify-center leading-none">
                    {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                  </span>
                )}
              </button>
            )}

            {/* DESKTOP: Single Unified System & Account Dropdown Trigger (Icon-Only) */}
            <div className="hidden md:block relative" ref={systemMenuRef}>
              <button
                type="button"
                id="header-system-menu-btn"
                onClick={() => setIsSystemMenuOpen((prev) => !prev)}
                className={`w-8 h-8 transition cursor-pointer flex items-center justify-center border ${
                  isSystemMenuOpen
                    ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                    : 'bg-[#FFFFFF] text-[#111111] border-[#E2E8F0] hover:border-[#111111] hover:bg-[#F8F9FA]'
                }`}
                title="시스템 관리 및 계정 메뉴"
                aria-label="시스템 관리 및 계정 메뉴"
                aria-expanded={isSystemMenuOpen}
                aria-haspopup="true"
              >
                {currentUser ? (
                  <div
                    className={`w-6 h-6 rounded-full font-bold text-[13px] flex items-center justify-center ${
                      isSystemMenuOpen ? 'bg-[#FFE600] text-[#111111]' : 'bg-[#111111] text-[#FFFFFF]'
                    }`}
                  >
                    {currentUser.name.slice(0, 1)}
                  </div>
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>

              {isSystemMenuOpen && (
                <div className="absolute top-full right-0 mt-1.5 w-76 bg-[#FFFFFF] border-2 border-[#111111] py-2 z-50">
                  {currentUser ? (
                    <div className="px-4 py-3 border-b border-[#E2E8F0] mb-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#111111] text-[#FFFFFF] font-bold text-[13px] flex items-center justify-center shrink-0">
                            {currentUser.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[15px] text-[#111111] truncate">{currentUser.name}</p>
                            <p className="text-[13px] text-[#555555] truncate">
                              {currentUser.role || (currentUser.isSuperAdmin ? '최고 관리자' : '팀원')}
                            </p>
                          </div>
                        </div>
                        {currentUser.isSuperAdmin && (
                          <span className="px-2 py-0.5 text-[13px] font-bold bg-[#FFE600] text-[#111111] border border-[#111111]">
                            ADMIN
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    onOpenLogin && (
                      <div className="px-4 py-3 border-b border-[#E2E8F0] mb-1">
                        <button
                          type="button"
                          onClick={() => {
                            onOpenLogin();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full py-2.5 text-center text-[15px] font-bold text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer"
                        >
                          팀원 로그인
                        </button>
                      </div>
                    )
                  )}

                  {onTriggerCreateProject && (
                    <div className="px-2 py-1.5 border-b border-[#E2E8F0]">
                      <button
                        type="button"
                        id="menu-create-project-btn"
                        onClick={() => {
                          setIsSystemMenuOpen(false);
                          onTriggerCreateProject();
                        }}
                        className="w-full px-3 py-2.5 text-left text-[15px] font-bold text-[#111111] hover:bg-[#FFE600] flex items-center justify-between transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Plus className="w-4 h-4 text-[#111111]" />
                          <span>새로 만들기</span>
                        </div>
                        <span className="text-[13px] text-[#555555] font-mono">새 프로젝트</span>
                      </button>
                    </div>
                  )}

                  <div className="px-2 py-2">
                    <div className="px-3 py-1.5 text-[13px] font-bold text-[#555555] uppercase tracking-wider">
                      사역 도구
                    </div>
                    {onOpenIntro && (
                      <button
                        type="button"
                        id="menu-open-intro-btn"
                        onClick={() => {
                          onOpenIntro();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <Compass className="w-4 h-4 text-[#3182CE]" />
                        <span>비전트립 ViTA 소개 및 안내</span>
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
                        className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <Smartphone className="w-4 h-4 text-[#555555]" />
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
                        className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <Download className="w-4 h-4 text-[#555555]" />
                        <span>홈 화면에 앱 설치 (PWA)</span>
                      </button>
                    )}
                  </div>

                  <div className="px-2 py-2 border-t border-[#E2E8F0]">
                    <div className="px-3 py-1.5 text-[13px] font-bold text-[#555555] uppercase tracking-wider">
                      시스템 관리
                    </div>
                    <button
                      type="button"
                      id="menu-camouflage-toggle-btn"
                      onClick={() => {
                        toggleCamouflage();
                        setIsSystemMenuOpen(false);
                      }}
                      className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center justify-between transition cursor-pointer font-medium"
                    >
                      <div className="flex items-center gap-2.5">
                        <Shield className={`w-4 h-4 ${isCamouflage ? 'text-[#DD6B20]' : 'text-[#555555]'}`} />
                        <span>보안 모드 (용어 마스킹)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[13px] px-2 py-0.5 font-bold border ${
                            isCamouflage
                              ? 'bg-[#FFE600] text-[#111111] border-[#111111]'
                              : 'bg-[#F8F9FA] text-[#555555] border-[#E2E8F0]'
                          }`}
                        >
                          {isCamouflage ? 'ON' : 'OFF'}
                        </span>
                        <span className="text-[13px] text-[#555555] font-mono hidden sm:inline">Alt+C</span>
                      </div>
                    </button>
                    {currentUser?.isSuperAdmin && onOpenPermissionsManage && (
                      <button
                        type="button"
                        id="menu-permissions-manage-btn"
                        onClick={() => {
                          onOpenPermissionsManage();
                          setIsSystemMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#555555]" />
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
                        className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                      >
                        <UserPlus className="w-4 h-4 text-[#555555]" />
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
                      className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
                    >
                      <RotateCcw className={`w-4 h-4 text-[#555555] ${isResetting ? 'animate-spin' : ''}`} />
                      <span>초기 샘플 데이터 복원</span>
                    </button>
                  </div>

                  {(onOpenLogin || onLogout) && (
                    <div className="px-2 py-2 border-t border-[#E2E8F0]">
                      {onOpenLogin && (
                        <button
                          type="button"
                          id="menu-switch-login-btn"
                          onClick={() => {
                            onOpenLogin();
                            setIsSystemMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 text-left text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                        >
                          <LogIn className="w-4 h-4 text-[#555555]" />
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
                          className="w-full px-3 py-2.5 text-left text-[15px] text-[#E53E3E] hover:bg-[#FEF2F2] flex items-center gap-2.5 transition cursor-pointer font-semibold"
                        >
                          <LogOut className="w-4 h-4" />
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
              className="md:hidden w-8 h-8 text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#111111] transition cursor-pointer flex items-center justify-center"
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
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/45 transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed right-0 top-0 bottom-0 w-[300px] sm:w-[340px] bg-[#FFFFFF] border-l-2 border-[#111111] flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between p-5 border-b-2 border-[#111111]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 bg-[#111111] text-[#FFFFFF] flex items-center justify-center font-bold text-[15px]">
                    V
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[15px] text-[#111111] truncate">
                      {currentUser?.name || terms.brandName}
                    </p>
                    <p className="text-[13px] text-[#555555] truncate">
                      {currentUser?.role || (currentUser?.isSuperAdmin ? '최고 관리자' : '게스트 모드')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-9 h-9 text-[#111111] hover:bg-[#FFE600] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
                  title="메뉴 닫기"
                  aria-label="메뉴 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeProject && (
                <div className="p-4 border-b border-[#E2E8F0] bg-[#F8F9FA]">
                  <p className="text-[13px] text-[#555555] font-bold mb-2">현재 활성 프로젝트</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onTabChange('dashboard');
                      if (onOpenProjectSelector) onOpenProjectSelector();
                    }}
                    className="w-full text-left p-3 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] flex items-center justify-between text-[15px] transition cursor-pointer"
                  >
                    <div className="truncate pr-2">
                      <p className="font-bold text-[#111111] truncate">{mask(activeProject.name)}</p>
                      {activeProject.country && (
                        <p className="text-[13px] text-[#555555] mt-0.5">{mask(activeProject.country)}</p>
                      )}
                    </div>
                    <ChevronDown className="w-4 h-4 text-[#111111] shrink-0" />
                  </button>
                </div>
              )}

              <div className="p-4 border-b border-[#E2E8F0] bg-[#FFFFFF] flex items-center justify-between">
                <span className="text-[15px] text-[#111111] font-bold">{mask('새 비전트립 프로젝트')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileDrawerOpen(false);
                    onTriggerCreateProject?.();
                  }}
                  className="w-9 h-9 text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center shrink-0"
                  title="새로 만들기"
                  aria-label="새로 만들기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 border-b border-[#E2E8F0]">
                <div className="px-1 mb-2.5 text-[13px] font-bold text-[#555555] uppercase tracking-wider">
                  {mask('주요 사역 메뉴')}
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
                        className={`w-full px-3.5 py-2.5 text-[15px] flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'bg-[#111111] text-[#FFFFFF] font-bold'
                            : 'text-[#111111] hover:bg-[#F8F9FA] font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#FFE600]' : 'text-[#555555]'}`} />
                          <span>{mask(tab.label)}</span>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#FFE600]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 border-b border-[#E2E8F0]">
                <div className="px-1 mb-2.5 text-[13px] font-bold text-[#555555] uppercase tracking-wider">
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
                        className={`w-full px-3.5 py-2.5 text-[15px] flex items-center justify-between transition cursor-pointer ${
                          isActive
                            ? 'bg-[#5BC2E7] text-[#111111] font-bold border border-[#111111]'
                            : 'text-[#111111] hover:bg-[#F8F9FA] font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-[#111111]" />
                          <span>{mask(tab.label)}</span>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#111111]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4">
                <div className="px-1 mb-2.5 text-[13px] font-bold text-[#555555] uppercase tracking-wider">
                  시스템 도구
                </div>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleCamouflage()}
                    className="w-full px-3.5 py-2.5 text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center justify-between transition cursor-pointer font-medium"
                  >
                    <div className="flex items-center gap-2.5">
                      <Shield className={`w-4 h-4 ${isCamouflage ? 'text-[#DD6B20]' : 'text-[#555555]'}`} />
                      <span>보안 모드 (용어 마스킹)</span>
                    </div>
                    <span
                      className={`text-[13px] px-2 py-0.5 font-bold border ${
                        isCamouflage
                          ? 'bg-[#FFE600] text-[#111111] border-[#111111]'
                          : 'bg-[#F8F9FA] text-[#555555] border-[#E2E8F0]'
                      }`}
                    >
                      {isCamouflage ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  {onSwitchToMobileMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onSwitchToMobileMode();
                      }}
                      className="w-full px-3.5 py-2.5 text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <Smartphone className="w-4 h-4 text-[#555555]" />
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
                      className="w-full px-3.5 py-2.5 text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <Download className="w-4 h-4 text-[#555555]" />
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
                      className="w-full px-3.5 py-2.5 text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#555555]" />
                      <span>팀원별 권한 관리</span>
                    </button>
                  )}

                  {onOpenSuperAdminRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        onOpenSuperAdminRegister();
                      }}
                      className="w-full px-3.5 py-2.5 text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer font-medium"
                    >
                      <UserPlus className="w-4 h-4 text-[#555555]" />
                      <span>최고 관리자 등록/설정</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onResetData();
                    }}
                    disabled={isResetting}
                    className="w-full px-3.5 py-2.5 text-[15px] text-[#111111] hover:bg-[#F8F9FA] flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
                  >
                    <RotateCcw className={`w-4 h-4 text-[#555555] ${isResetting ? 'animate-spin' : ''}`} />
                    <span>초기 샘플 데이터 복원</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8F9FA] space-y-3">
              <div className="flex items-center justify-between text-[13px] text-[#555555] px-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className={`w-2 h-2 rounded-full ${!isOnline ? 'bg-[#DD6B20]' : 'bg-[#38A169]'}`} />
                  {!isOnline ? '오프라인 모드' : '서버 실시간 연동'}
                </span>
                {onManualSync && (
                  <button
                    type="button"
                    onClick={onManualSync}
                    disabled={isSyncing}
                    className="text-[#111111] font-bold hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {isSyncing ? '동기화 중...' : '지금 동기화'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                {onOpenLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onOpenLogin();
                    }}
                    className="flex-1 py-2.5 bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#111111] text-[15px] font-bold text-[#111111] text-center transition cursor-pointer"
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
                    className="flex-1 py-2.5 text-[15px] font-bold text-[#E53E3E] hover:bg-[#FEF2F2] border border-[#E2E8F0] text-center transition cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm bg-[#FFFFFF] border-2 border-[#111111] p-6 text-[#111111]">
            <div className="flex items-center justify-between pb-3.5 border-b-2 border-[#111111] mb-4">
              <h3 className="text-[20px] font-bold text-[#111111] tracking-tight">
                iOS 홈 화면에 앱 추가
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-2 text-[#111111] hover:bg-[#F8F9FA] border border-[#E2E8F0] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-[15px] text-[#555555] leading-relaxed">
              <p>인터넷이 불안정한 선교지에서도 홈 화면에서 네이티브 앱처럼 바로 실행할 수 있습니다.</p>
              <div className="bg-[#F8F9FA] p-4 space-y-2 border border-[#E2E8F0] text-[#111111]">
                <p>1. Safari 하단 툴바의 <strong>공유</strong> 버튼을 탭합니다.</p>
                <p>2. 메뉴에서 <strong>홈 화면에 추가</strong>를 선택합니다.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 w-full bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] py-3 text-[15px] font-bold text-[#111111] transition cursor-pointer flex items-center justify-center"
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
