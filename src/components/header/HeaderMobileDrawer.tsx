import {
  Calendar,
  Check,
  ChevronDown,
  Compass,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  KeyRound,
  LayoutDashboard,
  RotateCcw,
  Shield,
  ShieldCheck,
  Smartphone,
  User,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  DemoPersonaRole,
  MainTabType,
  UserAccount,
  VisionTripProject,
} from '../../types';
import { ThemeSelector } from '../ThemeSelector';
import { IntroPageId } from '../ViTAFooter';
import {
  DEMO_PERSONAS,
  EffectiveProjectAccess,
  SHORT_ROLE_LABELS,
} from '../../utils/permissions';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { useFieldPower } from '../../context/FieldPowerContext';
import { DEMO_ROLE_ORDER, LOGISTICS_DOCS_SUBTABS } from './headerConstants';

interface HeaderMobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  currentUser?: UserAccount | null;
  activeProject?: VisionTripProject | null;
  effectiveAccess?: EffectiveProjectAccess;
  effectiveRole: EffectiveProjectAccess['effectiveRole'] | UserAccount['role'];
  effectiveRoleLabel: string;
  roleStatusPillLabel: string;
  isSuperAdmin: boolean;
  isTeamMemberOnly: boolean;
  canJoinViaCode: boolean;
  isDemoMode: boolean;
  demoRole: DemoPersonaRole;
  onSwitchDemoRole?: (role: DemoPersonaRole) => void;
  dashboardSubTabs: { id: MainTabType; label: string; icon: typeof LayoutDashboard }[];
  isOnline: boolean;
  isSyncing: boolean;
  isResetting: boolean;
  isInstalled: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  onManualSync?: () => void;
  onOpenProjectSelector?: () => void;
  onOpenJoinProject?: () => void;
  onSwitchToMobileMode?: () => void;
  onOpenPermissionsManage?: () => void;
  onOpenSuperAdminRegister?: () => void;
  onOpenIntro?: (page?: IntroPageId) => void;
  onResetData: () => void;
  onShowIOSGuide: () => void;
  onInstallPWA: () => void;
  onEnterLoginFromDemo?: () => void;
  onOpenLogin?: () => void;
  onLogout?: () => void;
}

