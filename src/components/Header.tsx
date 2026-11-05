import { useState } from 'react';
import {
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
  X,
  Check,
} from 'lucide-react';
import { MainTabType, VisionTripProject, UserAccount } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface HeaderProps {
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  serverStatus: 'connected' | 'connecting' | 'error';
  onResetData: () => void;
  isResetting: boolean;
  activeProject?: VisionTripProject | null;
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
}

export function Header({
  currentTab,
  onTabChange,
  serverStatus,
  onResetData,
  isResetting,
  activeProject,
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
}: HeaderProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const tabs: { id: MainTabType; label: string; icon: typeof Calendar }[] = [
    { id: 'projects', label: '프로젝트 관리', icon: FolderKanban },
    { id: 'mypage', label: '마이페이지', icon: User },
    { id: 'schedule', label: '사역 일정', icon: Calendar },
    { id: 'documents', label: '선교 문서·안전', icon: FileText },
    { id: 'attendees', label: '팀원 관리', icon: Users },
    { id: 'accommodations', label: '숙소 배정', icon: Bed },
    { id: 'vehicles', label: '이동·수송', icon: Car },
    { id: 'venues', label: '선교지/사역지', icon: MapPin },
    { id: 'vendors', label: '협력 선교사', icon: Handshake },
    { id: 'tasks', label: '준비·과제', icon: CheckSquare },
    { id: 'budget', label: '선교 재정', icon: FileSpreadsheet },
  ];

  return (
    <header className="bg-[#09090B]/90 backdrop-blur-md border-b border-[#18181B] sticky top-0 z-30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main 1-Row Top Bar */}
        <div className="flex items-center justify-between h-14 gap-3">
          {/* Zone 1: Logo & Clean Wordmark (Pure Typography and Monochrome Accent Badge) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#E4E4E7] text-[#09090B] flex items-center justify-center font-serif text-sm font-semibold tracking-tighter">
              선
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-sm tracking-tight text-[#FAFAFA]">
                비전트립 사역관리
              </span>
              <span className="text-[10px] text-[#52525B] font-mono tracking-widest uppercase">
                Zero-Network PWA
              </span>
            </div>
          </div>

          {/* Zone 2: Active Project Selector Banner (Pure Typography, Subtle Surface Tone Separation) */}
          {activeProject ? (
            <div className="hidden md:flex items-center gap-2 flex-1 max-w-xl mx-2">
              <button
                type="button"
                onClick={onOpenProjectSelector}
                className="group flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-[#18181B] transition text-left cursor-pointer w-full"
                title="프로젝트 전환 및 관리"
                aria-label="프로젝트 전환 및 관리"
              >
                <div className="flex flex-col min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-xs text-[#FAFAFA] truncate max-w-[260px] lg:max-w-[340px]">
                      {activeProject.name}
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-white/[0.03] text-[#A1A1AA] border border-[#18181B] shrink-0">
                      {activeProject.country || '선교지'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#A1A1AA] truncate max-w-[320px]">
                    {activeProject.theme || `${activeProject.startDate} ~ ${activeProject.endDate}`}
                  </span>
                </div>
                <span className="text-[10px] text-[#52525B] font-mono shrink-0 group-hover:text-[#FAFAFA]">
                  전환
                </span>
              </button>
            </div>
          ) : (
            <div className="flex-1" />
          )}

          {/* Zone 3: Profile & Icon-Only Action Group */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Logged in User Profile Strip */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/[0.02] border border-[#18181B] text-xs">
                <div className="w-5 h-5 rounded-full bg-white/[0.06] text-[#FAFAFA] font-semibold text-[10px] flex items-center justify-center">
                  {currentUser.name.slice(0, 1)}
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight pr-1">
                  <span className="font-medium text-[#FAFAFA] text-[11px] truncate max-w-[85px]">
                    {currentUser.name}
                  </span>
                  <span className="text-[9px] text-[#52525B]">
                    {currentUser.role === 'SUPER_ADMIN'
                      ? '최고관리자'
                      : currentUser.role === 'PROJECT_ADMIN'
                      ? '팀장'
                      : currentUser.role === 'FINANCE_ADMIN'
                      ? '회계'
                      : currentUser.role === 'LOGISTICS_ADMIN'
                      ? '물류'
                      : '팀원'}
                  </span>
                </div>

                {/* My Page Quick Button (Icon-Only per RULE[AGENTS_md]) */}
                <button
                  type="button"
                  onClick={() => onTabChange('mypage')}
                  className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center ${
                    currentTab === 'mypage'
                      ? 'text-[#09090B] bg-[#E4E4E7]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04]'
                  }`}
                  title="마이페이지로 이동"
                  aria-label="마이페이지로 이동"
                >
                  <User className="w-3.5 h-3.5" />
                </button>

                {/* Permissions Manage Button (Icon-Only per RULE[AGENTS_md]) */}
                {currentUser.isSuperAdmin && onOpenPermissionsManage && (
                  <button
                    type="button"
                    onClick={onOpenPermissionsManage}
                    className="p-1.5 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                    title="최고 관리자: 팀원별 권한 관리"
                    aria-label="최고 관리자: 팀원별 권한 관리"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Switch User / Login Button (Icon-Only per RULE[AGENTS_md]) */}
                {onOpenLogin && (
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="p-1.5 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                    title="계정 전환 및 로그인"
                    aria-label="계정 전환 및 로그인"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Logout Button (Icon-Only per RULE[AGENTS_md]) */}
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-1.5 rounded-md text-[#52525B] hover:text-[#FAFAFA] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                    title="로그아웃"
                    aria-label="로그아웃"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              onOpenLogin && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-8 h-8 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
                  title="팀원 로그인"
                  aria-label="팀원 로그인"
                >
                  <LogIn className="w-4 h-4" />
                </button>
              )
            )}

            {/* Super Admin Register Modal Button (Icon-Only per RULE[AGENTS_md]) */}
            {onOpenSuperAdminRegister && (
              <button
                type="button"
                id="open-super-admin-reg-btn"
                onClick={onOpenSuperAdminRegister}
                className="w-8 h-8 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
                title="최고 관리자 등록 및 설정"
                aria-label="최고 관리자 등록 및 설정"
              >
                <UserPlus className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Switch to Mobile Concierge View Button (Icon-Only per RULE[AGENTS_md]) */}
            {onSwitchToMobileMode && (
              <button
                type="button"
                id="switch-to-mobile-view-btn"
                onClick={onSwitchToMobileMode}
                className="w-8 h-8 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center"
                title="모바일 팀원 컨시어지 뷰로 전환"
                aria-label="모바일 팀원 컨시어지 뷰로 전환"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Mobile Project Selector Button (Icon-Only per RULE[AGENTS_md], lg:hidden) */}
            {onOpenProjectSelector && (
              <button
                type="button"
                id="open-project-selector-header-btn"
                onClick={onOpenProjectSelector}
                className="w-8 h-8 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer flex items-center justify-center lg:hidden"
                title="비전트립 프로젝트 전환 및 선택"
                aria-label="비전트립 프로젝트 전환 및 선택"
              >
                <FolderKanban className="w-3.5 h-3.5" />
              </button>
            )}

            {/* PWA Install Button (Icon-Only per RULE[AGENTS_md]) */}
            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                id="pwa-install-header-btn"
                onClick={isIOS ? () => setShowIOSGuide(true) : install}
                className="w-8 h-8 rounded-lg text-[#09090B] bg-[#E4E4E7] hover:bg-[#FAFAFA] transition cursor-pointer flex items-center justify-center"
                title="오프라인 앱 설치 (PWA)"
                aria-label="오프라인 앱 설치 (PWA)"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Network & Offline Status Indicator (Monochrome Minimalist Pure Typography) */}
            <div
              className="flex items-center px-2 py-1 rounded-lg text-xs font-mono font-medium border border-[#18181B] bg-white/[0.02] transition"
              title={
                !isOnline
                  ? '오프라인 모드: 로컬 저장소 데이터로 작동 중'
                  : serverStatus === 'connected'
                  ? '서버와 실시간 연동 중'
                  : serverStatus === 'connecting'
                  ? '서버와 동기화 중...'
                  : '로컬 데이터로 작동 중'
              }
            >
              {!isOnline ? (
                <span className="text-[#52525B] text-[10px] font-mono tracking-wider">OFFLINE</span>
              ) : serverStatus === 'connected' ? (
                <span className="text-[#FAFAFA] text-[10px] font-mono tracking-wider">ONLINE</span>
              ) : serverStatus === 'connecting' ? (
                <span className="text-[#A1A1AA] text-[10px] font-mono tracking-wider animate-pulse">SYNCING</span>
              ) : (
                <span className="text-[#52525B] text-[10px] font-mono tracking-wider">LOCAL</span>
              )}
            </div>

            {/* Manual Sync Button (Icon-Only per RULE[AGENTS_md]) */}
            {onManualSync && (
              <button
                type="button"
                id="manual-offline-sync-btn"
                onClick={onManualSync}
                disabled={isSyncing || (!isOnline && pendingSyncCount === 0)}
                className="relative w-8 h-8 rounded-lg text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer disabled:opacity-30 flex items-center justify-center"
                title={
                  isSyncing
                    ? '서버와 데이터 동기화 진행 중...'
                    : !isOnline
                    ? `오프라인 상태 (${pendingSyncCount}건 대기)`
                    : pendingSyncCount > 0
                    ? `${pendingSyncCount}건의 변경사항 동기화`
                    : '서버와 최신 데이터 동기화'
                }
                aria-label={
                  isSyncing
                    ? '서버와 데이터 동기화 진행 중...'
                    : !isOnline
                    ? `오프라인 상태 (${pendingSyncCount}건 대기)`
                    : pendingSyncCount > 0
                    ? `${pendingSyncCount}건의 변경사항 동기화`
                    : '서버와 최신 데이터 동기화'
                }
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#FAFAFA]' : ''}`} />
                {pendingSyncCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#E4E4E7] text-[#09090B] font-bold text-[9px] flex items-center justify-center ring-2 ring-[#09090B]"
                    title={`${pendingSyncCount}개의 동기화 대기 항목`}
                  >
                    {pendingSyncCount > 9 ? '9+' : pendingSyncCount}
                  </span>
                )}
              </button>
            )}

            {/* Reset Seed Button (Icon-Only per RULE[AGENTS_md]) */}
            <button
              type="button"
              id="reset-seed-data-btn"
              onClick={onResetData}
              disabled={isResetting}
              className="w-8 h-8 rounded-lg text-[#52525B] hover:text-[#FAFAFA] hover:bg-white/[0.04] border border-[#18181B] transition cursor-pointer disabled:opacity-30 flex items-center justify-center"
              title="초기 샘플 데이터로 복원"
              aria-label="초기 샘플 데이터로 복원"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-[#FAFAFA]' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs - Pure Typography without Left Icons */}
        <nav className="flex space-x-1 border-t border-[#18181B] -mb-px overflow-x-auto scrollbar-none py-1.5">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-button-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`py-1.5 px-3 text-xs font-medium rounded-md transition cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[#09090B] bg-[#E4E4E7] font-semibold'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.03]'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* iOS PWA Install Guide Modal (Deep Mineral Black & Hairline, Pure Typography) */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-xl bg-[#09090B] border border-[#18181B] p-6 text-[#FAFAFA]">
            <div className="flex items-center justify-between pb-3 border-b border-[#18181B] mb-4">
              <h3 className="text-base font-semibold text-[#FAFAFA] tracking-tight">
                iOS 홈 화면에 앱 추가
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#A1A1AA] leading-relaxed">
              <p>인터넷이 불안정한 선교지에서도 홈 화면에서 네이티브 앱처럼 바로 실행할 수 있습니다.</p>
              <div className="bg-white/[0.02] rounded-lg p-3 space-y-1.5 border border-[#18181B]">
                <p>1. Safari 하단 툴바의 <strong>공유</strong> 버튼을 탭합니다.</p>
                <p>2. 메뉴에서 <strong>홈 화면에 추가</strong>를 선택합니다.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#E4E4E7] py-2 text-xs font-semibold text-[#09090B] hover:bg-[#FAFAFA] transition cursor-pointer flex items-center justify-center"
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
