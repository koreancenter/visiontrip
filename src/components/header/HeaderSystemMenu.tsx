import { useState } from 'react';
import {
  ChevronDown,
  Compass,
  Download,
  KeyRound,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  Shield,
  ShieldCheck,
  Smartphone,
  User,
  UserPlus,
  Zap,
} from 'lucide-react';
import { MainTabType, UserAccount, VisionTripProject } from '../../types';
import { ThemeSelector } from '../ThemeSelector';
import { IntroPageId } from '../ViTAFooter';
import { EffectiveProjectAccess, SHORT_ROLE_LABELS } from '../../utils/permissions';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { useFieldPower } from '../../context/FieldPowerContext';

interface HeaderSystemMenuProps {
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  currentUser?: UserAccount | null;
  activeProject?: VisionTripProject | null;
  effectiveAccess?: EffectiveProjectAccess;
  effectiveRoleLabel: string;
  isSuperAdmin: boolean;
  isTeamMemberOnly: boolean;
  canManageProjects: boolean;
  canJoinViaCode: boolean;
  isDemoMode: boolean;
  isResetting: boolean;
  isInstalled: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  onClose: () => void;
  onOpenLogin?: () => void;
  onEnterLoginFromDemo?: () => void;
  onLogout?: () => void;
  onTriggerCreateProject?: () => void;
  onOpenJoinProject?: () => void;
  onSwitchToMobileMode?: () => void;
  onOpenSuperAdminConsole?: () => void;
  onOpenPermissionsManage?: () => void;
  onOpenSuperAdminRegister?: () => void;
  onOpenIntro?: (page?: IntroPageId) => void;
  onResetData: () => void;
  onShowIOSGuide: () => void;
  onInstallPWA: () => void;
}

