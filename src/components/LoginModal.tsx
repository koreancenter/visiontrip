import { useState } from 'react';
import {
  LogIn,
  X,
  ShieldCheck,
  UserCheck,
  Search,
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

  const handleQuickSwitch = async (targetUser: UserAccount) => {
    const isCallerSuperAdmin = users.find((u) => u.id === currentUserId)?.role === 'SUPER_ADMIN';

    if (isCallerSuperAdmin) {
      try {
        setIsSubmitting(true);
        setError('');
        await onFastSwitch(targetUser.id);
        onClose();
      } catch (err: any) {
        setError(err.message || '사용자 전환 실패');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // For non-super-admins, try legitimate login with default PIN for members or populate form
    if (targetUser.role === 'SUPER_ADMIN' || targetUser.isSuperAdmin) {
      setIdentifier(targetUser.email || targetUser.name);
      setPassword('');
      setError('최고 관리자 계정은 비밀번호를 직접 입력해야 합니다.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onLogin(targetUser.email || targetUser.name, '1234');
      onClose();
    } catch {
      setIdentifier(targetUser.email || targetUser.name);
      setPassword('');
      setError('비밀번호/PIN을 입력해 주세요.');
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
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#16181D] rounded-2xl shadow-2xl border border-[#23262F] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header - Pure Typography Title without Left Icon */}
        <div className="px-5 py-4 bg-[#131417] border-b border-[#23262F] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-sm text-[#ECEEF2] tracking-tight">비전트립 로그인 & 계정 전환</h3>
            <p className="text-[11px] text-[#9BA1AE] mt-0.5 font-normal">최고 관리자 또는 팀원 계정으로 전환합니다</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#616773] hover:text-[#ECEEF2] hover:bg-white/[0.05] transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1 custom-scrollbar">
          {error && (
            <div className="p-2.5 rounded-lg bg-[#1C1E24] border border-[#EF4444]/30 text-[#EF4444]">
              {error}
            </div>
          )}

          {/* Direct Input Form */}
          <form onSubmit={handleSubmit} className="p-3.5 bg-[#131417] rounded-xl border border-[#23262F] space-y-2.5">
            <div className="font-semibold text-[#ECEEF2] flex items-center justify-between">
              <span>계정 직접 로그인</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSuperAdminRegister();
                }}
                className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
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
                  className="w-full px-2.5 py-1.5 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="password"
                  placeholder="비밀번호 또는 PIN (기본: 1234)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="p-2 rounded-lg bg-[#252831] hover:bg-[#303441] text-[#ECEEF2] border border-[#3A404F] transition cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-40 shadow-xs"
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
              <span className="font-semibold text-[#ECEEF2]">
                등록된 팀원 & 관리자 빠른 선택
              </span>
              <div className="relative w-36">
                <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-[#616773]" />
                <input
                  type="text"
                  placeholder="팀원 검색..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  className="w-full pl-6 pr-2 py-1 bg-[#131417] border border-[#23262F] rounded-lg text-[11px] text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
              {filteredUsers.map((user) => {
                const isCurrent = user.id === currentUserId;
                return (
                  <div
                    key={user.id}
                    className={`p-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-[#1C1E24] border-l-2 border-[#4A5062] border-[#23262F] shadow-2xs'
                        : 'bg-[#131417] hover:bg-[#1C1E24] border-[#23262F]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-[#ECEEF2] truncate">{user.name}</span>
                        <span className="text-[11px] text-[#9BA1AE] font-normal">
                          ·{' '}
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
                      <div className="text-[11px] text-[#616773] truncate mt-0.5">
                        {user.organization}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickSwitch(user)}
                      disabled={isCurrent || isSubmitting}
                      className={`p-1.5 rounded-lg transition cursor-pointer flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-[#252831] text-[#ECEEF2] border border-[#3A404F] cursor-default'
                          : 'bg-[#1C1E24] text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#252831] border border-[#23262F]'
                      }`}
                      title={isCurrent ? '현재 로그인된 사용자' : `${user.name} 계정으로 즉시 전환`}
                      aria-label={isCurrent ? '현재 로그인된 사용자' : `${user.name} 계정으로 즉시 전환`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-[#131417] border-t border-[#23262F] flex items-center justify-between text-[11px] text-[#9BA1AE]">
          <span>초기 설정 PIN 번호: <strong className="text-[#ECEEF2]">1234</strong></span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.05] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
            title="모달 닫기"
            aria-label="모달 닫기"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
