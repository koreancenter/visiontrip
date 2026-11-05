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
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#121215] rounded-2xl shadow-2xl border border-[#26262C] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header - Pure Typography Title without Left Icon */}
        <div className="px-5 py-4 bg-[#0E0E11] border-b border-[#26262C] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-sm text-[#F5F3ED] tracking-tight">비전트립 로그인 & 계정 전환</h3>
            <p className="text-[11px] text-[#A29E94] mt-0.5 font-normal">최고 관리자 또는 팀원 계정으로 전환합니다</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E6A62] hover:text-[#F5F3ED] hover:bg-[#1A1A1F] transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1 custom-scrollbar">
          {error && (
            <div className="p-2.5 rounded-lg bg-[#18181D] border border-[#3E3E48] text-[#F5F3ED]">
              {error}
            </div>
          )}

          {/* Direct Input Form */}
          <form onSubmit={handleSubmit} className="p-3.5 bg-[#18181D] rounded-xl border border-[#26262C] space-y-2.5">
            <div className="font-semibold text-[#F5F3ED] flex items-center justify-between">
              <span>계정 직접 로그인</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSuperAdminRegister();
                }}
                className="p-1.5 rounded-md text-[#A29E94] hover:text-[#F5F3ED] bg-[#121215] hover:bg-[#222227] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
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
                  className="w-full px-2.5 py-1.5 bg-[#121215] border border-[#26262C] rounded-lg text-xs text-[#F5F3ED] placeholder:text-[#6E6A62] focus:outline-none focus:border-[#F5F3ED]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="password"
                  placeholder="비밀번호 또는 PIN (기본: 1234)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-[#121215] border border-[#26262C] rounded-lg text-xs text-[#F5F3ED] placeholder:text-[#6E6A62] focus:outline-none focus:border-[#F5F3ED]"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="p-2 rounded-lg bg-[#F5F3ED] hover:bg-[#E2DFD8] text-[#0A0A0B] transition cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-40 shadow-xs"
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
              <span className="font-semibold text-[#F5F3ED]">
                등록된 팀원 & 관리자 빠른 선택
              </span>
              <div className="relative w-36">
                <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-[#6E6A62]" />
                <input
                  type="text"
                  placeholder="팀원 검색..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  className="w-full pl-6 pr-2 py-1 bg-[#18181D] border border-[#26262C] rounded-lg text-[11px] text-[#F5F3ED] placeholder:text-[#6E6A62] focus:outline-none focus:border-[#F5F3ED]"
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
                        ? 'bg-[#18181D] border-l-2 border-[#F5F3ED] border-[#26262C] shadow-2xs'
                        : 'bg-[#18181D] hover:bg-[#1E1E24] border-[#26262C]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-[#F5F3ED] truncate">{user.name}</span>
                        <span className="text-[11px] text-[#A29E94] font-normal">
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
                      <div className="text-[11px] text-[#6E6A62] truncate mt-0.5">
                        {user.organization}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickSwitch(user.id)}
                      disabled={isCurrent || isSubmitting}
                      className={`p-1.5 rounded-lg transition cursor-pointer flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-[#F5F3ED] text-[#0A0A0B] cursor-default'
                          : 'bg-[#121215] text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#222228] border border-[#26262C]'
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
        <div className="px-5 py-3 bg-[#0E0E11] border-t border-[#26262C] flex items-center justify-between text-[11px] text-[#A29E94]">
          <span>초기 설정 PIN 번호: <strong>1234</strong></span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#1A1A1F] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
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
