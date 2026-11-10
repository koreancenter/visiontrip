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
  onFastSwitch,
  onOpenSuperAdminRegister,
  onContinueAsGuest,
  users,
  isOnline,
  onOpenIntro,
}: LoginViewProps) {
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
      // Super admin must explicitly supply the master password (default: admin)
      setIdentifier(user.email || user.name);
      setPassword('');
      setActiveTab('input');
      setError('최고 관리자 계정은 비밀번호(초기 기본값: admin)를 입력해야 합니다.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      // Authenticate team member legitimately with their registered PIN (default: 1234)
      await onLogin(user.email || user.name, '1234');
    } catch (err: any) {
      setIdentifier(user.email || user.name);
      setActiveTab('input');
      setError(err.message || '로그인에 실패했습니다. 비밀번호/PIN을 입력해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered users for fast selection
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
    <div className="min-h-screen bg-[#111215] text-[#ECEEF2] flex flex-col justify-between p-4 sm:p-6 md:p-10 font-sans antialiased relative overflow-hidden selection:bg-[#2D323E] selection:text-[#ECEEF2]">
      {/* Top Bar: Offline status & Actions */}
      <header className="relative z-10 flex items-center justify-between w-full max-w-4xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#181A22] border border-[#2D3240] flex items-center justify-center font-bold text-xs tracking-tight text-[#ECEEF2] shadow-inner">
            V
          </div>
          <div>
            <span className="text-xs font-bold tracking-tight text-[#ECEEF2] block leading-tight">
              비전트립 ViTA
            </span>
            <span className="text-[10px] text-[#616773] tracking-wider uppercase font-mono block">
              Vision Trip Assistant
            </span>
          </div>
        </div>

        {/* Top Right Controls (Icon-Only Buttons per RULE[AGENTS_md]) */}
        <div className="flex items-center gap-2">
          {!isOnline && (
            <span className="text-[11px] text-[#9BA1AE] font-medium px-2 py-0.5 rounded-md bg-[#16181D] border border-[#23262F]">
              오프라인 모드
            </span>
          )}

          {/* Intro & Usage Guide Modal Button (Icon-Only) */}
          {onOpenIntro && (
            <button
              type="button"
              onClick={onOpenIntro}
              className="w-9 h-9 rounded-lg bg-[#16181D] hover:bg-[#1F222A] border border-[#23262F] text-indigo-400 hover:text-indigo-300 transition flex items-center justify-center cursor-pointer shadow-xs"
              title="비전트립 ViTA 소개 및 이용 안내"
              aria-label="비전트립 ViTA 소개 및 이용 안내"
            >
              <Compass className="w-4 h-4" />
            </button>
          )}

          {/* Guest Mode Exploration Button (Icon-Only) */}
          <button
            type="button"
            onClick={onContinueAsGuest}
            className="w-9 h-9 rounded-lg bg-[#16181D] hover:bg-[#1F222A] border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] transition flex items-center justify-center cursor-pointer"
            title="게스트 둘러보기: 로그인 없이 대시보드 열람"
            aria-label="게스트 둘러보기: 로그인 없이 대시보드 열람"
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Super Admin Register Modal Button (Icon-Only) */}
          <button
            type="button"
            onClick={onOpenSuperAdminRegister}
            className="w-9 h-9 rounded-lg bg-[#16181D] hover:bg-[#1F222A] border border-[#23262F] text-[#9BA1AE] hover:text-[#ECEEF2] transition flex items-center justify-center cursor-pointer"
            title="최고 관리자 계정 등록"
            aria-label="최고 관리자 계정 등록"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Login Container */}
      <main className="relative z-10 w-full max-w-md mx-auto my-auto py-8">
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#181A22] border border-[#2D3240] text-[#ECEEF2] mb-2 shadow-inner">
            <span className="font-bold text-lg">V</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#ECEEF2]">
            비전트립 ViTA
          </h1>
          <p className="text-xs text-[#9BA1AE] font-sans leading-relaxed max-w-xs mx-auto">
            Vision Trip Assistant · 해외 사역 올인원 관리 솔루션
          </p>
          <span className="text-[11px] text-[#616773] font-mono tracking-wider block">
            Local-First & Travel-Tech Architecture
          </span>
        </div>

        {/* Card Enclosure */}
        <div className="rounded-2xl bg-[#16181D] border border-[#23262F] p-6 space-y-5 shadow-xl">
          {/* Segmented Mode Selector */}
          <div className="grid grid-cols-2 p-1 bg-[#111215] rounded-xl border border-[#23262F] text-xs">
            <button
              type="button"
              onClick={() => {
                setActiveTab('input');
                setError('');
              }}
              title="직접 로그인"
              aria-label="직접 로그인"
              className={`py-2 rounded-lg font-medium transition cursor-pointer flex items-center justify-center ${
                activeTab === 'input'
                  ? 'bg-[#252831] text-[#ECEEF2] border border-[#3A404F]'
                  : 'text-[#9BA1AE] hover:text-[#ECEEF2]'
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
              className={`py-2 rounded-lg font-medium transition cursor-pointer flex items-center justify-center ${
                activeTab === 'fast_select'
                  ? 'bg-[#252831] text-[#ECEEF2] border border-[#3A404F]'
                  : 'text-[#9BA1AE] hover:text-[#ECEEF2]'
              }`}
            >
              <UserCheck className="w-4 h-4" />
            </button>
          </div>

          {/* Error Notice */}
          {error && (
            <div className="p-3 rounded-lg bg-[#1C1E24] border border-[#EF4444]/30 text-[#EF4444] text-xs leading-relaxed animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {/* TAB 1: Direct Input Form */}
          {activeTab === 'input' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#9BA1AE] block">
                  성명 또는 이메일
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#616773] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="예: 이진우 또는 admin@vision.org"
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-[#131417] border border-[#23262F] text-[#ECEEF2] text-xs placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060] transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#9BA1AE]">
                  <span className="font-medium">비밀번호 또는 4자리 PIN</span>
                  <span className="text-[10px] text-[#616773]">기본 미설정 시 공란 가능</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#616773] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="비밀번호 또는 PIN 번호"
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-[#131417] border border-[#23262F] text-[#ECEEF2] text-xs placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060] transition"
                  />
                </div>
              </div>

              {/* Submit Button (Icon-Only Button per RULE[AGENTS_md]) */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-lg bg-[#252831] hover:bg-[#303441] text-[#ECEEF2] border border-[#3A404F] font-semibold transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                  title="로그인 및 사역 센터 진입"
                  aria-label="로그인 및 사역 센터 진입"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-5 h-5 animate-spin text-[#ECEEF2]" />
                  ) : (
                    <ArrowRight className="w-5 h-5 text-[#ECEEF2]" />
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Fast Team Member Profile Selector */}
          {activeTab === 'fast_select' && (
            <div className="space-y-3">
              {/* Quick Filter Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#616773] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="팀원 성명 또는 직분 검색..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#131417] border border-[#23262F] text-[#ECEEF2] text-xs placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060] transition"
                />
              </div>

              {/* Team Member List */}
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                {filteredUsers.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#616773]">
                    일치하는 등록 팀원이 없습니다.
                  </div>
                ) : (
                  filteredUsers.map((u) => {
                    const isSuper = u.role === 'SUPER_ADMIN';
                    return (
                      <div
                        key={u.id}
                        className="p-2.5 rounded-lg bg-[#131417] border border-[#23262F] hover:border-[#2D313D] transition flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#1C1E24] text-[#ECEEF2] font-bold text-xs flex items-center justify-center shrink-0 border border-[#23262F]">
                            {u.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-[#ECEEF2] truncate">
                                {u.name}
                              </span>
                              <span className="text-[10px] text-[#9BA1AE]">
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
                            <span className="text-[10px] text-[#616773] truncate block">
                              {u.organization || u.email}
                            </span>
                          </div>
                        </div>

                        {/* Fast Select Action (Icon-Only Button per RULE[AGENTS_md]) */}
                        <button
                          type="button"
                          onClick={() => handleSelectUser(u)}
                          disabled={isSubmitting}
                          className="w-8 h-8 rounded-lg bg-[#1C1E24] group-hover:bg-[#252831] text-[#9BA1AE] group-hover:text-[#ECEEF2] border border-[#23262F] group-hover:border-[#3A404F] transition flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-50"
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

          {/* Quick Info & Navigation Tips */}
          <div className="pt-3 border-t border-[#23262F] flex items-center justify-between text-[11px] text-[#9BA1AE]">
            <span>게스트 모드로 시작하기</span>
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="p-1.5 rounded-lg text-[#ECEEF2] hover:bg-white/[0.05] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
              title="게스트 모드로 시작하기"
              aria-label="게스트 모드로 시작하기"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 text-center text-xs text-[#616773] max-w-md mx-auto pt-4">
        <span>비전트립 사역 관리 센터</span>
        <span aria-hidden="true" className="mx-2">·</span>
        <span>Native Offline PWA</span>
      </footer>
    </div>
  );
}
