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
  Mail,
  User,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { UserAccount } from '../../types';

interface LoginViewProps {
  onLogin: (identifier: string, password?: string) => Promise<void>;
  onFastSwitch: (userId: string) => Promise<void>;
  onOpenSuperAdminRegister: () => void;
  onContinueAsGuest: () => void;
  users: UserAccount[];
  isOnline: boolean;
}

export function LoginView({
  onLogin,
  onFastSwitch,
  onOpenSuperAdminRegister,
  onContinueAsGuest,
  users,
  isOnline,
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

  const handleSelectUser = async (userId: string) => {
    try {
      setIsSubmitting(true);
      setError('');
      await onFastSwitch(userId);
    } catch (err: any) {
      setError(err.message || '계정 전환에 실패했습니다.');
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6 md:p-10 font-sans antialiased relative overflow-hidden selection:bg-teal-500 selection:text-white">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-teal-500/10 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-slate-800/20 blur-3xl pointer-events-none rounded-full" />

      {/* Top Bar: Offline status & Guest Mode Action */}
      <header className="relative z-10 flex items-center justify-between w-full max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Compass className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
            Vision Trip Center
          </span>
        </div>

        {/* Top Right Controls (Icon-Only Buttons) */}
        <div className="flex items-center gap-2">
          {!isOnline && (
            <span className="text-[11px] text-amber-400 font-medium px-2 py-0.5 rounded-md bg-amber-950/60 border border-amber-800/80">
              오프라인 모드
            </span>
          )}

          {/* Guest Mode Exploration Button (Icon-Only) */}
          <button
            type="button"
            onClick={onContinueAsGuest}
            className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition flex items-center justify-center cursor-pointer shadow-xs"
            title="게스트 둘러보기: 로그인 없이 대시보드 열람"
            aria-label="게스트 둘러보기: 로그인 없이 대시보드 열람"
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Super Admin Register Modal Button (Icon-Only) */}
          <button
            type="button"
            onClick={onOpenSuperAdminRegister}
            className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-purple-400 hover:text-purple-300 transition flex items-center justify-center cursor-pointer shadow-xs"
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
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-500/10 border border-teal-500/30 text-teal-400 shadow-inner mb-2">
            <Compass className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            비전트립 사역 관리 센터
          </h1>
          <p className="text-xs text-slate-400 font-serif leading-relaxed max-w-xs mx-auto">
            "오직 성령이 너희에게 임하시면 너희가 권능을 받고... 땅 끝까지 이르러 내 증인이 되리라"
          </p>
          <span className="text-[11px] text-teal-400/80 font-mono tracking-wider block">
            사도행전 1장 8절
          </span>
        </div>

        {/* Card Enclosure */}
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-2xl backdrop-blur-md p-6 space-y-5">
          {/* Segmented Mode Selector */}
          <div className="grid grid-cols-2 p-1 bg-slate-950/80 rounded-2xl border border-slate-800/80 text-xs">
            <button
              type="button"
              onClick={() => {
                setActiveTab('input');
                setError('');
              }}
              className={`py-2 rounded-xl font-medium transition cursor-pointer text-center ${
                activeTab === 'input'
                  ? 'bg-slate-800 text-white shadow-xs font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              직접 로그인
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('fast_select');
                setError('');
              }}
              className={`py-2 rounded-xl font-medium transition cursor-pointer text-center ${
                activeTab === 'fast_select'
                  ? 'bg-slate-800 text-white shadow-xs font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              현장 팀원 간편 선택
            </button>
          </div>

          {/* Error Notice */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs leading-relaxed animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {/* TAB 1: Direct Input Form */}
          {activeTab === 'input' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  성명 또는 이메일
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="예: 이진우 또는 admin@vision.org"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-xs placeholder:text-slate-500 focus:outline-hidden focus:border-teal-500 transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-medium">비밀번호 또는 4자리 PIN</span>
                  <span className="text-[10px] text-slate-500">기본 미설정 시 공란 가능</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="비밀번호 또는 PIN 번호"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-xs placeholder:text-slate-500 focus:outline-hidden focus:border-teal-500 transition"
                  />
                </div>
              </div>

              {/* Submit Button (Icon-Only Button per AGENTS.md) */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium transition cursor-pointer flex items-center justify-center disabled:opacity-50 shadow-md shadow-teal-900/20"
                  title="로그인 및 사역 센터 진입"
                  aria-label="로그인 및 사역 센터 진입"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <ArrowRight className="w-5 h-5" />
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
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="팀원 성명 또는 직분 검색..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-200 text-xs placeholder:text-slate-500 focus:outline-hidden focus:border-teal-500 transition"
                />
              </div>

              {/* Team Member List */}
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                {filteredUsers.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    일치하는 등록 팀원이 없습니다.
                  </div>
                ) : (
                  filteredUsers.map((u) => {
                    const isSuper = u.role === 'SUPER_ADMIN';
                    return (
                      <div
                        key={u.id}
                        className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-teal-500/50 transition flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-teal-600/30 text-teal-300 font-bold text-xs flex items-center justify-center shrink-0 border border-teal-500/40">
                            {u.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-slate-200 truncate">
                                {u.name}
                              </span>
                              <span
                                className={`text-[10px] ${
                                  isSuper ? 'text-purple-400 font-bold' : 'text-teal-400'
                                }`}
                              >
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
                            <span className="text-[10px] text-slate-400 truncate block">
                              {u.organization || u.email}
                            </span>
                          </div>
                        </div>

                        {/* Fast Select Action (Icon-Only Button) */}
                        <button
                          type="button"
                          onClick={() => handleSelectUser(u.id)}
                          disabled={isSubmitting}
                          className="w-8 h-8 rounded-lg bg-slate-800 group-hover:bg-teal-600 text-slate-300 group-hover:text-white transition flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-50"
                          title={`${u.name} 계정으로 원터치 로그인`}
                          aria-label={`${u.name} 계정으로 원터치 로그인`}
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
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>팀원 계정 자동 라우팅 지원</span>
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="text-teal-400 hover:text-teal-300 font-medium underline underline-offset-4 cursor-pointer"
            >
              게스트 모드로 시작하기
            </button>
          </div>
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 text-center text-xs text-slate-400 max-w-md mx-auto pt-4">
        <span>비전트립 사역 관리 센터</span>
        <span aria-hidden="true" className="mx-2">·</span>
        <span>Version 2.0 Native Offline</span>
      </footer>
    </div>
  );
}