export function HeaderSystemMenu({
  currentTab,
  onTabChange,
  currentUser,
  activeProject,
  effectiveAccess,
  effectiveRoleLabel,
  isSuperAdmin,
  isTeamMemberOnly,
  canManageProjects,
  canJoinViaCode,
  isDemoMode,
  isResetting,
  isInstalled,
  isInstallable,
  isIOS,
  onClose,
  onOpenLogin,
  onEnterLoginFromDemo,
  onLogout,
  onTriggerCreateProject,
  onOpenJoinProject,
  onSwitchToMobileMode,
  onOpenSuperAdminConsole,
  onOpenPermissionsManage,
  onOpenSuperAdminRegister,
  onOpenIntro,
  onResetData,
  onShowIOSGuide,
  onInstallPWA,
}: HeaderSystemMenuProps) {
  const { isCamouflage, toggleCamouflage } = useSecurityCamouflage();
  const {
    effectiveType,
    isSlowNetwork,
    dataSaverPreference,
    isDataSaverActive,
    cycleDataSaverPreference,
  } = useFieldPower();
  const [showMoreSystemTools, setShowMoreSystemTools] = useState(false);

  return (
    <div className="absolute top-full right-0 mt-1.5 w-76 bg-surface border border-line rounded-[6px] shadow-xl dark:shadow-2xl py-2 z-50">
      {currentUser ? (
        <div className="px-4 py-3 border-b border-line mb-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-accent text-accent-ink font-bold text-[13px] flex items-center justify-center shrink-0">
                {currentUser.name.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-[15px] text-ink truncate">{currentUser.name}</p>
                <p className="text-[12.5px] text-ink-secondary truncate">
                  {isDemoMode ? '데모 체험 · ' : ''}
                  {SHORT_ROLE_LABELS[currentUser.role]}
                  {activeProject && !isSuperAdmin
                    ? ` · ${effectiveRoleLabel}${
                        effectiveAccess?.duty ? ` (${effectiveAccess.duty})` : ''
                      }`
                    : ''}
                </p>
              </div>
            </div>
            {isSuperAdmin && (
              <span className="px-2 py-0.5 text-[11px] font-bold bg-highlight-soft text-highlight border border-highlight-border rounded-[3px]">
                ADMIN
              </span>
            )}
          </div>
        </div>
      ) : (
        onOpenLogin && (
          <div className="px-4 py-3 border-b border-line mb-1">
            <button
              type="button"
              onClick={() => {
                onOpenLogin();
                onClose();
              }}
              className="w-full py-2 text-center text-[14.5px] font-bold bg-accent hover:bg-accent-hover text-accent-ink rounded-[4px] transition cursor-pointer"
            >
              팀원 로그인
            </button>
          </div>
        )
      )}

      {canManageProjects && !isDemoMode && onTriggerCreateProject && (
        <div className="px-2 py-1.5 border-b border-line">
          <button
            type="button"
            id="menu-create-project-btn"
            onClick={() => {
              onClose();
              onTriggerCreateProject();
            }}
            className="w-full px-3 py-2 rounded-[4px] text-left text-[14.5px] font-bold text-accent hover:bg-surface-hover-strong flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Plus className="w-4 h-4 text-accent" />
              <span>새 프로젝트 만들기</span>
            </div>
          </button>
        </div>
      )}

      <div className="px-2 py-2">
        {currentUser && !isSuperAdmin && (
          <button
            type="button"
            id="menu-mypage-btn"
            onClick={() => {
              onTabChange('mypage');
              onClose();
            }}
            className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
          >
            <User className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
            <span>내 트립 (마이페이지)</span>
          </button>
        )}
        {canJoinViaCode && onOpenJoinProject && (
          <button
            type="button"
            id="menu-join-project-btn"
            onClick={() => {
              onClose();
              onOpenJoinProject();
            }}
            className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-accent hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-bold"
          >
            <KeyRound className="w-4 h-4 text-accent" />
            <span>+ 참여 코드로 프로젝트 합류</span>
          </button>
        )}
        {onSwitchToMobileMode && (
          <button
            type="button"
            id="menu-switch-mobile-btn"
            onClick={() => {
              onSwitchToMobileMode();
              onClose();
            }}
            className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
          >
            <Smartphone className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
            <span>{isTeamMemberOnly ? '모바일 팀 멤버 현장 뷰' : '모바일 현장 운영 뷰'}</span>
          </button>
        )}
        <button
          type="button"
          id="menu-camouflage-toggle-btn"
          onClick={() => {
            toggleCamouflage();
            onClose();
          }}
          className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center justify-between transition cursor-pointer font-medium"
        >
          <div className="flex items-center gap-2.5">
            <Shield className={`w-4 h-4 ${isCamouflage ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
            <span>보안 모드 (용어 마스킹)</span>
          </div>
          <span
            className={`text-[11px] px-2 py-0.5 font-bold border rounded-[3px] ${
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
          id="menu-datasaver-cycle-btn"
          onClick={cycleDataSaverPreference}
          className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center justify-between transition cursor-pointer font-medium"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Zap className={`w-4 h-4 shrink-0 ${isDataSaverActive ? 'text-highlight' : 'text-ink-muted dark:text-ink-secondary'}`} />
            <span className="truncate">
              데이터 절약
              {isSlowNetwork && effectiveType !== 'unknown'
                ? ` (${effectiveType.toUpperCase()})`
                : ''}
            </span>
          </div>
          <span
            className={`text-[11px] px-2 py-0.5 font-bold border rounded-[3px] shrink-0 ${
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
        {isSuperAdmin && currentTab !== 'permissions' && (
          <button
            type="button"
            id="menu-super-admin-console-btn"
            onClick={() => {
              if (onOpenSuperAdminConsole) onOpenSuperAdminConsole();
              else onTabChange('permissions');
              onClose();
            }}
            className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-accent hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-bold"
          >
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span>통합 콘솔로 이동</span>
          </button>
        )}
        {isSuperAdmin && onOpenPermissionsManage && (
          <button
            type="button"
            id="menu-permissions-manage-btn"
            onClick={() => {
              onOpenPermissionsManage();
              onClose();
            }}
            className="w-full px-3 py-2 rounded-[4px] text-left text-[14px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
          >
            <ShieldCheck className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
            <span>팀원별 권한 빠른 설정</span>
          </button>
        )}
      </div>

      <div className="px-2 py-2 border-t border-line">
        <div className="px-3 py-1 text-[11.5px] font-bold text-ink-muted tracking-wider">
          워크스페이스 테마 · 사계절
        </div>
        <div className="px-1.5 py-1.5">
          <ThemeSelector variant="grid" onSelect={onClose} />
        </div>
      </div>

      {(onOpenIntro || (!isInstalled && (isInstallable || isIOS)) || isSuperAdmin) && (
        <div className="px-2 py-1.5 border-t border-line">
          <button
            type="button"
            onClick={() => setShowMoreSystemTools((prev) => !prev)}
            aria-expanded={showMoreSystemTools}
            className="w-full px-3 py-1.5 rounded-[4px] text-left text-[12.5px] font-bold text-ink-muted hover:text-ink hover:bg-surface-hover flex items-center justify-between transition cursor-pointer"
          >
            <span>환경 · 시스템 더보기</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showMoreSystemTools ? 'rotate-180' : ''
              }`}
            />
          </button>
          {showMoreSystemTools && (
            <div className="mt-1 space-y-0.5">
              {onOpenIntro && (
                <button
                  type="button"
                  id="menu-open-intro-btn"
                  onClick={() => {
                    onOpenIntro('overview');
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                >
                  <Compass className="w-4 h-4 text-accent" />
                  <span>제품 소개 · 정책 포털</span>
                </button>
              )}
              {!isInstalled && (isInstallable || isIOS) && (
                <button
                  type="button"
                  id="menu-pwa-install-btn"
                  onClick={() => {
                    onClose();
                    if (isIOS) onShowIOSGuide();
                    else onInstallPWA();
                  }}
                  className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                >
                  <Download className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                  <span>홈 화면에 앱 설치 (PWA)</span>
                </button>
              )}
              {isSuperAdmin && onOpenSuperAdminRegister && (
                <button
                  type="button"
                  id="menu-super-admin-reg-btn"
                  onClick={() => {
                    onOpenSuperAdminRegister();
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
                >
                  <UserPlus className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
                  <span>관리자 등록/설정</span>
                </button>
              )}
              {isSuperAdmin && !isDemoMode && (
                <button
                  type="button"
                  id="menu-reset-data-btn"
                  onClick={() => {
                    onClose();
                    onResetData();
                  }}
                  disabled={isResetting}
                  className="w-full px-3 py-2 rounded-[4px] text-left text-[13.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer disabled:opacity-30 font-medium"
                >
                  <RotateCcw className={`w-4 h-4 text-ink-muted dark:text-ink-secondary ${isResetting ? 'animate-spin' : ''}`} />
                  <span>초기 샘플 데이터 복원</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {(onOpenLogin || onEnterLoginFromDemo || onLogout) && (
        <div className="px-2 py-2 border-t border-line">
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
                onClose();
              }}
              className="w-full px-3 py-2 rounded-[4px] text-left text-[14.5px] text-ink hover:bg-surface-hover-strong flex items-center gap-2.5 transition cursor-pointer font-medium"
            >
              <LogIn className="w-4 h-4 text-ink-muted dark:text-ink-secondary" />
              <span>{isDemoMode ? '실제 계정 로그인' : '계정 전환'}</span>
            </button>
          )}
          {onLogout && (
            <button
              type="button"
              id="menu-logout-btn"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full px-3 py-2 rounded-[4px] text-left text-[14.5px] text-status-coral hover:bg-status-coral-soft flex items-center gap-2.5 transition cursor-pointer font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span>{isDemoMode ? '데모 종료 (로그오프)' : '로그오프'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
