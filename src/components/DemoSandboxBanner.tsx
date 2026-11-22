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
      className="w-full bg-[#111111] text-[#FFFFFF] border-b border-[#111111] no-print z-50"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center justify-between gap-2 text-[12.5px] sm:text-[13px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center font-extrabold text-[#FFE600] whitespace-nowrap shrink-0">
            <span className="sm:hidden">데모</span>
            <span className="hidden sm:inline">데모 체험 모드</span>
          </span>
          <span className="hidden md:inline text-zinc-400" aria-hidden="true">·</span>
          <span className="hidden md:inline text-zinc-300 truncate">
            {mask('샘플 데이터로 역할별 화면을 미리 체험 중입니다 (서버 저장 제한)')}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="데모 체험 역할 선택"
            className="inline-flex items-center border border-zinc-700 bg-zinc-900"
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
                      ? 'bg-[#FFE600] text-[#111111]'
                      : 'text-zinc-200 hover:bg-zinc-800 hover:text-[#FFFFFF]'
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
            className="h-8 px-2.5 sm:px-3 bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] border border-[#FFFFFF] text-[12px] sm:text-[12.5px] font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">실제 로그인</span>
          </button>

          <button
            type="button"
            onClick={onBackToPortal}
            className="w-8 h-8 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-[#FFE600] border border-zinc-700 transition cursor-pointer flex items-center justify-center shrink-0"
            title="제품 소개 · 정책 포털로 돌아가기"
            aria-label="제품 소개 · 정책 포털로 돌아가기"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
