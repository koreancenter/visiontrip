import { useState } from 'react';
import {
  LogIn,
  X,
  ShieldCheck,
  UserCheck,
  Users,
  Search,
  Sparkles,
} from 'lucide-react';
import { UserAccount } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (identifier: string, password?: string) => Promise<void>;
  onFastSwitch: (userId: string) => Promise<void>;
  onOpenSuperAdminRegister: () => void;
  users: UserAccount[];
  currentUserId?: string;
}

export function LoginModal({
  isOpen,
  onClose,
  onLogin,
  onFastSwitch,
  onOpenSuperAdminRegister,
  users,
  currentUserId,
}: LoginModalProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [quickSearch, setQuickSearch] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('이메일 또는 성명을 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onLogin(identifier.trim(), password.trim() || undefined);
      onClose();
    } catch (err: any) {
      setError(err.message || '로그인에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickSwitch = async (userId: string) => {
    try {
      setIsSubmitting(true);
      setError('');
      await onFastSwitch(userId);
      onClose();
    } catch (err: any) {
      setError(err.message || '사용자 전환 실패');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      !quickSearch.trim() ||
      u.name.toLowerCase().includes(quickSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(quickSearch.toLowerCase()) ||
      u.organization.toLowerCase().includes(quickSearch.toLowerCase()) ||
      u.role.toLowerCase().includes(quickSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white">
              <LogIn className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm">비전트립 로그인 & 팀원 전환</h3>
              <p className="text-[11px] text-teal-400">최고 관리자 또는 팀원 계정으로 로그인</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
              {error}
            </div>
          )}

          {/* Direct Input Form */}
          <form onSubmit={handleSubmit} className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5">
            <div className="font-semibold text-slate-800 flex items-center justify-between">
              <span>계정 직접 로그인</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSuperAdminRegister();
                }}
                className="p-1 rounded text-teal-700 hover:text-teal-900 hover:bg-teal-50 border border-teal-200 transition cursor-pointer flex items-center justify-center"
                title="최고 관리자 신규 등록/수정 열기"
                aria-label="최고 관리자 신규 등록/수정 열기"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <input
                  type="text"
                  placeholder="이메일 또는 성명 (예: 이진우)"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="password"
                  placeholder="비밀번호 또는 PIN (기본: 1234)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="p-2 rounded bg-teal-600 hover:bg-teal-700 text-white transition cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-50"
                  title="로그인 실행"
                  aria-label="로그인 실행"
                >
                  <LogIn className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </form>

          {/* Quick Member / Role Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-slate-800 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-teal-600" />
                등록된 팀원 & 관리자 빠른 선택
              </span>
              <div className="relative w-36">
                <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="팀원 검색..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  className="w-full pl-6 pr-2 py-1 bg-slate-50 border border-slate-200 rounded text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredUsers.map((user) => {
                const isCurrent = user.id === currentUserId;
                return (
                  <div
                    key={user.id}
                    className={`p-2.5 rounded-lg border transition-all flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-teal-50 border-teal-400 ring-1 ring-teal-400/40'
                        : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-slate-800 truncate">{user.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                            user.role === 'SUPER_ADMIN'
                              ? 'bg-purple-100 text-purple-800'
                              : user.role === 'PROJECT_ADMIN'
                              ? 'bg-blue-100 text-blue-800'
                              : user.role === 'FINANCE_ADMIN'
                              ? 'bg-amber-100 text-amber-800'
                              : user.role === 'LOGISTICS_ADMIN'
                              ? 'bg-teal-100 text-teal-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {user.role === 'SUPER_ADMIN'
                            ? '최고관리자'
                            : user.role === 'PROJECT_ADMIN'
                            ? '사역팀장'
                            : user.role === 'FINANCE_ADMIN'
                            ? '회계담당'
                            : user.role === 'LOGISTICS_ADMIN'
                            ? '총무/물류'
                            : '일반팀원'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {user.organization}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickSwitch(user.id)}
                      disabled={isCurrent || isSubmitting}
                      className={`p-1.5 rounded-md transition cursor-pointer flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-teal-600 text-white cursor-default'
                          : 'bg-slate-100 hover:bg-teal-50 text-slate-600 hover:text-teal-700 border border-slate-200'
                      }`}
                      title={isCurrent ? '현재 로그인된 계정' : `${user.name} 계정으로 로그인`}
                      aria-label={isCurrent ? '현재 로그인된 계정' : `${user.name} 계정으로 로그인`}
                    >
                      {isCurrent ? <UserCheck className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>기본 테스트 비밀번호: 1234 (최고관리자: admin)</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded text-slate-600 hover:text-slate-800 hover:bg-slate-200 transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