export function HeaderMobileDrawer({
  isOpen,
  onClose,
  currentTab,
  onTabChange,
  currentUser,
  activeProject,
  effectiveAccess,
  effectiveRole,
  effectiveRoleLabel,
  roleStatusPillLabel,
  isSuperAdmin,
  isTeamMemberOnly,
  canJoinViaCode,
  isDemoMode,
  demoRole,
  onSwitchDemoRole,
  dashboardSubTabs,
  isOnline,
  isSyncing,
  isResetting,
  isInstalled,
  isInstallable,
  isIOS,
  onManualSync,
  onOpenProjectSelector,
  onOpenJoinProject,
  onSwitchToMobileMode,
  onOpenPermissionsManage,
  onOpenSuperAdminRegister,
  onOpenIntro,
  onResetData,
  onShowIOSGuide,
  onInstallPWA,
  onEnterLoginFromDemo,
  onOpenLogin,
  onLogout,
}: HeaderMobileDrawerProps) {
  const { isCamouflage, toggleCamouflage, mask, terms } = useSecurityCamouflage();
  const {
    effectiveType,
    dataSaverPreference,
    isDataSaverActive,
    cycleDataSaverPreference,
  } = useFieldPower();

  if (!isOpen) return null;

  const renderDrawerNavItem = (item: {
    id: MainTabType;
    label: string;
    icon: typeof LayoutDashboard;
  }) => {
    const isActive = currentTab === item.id;
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onTabChange(item.id);
          onClose();
        }}
        className={`w-full px-3 py-2 rounded-[4px] text-[14.5px] flex items-center justify-between transition cursor-pointer ${
          isActive
            ? 'bg-accent-soft text-accent border border-accent-soft-border dark:bg-elevated dark:border-accent font-bold'
            : 'text-ink-secondary hover:bg-surface-hover hover:text-ink font-medium'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <Icon className="w-4 h-4" />
          <span>{mask(item.label)}</span>
        </span>
        {isActive && <Check className="w-4 h-4" />}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-slate-900/45 dark:bg-black/70 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed right-0 top-0 bottom-0 w-[300px] sm:w-[340px] bg-surface border-l border-line shadow-2xl flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="flex items-center justify-between p-4 border-b border-line">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-[4px] bg-accent text-accent-ink flex items-center justify-center font-serif lining-nums font-bold text-sm tracking-tight shrink-0">
                V
              </div>
              <div className="min-w-0">
                <p className="font-bold text-[15px] text-ink truncate">
                  {currentUser?.name || terms.brandName}
                </p>
                <p className="text-[12.5px] text-ink-secondary truncate">
                  {currentUser
                    ? `${isDemoMode ? '데모 · ' : ''}${
                        activeProject && !isSuperAdmin
                          ? `${effectiveRoleLabel}${
                              effectiveAccess?.duty ? ` (${effectiveAccess.duty})` : ''
                            }`
                          : SHORT_ROLE_LABELS[currentUser.role]
                      }`
                    : '데모 체험 모드'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-[4px] text-ink-muted hover:text-ink hover:bg-surface-hover-strong border border-line-strong dark:text-ink-secondary dark:hover:bg-surface-hover transition cursor-pointer flex items-center justify-center"
              title="메뉴 닫기"
              aria-label="메뉴 닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-4 py-2 border-b border-line bg-sub/60">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11.5px] font-bold ${
                effectiveRole === 'SUPER_ADMIN'
                  ? 'bg-highlight-soft text-highlight border-highlight-border'
                  : effectiveRole === 'PROJECT_ADMIN'
                  ? 'bg-accent-soft text-accent border-accent-soft-border'
                  : 'bg-elevated text-ink-secondary border-line-strong'
              }`}
            >
              {effectiveRole === 'SUPER_ADMIN' ? (
                <ShieldCheck className="w-3 h-3 shrink-0" />
              ) : effectiveRole === 'PROJECT_ADMIN' ? (
                <LayoutDashboard className="w-3 h-3 shrink-0" />
              ) : (
                <Eye className="w-3 h-3 shrink-0" />
              )}
              <span>{mask(roleStatusPillLabel)}</span>
            </span>
          </div>

          {isDemoMode && onSwitchDemoRole && (
            <div className="p-4 border-b border-line bg-highlight-soft dark:border-line-strong dark:bg-sub space-y-2">
              <p className="text-[11.5px] font-bold text-highlight">데모 역할 전환</p>
              <div className="grid grid-cols-3 gap-1.5">
                {DEMO_ROLE_ORDER.map((role) => {
                  const spec = DEMO_PERSONAS[role];
                  const isActive = demoRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        onSwitchDemoRole(role);
                        onClose();
                      }}
                      className={`py-1.5 rounded-[4px] text-[12px] font-bold border transition cursor-pointer ${
                        isActive
                          ? 'bg-accent text-accent-ink border-accent'
                          : 'bg-surface text-ink-secondary border-line-strong dark:bg-elevated'
                      }`}
                    >
                      {spec.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeProject && (
            <div className="p-4 border-b border-line bg-elevated dark:border-line-strong dark:bg-sub space-y-2">
              <p className="text-[11.5px] text-ink-muted font-bold">현재 활성 프로젝트</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTabChange(
                    isSuperAdmin ? 'permissions' : isTeamMemberOnly ? 'mypage' : 'dashboard'
                  );
                  if (onOpenProjectSelector) onOpenProjectSelector();
                }}
                className="w-full text-left p-2.5 bg-surface hover:bg-surface-hover-strong border border-line-strong dark:bg-elevated rounded-[4px] flex items-center justify-between text-[14px] transition cursor-pointer"
              >
                <div className="truncate pr-2">
                  <p className="font-bold text-ink truncate">{mask(activeProject.name)}</p>
                  {activeProject.country && (
                    <p className="text-[12px] text-highlight mt-0.5">{mask(activeProject.country)}</p>
                  )}
                </div>
                <ChevronDown className="w-4 h-4 text-ink-muted dark:text-ink-secondary shrink-0" />
              </button>
              {canJoinViaCode && onOpenJoinProject && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenJoinProject();
                  }}
                  title="참여 코드로 프로젝트 합류"
                  aria-label="참여 코드로 프로젝트 합류"
                  className="w-full h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Role-Tailored Domains in Mobile Drawer */}
          {isTeamMemberOnly ? (
            <div className="p-4 border-b border-line space-y-1">
              <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
                팀 멤버 워크스페이스
              </div>
              {[
                { id: 'mypage' as MainTabType, label: '내 트립', icon: User },
                { id: 'schedule' as MainTabType, label: '사역 일정', icon: Calendar },
                { id: 'attendees' as MainTabType, label: '선교 팀원', icon: Users },
                { id: 'documents' as MainTabType, label: '안내 문서', icon: FileText },
              ].map(renderDrawerNavItem)}
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-line space-y-1">
                <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
                  {mask('5대 운영 도메인')}
                </div>
                {dashboardSubTabs.map(renderDrawerNavItem)}
                {[
                  { id: 'schedule' as MainTabType, label: '사역 일정', icon: Calendar },
                  { id: 'attendees' as MainTabType, label: '선교 팀원', icon: Users },
                  { id: 'budget' as MainTabType, label: '선교 재정', icon: FileSpreadsheet },
                ].map(renderDrawerNavItem)}
              </div>

              <div className="p-4 border-b border-line space-y-1">
                <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
                  {mask('선교 문서·안내 및 현장 물류')}
                </div>
                {LOGISTICS_DOCS_SUBTABS.map(renderDrawerNavItem)}
              </div>
            </>
          )}

          <div className="p-4 border-b border-line space-y-2">
            <div className="px-1 text-[11.5px] font-bold text-ink-muted tracking-wider">
              워크스페이스 테마 · 사계절
            </div>
            <ThemeSelector variant="grid" />
          </div>

          <div className="p-4 space-y-1">
            <div className="px-1 mb-2 text-[11.5px] font-bold text-ink-muted tracking-wider">
              시스템 도구
            </div>
            <button
              type="button"
              onClick={() => toggleCamouflage()}
              className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center justify-between transition cursor-pointer font-medium"
            >
              <div className="flex items-center gap-2.5">
                <Shield className={`w-4 h-4 ${isCamouflage ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
                <span>보안 모드 (용어 마스킹)</span>
              </div>
              <span
                className={`text-[11.5px] px-2 py-0.5 font-bold border rounded-[3px] ${
                  isCamouflage
                    ? 'bg-highlight text-white border-highlight dark:bg-accent dark:text-accent-ink dark:border-accent'
                    : 'bg-elevated text-ink-secondary border-line-strong'
                }`}
              >
                {isCamouflage ? 'ON' : 'OFF'}
              </span>
            </button>
            <button
              type="button"
              onClick={cycleDataSaverPreference}
              className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center justify-between transition cursor-pointer font-medium"
            >
              <div className="flex items-center gap-2.5">
                <Zap className={`w-4 h-4 ${isDataSaverActive ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
                <span>
                  데이터 절약
                  {effectiveType !== 'unknown' ? ` (${effectiveType.toUpperCase()})` : ''}
                </span>
              </div>
              <span
                className={`text-[11.5px] px-2 py-0.5 font-bold border rounded-[3px] ${
                  isDataSaverActive
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-elevated text-ink-secondary border-line-strong'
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
                  onClose();
                  onSwitchToMobileMode();
                }}
                className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
              >
                <Smartphone className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                <span>{isTeamMemberOnly ? '모바일 팀 멤버 현장 뷰' : '모바일 현장 운영 뷰'}</span>
              </button>
            )}
            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (isIOS) onShowIOSGuide();
                  else onInstallPWA();
                }}
                className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
              >
                <Download className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                <span>홈 화면에 앱 설치 (PWA)</span>
              </button>
            )}
            {isSuperAdmin && onOpenPermissionsManage && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPermissionsManage();
                }}
                className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
              >
                <ShieldCheck className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                <span>팀원별 권한 빠른 설정</span>
              </button>
            )}
            {isSuperAdmin && onOpenSuperAdminRegister && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSuperAdminRegister();
                }}
                className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
              >
                <UserPlus className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                <span>관리자 등록/설정</span>
              </button>
            )}
            {onOpenIntro && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenIntro('overview');
                }}
                className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer font-medium"
              >
                <Compass className="w-4 h-4 text-accent" />
                <span>제품 소개 · 정책 포털</span>
              </button>
            )}
            {isSuperAdmin && !isDemoMode && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onResetData();
                }}
                disabled={isResetting}
                className="w-full px-3 py-2 rounded-[4px] text-[14px] text-ink hover:bg-surface-hover flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
              >
                <RotateCcw className={`w-4 h-4 text-ink-muted dark:text-ink-secondary ${isResetting ? 'animate-spin' : ''}`} />
                <span>초기 샘플 데이터 복원</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-line bg-elevated dark:border-line-strong dark:bg-sub space-y-3">
          <div className="flex items-center justify-between text-[12.5px] text-ink-secondary px-1">
            <span className="flex items-center gap-1.5 font-medium">
              <span className={`w-2 h-2 rounded-full ${!isOnline ? 'bg-status-amber' : 'bg-status-emerald'}`} />
              {!isOnline ? '오프라인 모드' : '서버 실시간 연동'}
            </span>
            {onManualSync && (
              <button
                type="button"
                onClick={onManualSync}
                disabled={isSyncing}
                className="text-accent font-bold hover:underline cursor-pointer disabled:opacity-50"
              >
                {isSyncing ? '동기화 중...' : '지금 동기화'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-line">
            {(isDemoMode ? onEnterLoginFromDemo || onOpenLogin : isSuperAdmin && onOpenLogin) && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (isDemoMode && onEnterLoginFromDemo) {
                    onEnterLoginFromDemo();
                  } else if (onOpenLogin) {
                    onOpenLogin();
                  }
                }}
                className="flex-1 py-2 bg-surface hover:bg-surface-hover-strong border border-line-strong text-ink dark:bg-elevated rounded-[4px] text-[14px] font-bold text-center transition cursor-pointer"
              >
                {isDemoMode ? '실제 로그인' : '계정 전환'}
              </button>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="flex-1 py-2 text-[14px] font-bold text-status-coral hover:bg-status-coral-soft border border-status-coral-border rounded-[4px] text-center transition cursor-pointer"
              >
                {isDemoMode ? '데모 종료' : '로그오프'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
