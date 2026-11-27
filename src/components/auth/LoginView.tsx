import { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  RefreshCw,
  Lock,
  User,
  UserPlus,
  LogIn,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  LayoutDashboard,
  Sun,
  Moon,
} from 'lucide-react';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { useTheme } from '../../context/ThemeContext';
import { IntroPageId } from '../ViTAFooter';
import { ViTALayout, ViTABrandMark } from '../ViTALayout';
import { UserAccount } from '../../types';
import { api } from '../../services/api';

interface LoginViewProps {
  onLogin: (identifier: string, password?: string) => Promise<UserAccount | void>;
  onRegisterLocalAccount: (data: {
    name: string;
    email: string;
    password: string;
    organization?: string;
    phone?: string;
    role?: 'TEAM_MEMBER' | 'PROJECT_ADMIN';
  }) => Promise<UserAccount | void>;
  onOpenSuperAdminRegister: () => void;
  onEnterDemo: () => void;
  onBackToPortal: () => void;
  onLogout?: () => Promise<void> | void;
  onReturnToWorkspace?: () => void;
  currentUser?: UserAccount | null;
  isDemoSession?: boolean;
  justLoggedOut?: boolean;
  isOnline: boolean;
  onOpenIntro?: (page?: IntroPageId) => void;
  initialMode?: AuthTabMode;
}

type AuthTabMode = 'login' | 'register';

