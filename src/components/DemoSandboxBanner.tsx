import { Compass, LogIn, ShieldCheck, LayoutDashboard, User } from 'lucide-react';
import { DemoPersonaRole } from '../types';
import { DEMO_PERSONAS } from '../utils/permissions';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

interface DemoSandboxBannerProps {
  demoRole: DemoPersonaRole;
  onSwitchRole: (role: DemoPersonaRole) => void;
  onOpenLogin: () => void;
  onBackToPortal: () => void;
}

const ROLE_ORDER: DemoPersonaRole[] = ['SUPER_ADMIN', 'PROJECT_ADMIN', 'TEAM_MEMBER'];

export function DemoSandboxBanner({
  demoRole,
  onSwitchRole,
  onOpenLogin,
  onBackToPortal,
}: DemoSandboxBannerProps) {
  const { mask } = useSecurityCamouflage();

  return (
    <div
      role="region"
      aria-label="데모 체험 역할 전환 바"
      className="w-full bg-[#1B4332] text-white dark:bg-[#0F0F0E] dark:text-[#F7F4ED] border-b border-[#143326] dark:border-[#F7F4ED]/16 no-print z-50"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center justify-between gap-2 text-[12.5px] sm:text-[13px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center font-bold text-[#FDE68A] dark:text-[#E2C38B] whitespace-nowrap shrink-0">
            <span className="sm:hidden">데모</span>
            <span className="hidden sm:inline">데모 체험 모드</span>
          </span>
          <span className="hidden md:inline text-white/40 dark:text-[#948E82]" aria-hidden="true">·</span>
          <span className="hidden md:inline text-white/85 dark:text-[#C7C1B5] truncate">
            {mask('샘플 데이터로 역할별 화면을 미리 체험 중입니다 (서버 저장 제한)')}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="데모 체험 역할 선택"
            className="inline-flex items-center rounded-[4px] border border-white/20 dark:border-[#F7F4ED]/16 bg-[#143326] dark:bg-[#261C1A] overflow-hidden"
          >
            {ROLE_ORDER.map((role) => {
              const spec = DEMO_PERSONAS[role];
              const isActive = demoRole === role;
              const Icon =
                role === 'SUPER_ADMIN'
                  ? ShieldCheck
                  : role === 'PROJECT_ADMIN'
                  ? LayoutDashboard
                  : User;

              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => onSwitchRole(role)}
                  aria-pressed={isActive}
                  title={`${spec.shortLabel} 역할로 전환`}
                  className={`px-2 sm:px-2.5 py-1 min-h-[32px] text-[12px] sm:text-[12.5px] font-bold transition cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110]'
                      : 'text-white/80 hover:bg-white/10 hover:text-white dark:text-[#C7C1B5] dark:hover:bg-[#302422] dark:hover:text-[#F7F4ED]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xs:inline sm:inline">{spec.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenLogin}
            title="실제 계정 로그인"
            aria-label="실제 계정 로그인"
            className="h-8 px-2.5 sm:px-3 rounded-[4px] bg-white hover:bg-[#F8FAFC] text-[#1B4332] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[12px] sm:text-[12.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">실제 로그인</span>
          </button>

          <button
            type="button"
            onClick={onBackToPortal}
            className="w-8 h-8 rounded-[4px] bg-[#143326] hover:bg-white/15 text-white/85 hover:text-[#FDE68A] border border-white/20 dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#C7C1B5] dark:hover:text-[#E2C38B] dark:border-[#F7F4ED]/16 transition cursor-pointer flex items-center justify-center shrink-0"
            title="메인 화면으로 돌아가기"
            aria-label="메인 화면으로 돌아가기"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
