import { useState } from 'react';
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  UserPlus,
  Eye,
  RefreshCw,
  Lock,
  User,
  ShieldCheck,
} from 'lucide-react';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { IntroPageId } from '../SejongFooter';
import { SejongLayout } from '../SejongLayout';
import { UserAccount } from '../../types';

interface LoginViewProps {
  onLogin: (identifier: string, password?: string) => Promise<UserAccount | void>;
  onOpenSuperAdminRegister: () => void;
  onEnterDemo: () => void;
  onBackToPortal: () => void;
  isOnline: boolean;
  onOpenIntro?: (page?: IntroPageId) => void;
}

export function LoginView({
  onLogin,
  onOpenSuperAdminRegister,
  onEnterDemo,
  onBackToPortal,
  isOnline,
  onOpenIntro,
}: LoginViewProps) {
  const { mask, terms } = useSecurityCamouflage();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('성명 또는 이메일을 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onLogin(identifier.trim(), password.trim() || undefined);
    } catch (err: any) {
      setError(err.message || '로그인에 실패했습니다. 입력 정보를 확인해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const loginHeader = (
    <header className="w-full px-4 sm:px-8 md:px-10 pt-4 sm:pt-8">
      <div className="flex items-center justify-between w-full max-w-4xl mx-auto pb-4 border-b-2 border-[#111111]">
        <button
          type="button"
          onClick={onBackToPortal}
          className="flex items-center gap-3 text-left cursor-pointer group"
          title="제품 소개 포털로 돌아가기"
        >
          <div className="w-8 h-8 bg-[#111111] text-[#FFFFFF] group-hover:bg-[#FFE600] group-hover:text-[#111111] border border-[#111111] flex items-center justify-center font-extrabold text-sm tracking-tight transition">
            V
          </div>
          <div>
            <span className="text-[15px] font-extrabold tracking-tight text-[#111111] block leading-tight">
              {terms.brandName}
            </span>
            <span className="text-[13px] text-[#555555] tracking-wider uppercase font-mono block">
              {terms.brandSub}
            </span>
          </div>
        </button>

        {/* Top Right Controls (Icon-Only Buttons per RULE[AGENTS_md]) */}
        <div className="flex items-center gap-2">
          {!isOnline && (
            <span className="text-[13px] text-[#111111] font-bold px-3 py-1 bg-[#F8F9FA] border border-[#111111]">
              오프라인 모드
            </span>
          )}

          <button
            type="button"
            onClick={onBackToPortal}
            className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#5BC2E7] border border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
            title={mask('제품 소개 및 정책 포털로 돌아가기')}
            aria-label={mask('제품 소개 및 정책 포털로 돌아가기')}
          >
            <Compass className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onEnterDemo}
            className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
            title="데모 체험 모드로 미리보기"
            aria-label="데모 체험 모드로 미리보기"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSuperAdminRegister}
            className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
            title="최고 관리자 신규 개설 및 설정"
            aria-label="최고 관리자 신규 개설 및 설정"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );

  return (
    <SejongLayout
      contentWidth="narrow"
      header={loginHeader}
      onNavigateFooterPage={(page) => (onOpenIntro ? onOpenIntro(page) : onBackToPortal())}
    >
      <div className="text-center mb-8 space-y-2.5 py-2">
        <p className="text-[12.5px] text-[#555555] font-mono tracking-wider uppercase">
          WORKSPACE AUTHENTICATION
        </p>
        <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#111111] leading-tight">
          {mask('사역 워크스페이스 로그인')}
        </h1>
        <p className="text-[14.5px] text-[#555555] leading-relaxed max-w-sm mx-auto break-keep">
          {mask('최고 관리자, 프로젝트 관리자, 참여 멤버 계정으로 로그인하면 역할에 맞는 화면으로 바로 연결됩니다.')}
        </p>
      </div>

      {/* Secure Direct Credential Login Card (No public team directory leakage) */}
      <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6 sm:p-7 space-y-6">
        {error && (
          <div className="p-3 bg-[#FEF2F2] border border-[#E53E3E] text-[#E53E3E] text-[13.5px] font-semibold leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-identifier" className="text-[13px] font-bold text-[#111111] block">
              성명 또는 이메일
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="예: 이진우 또는 admin@visionchurch.kr"
                className="w-full pl-10 pr-3 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px] transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[13px] text-[#111111]">
              <label htmlFor="login-password" className="font-bold">
                비밀번호 또는 4자리 PIN
              </label>
              <span className="text-[12.5px] text-[#555555]">초기 미설정 팀원 PIN 문의</span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호 또는 PIN 번호"
                className="w-full pl-10 pr-3 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px] transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] font-extrabold text-[15px] transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#111111]" />
                <span>인증 확인 중...</span>
              </>
            ) : (
              <>
                <span>로그인하고 시작하기</span>
                <ArrowRight className="w-4 h-4 text-[#111111]" />
              </>
            )}
          </button>
        </form>

        {/* Secondary Onboarding & Sandbox Options */}
        <div className="pt-5 border-t border-[#E2E8F0] space-y-3">
          <button
            type="button"
            onClick={onOpenSuperAdminRegister}
            className="w-full px-4 py-2.5 bg-[#F8F9FA] hover:bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#111111] text-[#111111] text-[13.5px] font-bold transition cursor-pointer flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#111111]" />
              <span>신규 교회·단체 최고 관리자 개설</span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#555555]" />
          </button>

          <button
            type="button"
            onClick={onEnterDemo}
            className="w-full px-4 py-2.5 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#111111] text-[#111111] text-[13.5px] font-bold transition cursor-pointer flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#111111]" />
              <span>계정 없이 제한된 데모 체험하기</span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#111111]" />
          </button>

          <button
            type="button"
            onClick={onBackToPortal}
            className="w-full pt-2 text-center text-[13px] font-semibold text-[#555555] hover:text-[#111111] transition cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>제품 소개 · 기능 안내 포털로 돌아가기</span>
          </button>
        </div>
      </div>
    </SejongLayout>
  );
}