export function LoginView({
  onLogin,
  onRegisterLocalAccount,
  onOpenSuperAdminRegister,
  onEnterDemo,
  onBackToPortal,
  onLogout,
  onReturnToWorkspace,
  currentUser = null,
  isDemoSession = false,
  justLoggedOut = false,
  isOnline,
  onOpenIntro,
  initialMode = 'login',
}: LoginViewProps) {
  const { mask, terms } = useSecurityCamouflage();
  const { isDark, toggleTheme } = useTheme();

  const [authMode, setAuthMode] = useState<AuthTabMode>(initialMode);

  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Local account registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<'TEAM_MEMBER' | 'PROJECT_ADMIN'>('TEAM_MEMBER');

  const [localAccounts, setLocalAccounts] = useState<UserAccount[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(
    justLoggedOut ? '안전하게 로그오프되었습니다.' : ''
  );

  useEffect(() => {
    setNotice(justLoggedOut ? '안전하게 로그오프되었습니다.' : '');
  }, [justLoggedOut]);

  useEffect(() => {
    let mounted = true;
    api
      .getLocalAccounts()
      .then((list) => {
        if (mounted) {
          setLocalAccounts(list);
        }
      })
      .catch(() => null);
    return () => {
      mounted = false;
    };
  }, [currentUser]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('성명 또는 이메일을 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      setNotice('');
      await onLogin(identifier.trim(), password.trim() || undefined);
    } catch (err: any) {
      setError(err.message || '로그인에 실패했습니다. 입력 정보를 확인해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) {
      setError('성명과 이메일을 입력해 주세요.');
      return;
    }
    if (regPassword.trim().length < 4) {
      setError('비밀번호 또는 4자리 PIN은 최소 4자 이상 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      setNotice('');
      await onRegisterLocalAccount({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword.trim(),
        organization: regOrg.trim() || undefined,
        phone: regPhone.trim() || undefined,
        role: regRole,
      });
      const updated = await api.getLocalAccounts();
      setLocalAccounts(updated);
    } catch (err: any) {
      setError(err.message || '로컬 계정 생성에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogoffClick = async () => {
    if (!onLogout) return;
    try {
      setIsSubmitting(true);
      setError('');
      await onLogout();
      setNotice('안전하게 로그오프되었습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveSavedLocalAccount = async (userId: string) => {
    await api.removeLocalAccount(userId);
    const updated = await api.getLocalAccounts();
    setLocalAccounts(updated);
  };

  const loginHeader = (
    <header className="w-full px-4 sm:px-8 md:px-10 pt-4 sm:pt-8">
      <div className="flex items-center justify-between w-full max-w-4xl mx-auto pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16">
        <button
          type="button"
          onClick={onBackToPortal}
          className="flex items-center text-left cursor-pointer group min-w-0"
          title="1단계 웰컴 스크린(앱 소개)으로 돌아가기"
        >
          <ViTABrandMark brandName={terms.brandName} brandSub={terms.brandSub} />
        </button>

        {/* Top Right Status & Theme Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {!isOnline && (
            <span className="text-[12.5px] text-[#B45309] dark:text-[#E2C38B] font-semibold px-3 py-1 rounded-[4px] bg-[#FFFBEB] dark:bg-[#302422] border border-[#FDE68A] dark:border-[#F7F4ED]/20">
              오프라인 모드
            </span>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] hover:text-[#1B4332] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 dark:text-[#E2C38B] transition cursor-pointer flex items-center justify-center shrink-0"
            title={isDark ? '주간 라이트 모드로 전환' : '야간 / 저조도 현장 모드로 전환'}
            aria-label={isDark ? '주간 라이트 모드로 전환' : '야간 저조도 현장 모드로 전환'}
            aria-pressed={isDark}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );

  return (
    <ViTALayout
      contentWidth="narrow"
      header={loginHeader}
      footerVariant="compact"
      onNavigateFooterPage={(page) => (onOpenIntro ? onOpenIntro(page) : onBackToPortal())}
    >
      <div className="text-center mb-6 space-y-2 py-2">
        <p className="text-[12.5px] text-[#1B4332] dark:text-[#E2C38B] font-serif italic tracking-[0.14em] uppercase">
          ACCOUNT ACCESS · LOGIN &amp; LOGOFF
        </p>
        <h1 className="text-[26px] sm:text-[32px] font-serif lining-nums font-semibold tracking-tight text-[#0F172A] dark:text-[#F7F4ED] leading-tight">
          {mask('계정 로그인 · 워크스페이스 시작')}
        </h1>
        <p className="text-[14.5px] text-[#334155] dark:text-[#C7C1B5] leading-relaxed max-w-md mx-auto break-keep">
          {mask('기존 팀원 계정으로 로그인하거나, 이 기기에서 바로 사용할 로컬 계정을 생성해 시작할 수 있습니다.')}
        </p>
      </div>

      <div className="space-y-4">
        {/* Active Session + Logoff Card */}
        {(currentUser || isDemoSession) && (
          <div className="bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 rounded-[6px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs dark:shadow-none">
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11.5px] font-mono font-semibold text-[#1B4332] dark:text-[#E2C38B] uppercase">
                {isDemoSession ? 'ACTIVE PREVIEW SESSION' : 'ACTIVE SESSION'}
              </p>
              <p className="text-[15.5px] font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                {isDemoSession
                  ? '미리보기 체험 세션 실행 중'
                  : `${currentUser?.name} (${currentUser?.email})`}
              </p>
              {currentUser?.organization && (
                <p className="text-[13px] text-[#334155] dark:text-[#C7C1B5] truncate">
                  {mask(currentUser.organization)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onReturnToWorkspace && (
                <button
                  type="button"
                  onClick={onReturnToWorkspace}
                  className="h-10 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[13px] font-bold shadow-sm transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>워크스페이스 열기</span>
                </button>
              )}

              {onLogout && (
                <button
                  type="button"
                  onClick={handleLogoffClick}
                  disabled={isSubmitting}
                  className="h-10 px-3.5 rounded-[4px] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] dark:bg-[#302422] dark:hover:bg-[#2D1919] dark:border-[#F7F4ED]/25 dark:hover:border-[#FCA5A5]/50 dark:text-[#FCA5A5] text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>로그오프</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Logoff / Status Notice */}
        {notice && (
          <div className="p-3.5 rounded-[4px] bg-[#F0FDF4] dark:bg-[#261C1A] border border-[#BBF7D0] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] text-[13.5px] font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#E2C38B] shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Main Segmented Auth Card */}
        <div className="bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 rounded-[6px] overflow-hidden shadow-xs dark:shadow-none">
          {/* Mode Switch Tabs */}
          <div role="tablist" aria-label="인증 방식 선택" className="grid grid-cols-2 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 bg-[#F8FAFC] dark:bg-[#211715]">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              onClick={() => {
                setAuthMode('login');
                setError('');
              }}
              className={`py-3 px-4 text-[14px] transition cursor-pointer inline-flex items-center justify-center gap-2 ${
                authMode === 'login'
                  ? 'bg-[#1B4332] text-white dark:bg-[#F7F4ED] dark:text-[#1A1110] font-bold'
                  : 'text-[#334155] font-semibold hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422]'
              }`}
            >
              <LogIn className={`w-4 h-4 ${authMode === 'login' ? 'text-white dark:text-[#1A1110]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`} />
              <span>로그인</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              onClick={() => {
                setAuthMode('register');
                setError('');
              }}
              className={`py-3 px-4 text-[14px] transition cursor-pointer inline-flex items-center justify-center gap-2 border-l border-[#E2E8F0] dark:border-[#F7F4ED]/16 ${
                authMode === 'register'
                  ? 'bg-[#1B4332] text-white dark:bg-[#F7F4ED] dark:text-[#1A1110] font-bold'
                  : 'text-[#334155] font-semibold hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422]'
              }`}
            >
              <UserPlus className={`w-4 h-4 ${authMode === 'register' ? 'text-white dark:text-[#1A1110]' : 'text-[#64748B] dark:text-[#C7C1B5]'}`} />
              <span>로컬 계정 만들기</span>
            </button>
          </div>

          <div className="p-6 sm:p-7 space-y-6">
            {error && (
              <div className="p-3 rounded-[4px] bg-[#FEF2F2] dark:bg-[#2D1919] border border-[#FECACA] dark:border-[#FCA5A5]/40 text-[#B91C1C] dark:text-[#FCA5A5] text-[13.5px] font-semibold leading-relaxed">
                {error}
              </div>
            )}

            {/* TAB 1: LOGIN FORM */}
            {authMode === 'login' && (
              <div className="space-y-5">
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="login-identifier" className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] block">
                      성명 또는 이메일
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-identifier"
                        type="text"
                        required
                        autoComplete="username"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="예: 이진우 또는 admin@visionchurch.kr"
                        className="w-full pl-10 pr-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-[15px] transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px] text-[#0F172A] dark:text-[#F7F4ED]">
                      <label htmlFor="login-password" className="font-semibold">
                        비밀번호 또는 4자리 PIN
                      </label>
                      <span className="text-[12.5px] text-[#64748B] dark:text-[#C7C1B5]">초기 미설정 팀원 PIN 문의</span>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="비밀번호 또는 PIN 번호"
                        className="w-full pl-10 pr-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-[15px] transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] font-bold shadow-sm text-[15px] transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>인증 확인 중...</span>
                      </>
                    ) : (
                      <>
                        <span>로그인하고 시작하기</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Device-Saved Local Accounts */}
                {localAccounts.length > 0 && (
                  <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/16 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-mono font-semibold text-[#1B4332] dark:text-[#E2C38B] uppercase">
                        이 기기에 생성된 로컬 계정 ({localAccounts.length})
                      </span>
                    </div>
                    <div className="space-y-2">
                      {localAccounts.map((acc) => (
                        <div
                          key={acc.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 hover:border-[#1B4332] dark:hover:border-[#E2C38B]/60 transition"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setIdentifier(acc.email);
                              setPassword('');
                              setError('');
                            }}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                            title={`${acc.name} 계정 정보 입력`}
                          >
                            <p className="text-[13.5px] font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                              {acc.name}{' '}
                              <span className="text-[12px] font-semibold text-[#334155] dark:text-[#C7C1B5]">
                                · {acc.role === 'PROJECT_ADMIN' ? '프로젝트 관리자' : '참여 멤버'}
                              </span>
                            </p>
                            <p className="text-[12px] font-mono text-[#64748B] dark:text-[#C7C1B5] truncate">
                              {acc.email}
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveSavedLocalAccount(acc.id)}
                            className="w-8 h-8 rounded-[4px] border border-[#CBD5E1] hover:border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[#64748B] hover:text-[#B91C1C] dark:border-[#F7F4ED]/18 dark:hover:border-[#FCA5A5]/50 dark:bg-[#261C1A] dark:hover:bg-[#2D1919] dark:text-[#C7C1B5] dark:hover:text-[#FCA5A5] flex items-center justify-center shrink-0 cursor-pointer transition"
                            title="이 기기 목록에서 제거"
                            aria-label={`${acc.name} 로컬 계정 목록에서 제거`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CREATE LOCAL ACCOUNT FORM */}
            {authMode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[4px] px-3.5 py-2.5 text-[13px] text-[#334155] dark:text-[#C7C1B5] leading-relaxed break-keep">
                  {mask('로컬 계정은 현재 기기에 즉시 생성·보관되며, 네트워크가 연결되면 팀 워크스페이스와 안전하게 동기화됩니다.')}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-name" className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] block">
                      성명 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="예: 김하늘"
                      className="w-full px-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-[14.5px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-email" className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] block">
                      이메일 (로그인 ID) <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="member@visionchurch.kr"
                      className="w-full px-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-[14.5px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-password" className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] block">
                      비밀번호 또는 4자리 PIN <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      required
                      minLength={4}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="4자 이상 입력"
                      className="w-full px-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-[14.5px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-role" className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] block">
                      로컬 계정 역할
                    </label>
                    <select
                      id="reg-role"
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as 'TEAM_MEMBER' | 'PROJECT_ADMIN')}
                      className="w-full px-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] text-[14.5px] font-semibold"
                    >
                      <option value="TEAM_MEMBER" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">참여 멤버 (내 트립 · 현장 컨시어지)</option>
                      <option value="PROJECT_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">프로젝트 관리자 (일정 · 물류 운영)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-org" className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] block">
                      {mask('소속 교회 / 단체')}
                    </label>
                    <input
                      id="reg-org"
                      type="text"
                      value={regOrg}
                      onChange={(e) => setRegOrg(e.target.value)}
                      placeholder={mask('예: 비전교회 청년선교부')}
                      className="w-full px-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-[14.5px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-phone" className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] block">
                      비상 연락처 (선택)
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="010-0000-0000"
                      className="w-full px-3 py-2.5 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] text-[14.5px] font-mono tabular-nums"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] font-bold shadow-sm text-[15px] transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>로컬 계정 생성 중...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>로컬 계정 만들고 시작하기</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Secondary Onboarding & Step Navigation Links */}
            <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/16 space-y-2.5">
              <button
                type="button"
                onClick={onOpenSuperAdminRegister}
                className="w-full px-4 py-2.5 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/22 dark:hover:border-[#F7F4ED]/45 dark:text-[#F7F4ED] text-[13.5px] font-semibold transition cursor-pointer flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                  <span>신규 교회·단체 최고 관리자 개설</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-[#C7C1B5]" />
              </button>

              <button
                type="button"
                onClick={onEnterDemo}
                className="w-full px-4 py-2.5 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/25 dark:hover:border-[#F7F4ED]/50 dark:text-[#F7F4ED] text-[13.5px] font-semibold transition cursor-pointer flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#1B4332] dark:text-[#F7F4ED]" />
                  <span>샘플 일정으로 미리보기 체험하기</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-[#F7F4ED]" />
              </button>

              <button
                type="button"
                onClick={onBackToPortal}
                className="w-full pt-2 text-center text-[13px] font-semibold text-[#334155] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] transition cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>메인 화면으로 돌아가기</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ViTALayout>
  );
}
