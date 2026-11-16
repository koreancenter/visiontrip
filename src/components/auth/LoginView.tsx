import { useState, useMemo } from 'react';
import {
  Compass,
  ArrowRight,
  UserCheck,
  UserPlus,
  Eye,
  RefreshCw,
  Search,
  Lock,
  User,
} from 'lucide-react';
import { UserAccount } from '../../types';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

interface LoginViewProps {
  onLogin: (identifier: string, password?: string) => Promise<void>;
  onFastSwitch: (userId: string) => Promise<void>;
  onOpenSuperAdminRegister: () => void;
  onContinueAsGuest: () => void;
  users: UserAccount[];
  isOnline: boolean;
  onOpenIntro?: () => void;
}

export function LoginView({
  onLogin,
  onOpenSuperAdminRegister,
  onContinueAsGuest,
  users,
  isOnline,
  onOpenIntro,
}: LoginViewProps) {
  const { mask, terms } = useSecurityCamouflage();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'input' | 'fast_select'>('input');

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

  const handleSelectUser = async (user: UserAccount) => {
    if (user.role === 'SUPER_ADMIN' || user.isSuperAdmin) {
      setIdentifier(user.email || user.name);
      setPassword('');
      setActiveTab('input');
      setError('최고 관리자 계정은 비밀번호(초기 기본값: admin)를 입력해야 합니다.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onLogin(user.email || user.name, '1234');
    } catch (err: any) {
      setIdentifier(user.email || user.name);
      setActiveTab('input');
      setError(err.message || '로그인에 실패했습니다. 비밀번호/PIN을 입력해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const query = searchQuery.toLowerCase().trim();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.organization.toLowerCase().includes(query) ||
        u.role.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col justify-between p-4 sm:p-8 md:p-10 font-sans antialiased selection:bg-[#5BC2E7] selection:text-[#111111]">
      {/* Top Bar */}
      <header className="flex items-center justify-between w-full max-w-4xl mx-auto pb-4 border-b-2 border-[#111111]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#111111] text-[#FFFFFF] flex items-center justify-center font-extrabold text-sm tracking-tight">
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
        </div>

        {/* Top Right Controls (Icon-Only Buttons per RULE[AGENTS_md]) */}
        <div className="flex items-center gap-2">
          {!isOnline && (
            <span className="text-[13px] text-[#111111] font-bold px-3 py-1 bg-[#F8F9FA] border border-[#111111]">
              오프라인 모드
            </span>
          )}

          {onOpenIntro && (
            <button
              type="button"
              onClick={onOpenIntro}
              className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#5BC2E7] border border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
              title={mask('비전트립 ViTA 소개 및 이용 안내')}
              aria-label={mask('비전트립 ViTA 소개 및 이용 안내')}
            >
              <Compass className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onContinueAsGuest}
            className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
            title="게스트 둘러보기: 로그인 없이 대시보드 열람"
            aria-label="게스트 둘러보기: 로그인 없이 대시보드 열람"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSuperAdminRegister}
            className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] text-[#111111] transition flex items-center justify-center cursor-pointer"
            title="최고 관리자 계정 등록"
            aria-label="최고 관리자 계정 등록"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Login Container */}
      <main className="w-full max-w-md mx-auto my-auto py-8">
        <div className="text-center mb-8 space-y-3 py-4">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-[#111111] text-[#FFFFFF] mb-2">
            <span className="font-extrabold text-xl">V</span>
          </div>
          <h1 className="text-[32px] sm:text-[36px] font-extrabold tracking-tight text-[#111111] leading-tight">
            {terms.brandName}
          </h1>
          <p className="text-[15px] text-[#555555] font-sans leading-relaxed max-w-sm mx-auto">
            {mask('Vision Trip Assistant · 해외 사역 올인원 관리 솔루션')}
          </p>
          <span className="text-[13px] text-[#555555] font-mono tracking-wider block">
            Local-First & Travel-Tech Architecture
          </span>
        </div>

        {/* Card Enclosure */}
        <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border border-[#E2E8F0] p-6 space-y-6">
          {/* Segmented Mode Selector */}
          <div className="grid grid-cols-2 border border-[#111111] bg-[#F8F9FA]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('input');
                setError('');
              }}
              title="직접 로그인"
              aria-label="직접 로그인"
              className={`py-2.5 font-bold transition cursor-pointer flex items-center justify-center ${
                activeTab === 'input'
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'text-[#111111] hover:bg-[#FFFFFF]'
              }`}
            >
              <Lock className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('fast_select');
                setError('');
              }}
              title="현장 팀원 간편 선택"
              aria-label="현장 팀원 간편 선택"
              className={`py-2.5 font-bold transition cursor-pointer flex items-center justify-center border-l border-[#111111] ${
                activeTab === 'fast_select'
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'text-[#111111] hover:bg-[#FFFFFF]'
              }`}
            >
              <UserCheck className="w-4 h-4" />
            </button>
          </div>

          {error && (
            <div className="p-3 bg-[#FEF2F2] border border-[#E53E3E] text-[#E53E3E] text-[13px] font-medium leading-relaxed">
              {error}
            </div>
          )}

          {activeTab === 'input' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[13px] font-bold text-[#111111] block">
                  성명 또는 이메일
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="예: 이진우 또는 admin@vision.org"
                    className="w-full pl-10 pr-3 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px] transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px] text-[#111111]">
                  <span className="font-bold">비밀번호 또는 4자리 PIN</span>
                  <span className="text-[13px] text-[#555555]">기본 미설정 시 공란 가능</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="비밀번호 또는 PIN 번호"
                    className="w-full pl-10 pr-3 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px] transition"
                  />
                </div>
              </div>

              {/* Submit Button (Icon-Only Button per RULE[AGENTS_md], Vivid Yellow CTA) */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] font-extrabold transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                  title={mask('로그인 및 사역 센터 진입')}
                  aria-label={mask('로그인 및 사역 센터 진입')}
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-5 h-5 animate-spin text-[#111111]" />
                  ) : (
                    <ArrowRight className="w-5 h-5 text-[#111111]" />
                  )}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'fast_select' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#555555] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="팀원 성명 또는 직분 검색..."
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px] transition"
                />
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0] custom-scrollbar">
                {filteredUsers.length === 0 ? (
                  <div className="py-10 text-center text-[15px] text-[#555555]">
                    일치하는 등록 팀원이 없습니다.
                  </div>
                ) : (
                  filteredUsers.map((u) => {
                    const isSuper = u.role === 'SUPER_ADMIN';
                    return (
                      <div
                        key={u.id}
                        className="px-3 py-3 min-h-[54px] bg-[#FFFFFF] hover:bg-[#F8F9FA] transition flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-[#111111] text-[#FFFFFF] font-bold text-[13px] flex items-center justify-center shrink-0">
                            {u.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[15px] font-bold text-[#111111] truncate">
                                {u.name}
                              </span>
                              <span className="text-[13px] text-[#555555] font-medium">
                                {isSuper
                                  ? '최고관리자'
                                  : u.role === 'PROJECT_ADMIN'
                                  ? '팀장'
                                  : u.role === 'FINANCE_ADMIN'
                                  ? '회계'
                                  : u.role === 'LOGISTICS_ADMIN'
                                  ? '물류'
                                  : '팀원'}
                              </span>
                            </div>
                            <span className="text-[13px] text-[#555555] truncate block">
                              {mask(u.organization || u.email)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectUser(u)}
                          disabled={isSubmitting}
                          className="w-9 h-9 bg-[#FFFFFF] group-hover:bg-[#FFE600] text-[#111111] border border-[#111111] transition flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-50"
                          title={`${u.name} 계정으로 선택 로그인`}
                          aria-label={`${u.name} 계정으로 선택 로그인`}
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[13px] text-[#555555]">
            <span className="font-medium">게스트 모드로 시작하기</span>
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="p-2 text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="게스트 모드로 시작하기"
              aria-label="게스트 모드로 시작하기"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      <footer className="text-center text-[13px] text-[#555555] max-w-md mx-auto pt-6">
        <span>{mask('비전트립 사역 관리 센터')}</span>
        <span aria-hidden="true" className="mx-2">·</span>
        <span>Native Offline PWA</span>
      </footer>
    </div>
  );
}
