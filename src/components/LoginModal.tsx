import { useState } from 'react';
import {
  LogIn,
  X,
  ShieldCheck,
  UserCheck,
  Search,
} from 'lucide-react';
import { UserAccount } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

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
  const { mask } = useSecurityCamouflage();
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
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border-2 border-[#111111] w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 bg-[#F8F9FA] border-b-2 border-[#111111] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-extrabold text-[20px] text-[#111111] tracking-tight leading-snug">
              {mask('비전트립 로그인 & 계정 전환')}
            </h3>
            <p className="text-[13px] text-[#555555] mt-1 font-medium">최고 관리자 또는 팀원 계정으로 전환합니다</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#111111] hover:bg-[#FFE600] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
            title="닫기"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-[15px] leading-relaxed overflow-y-auto flex-1 custom-scrollbar">
          {error && (
            <div className="p-3 bg-[#FEF2F2] border border-[#E53E3E] text-[#E53E3E] text-[13px] font-medium">
              {error}
            </div>
          )}

          {/* Direct Input Form */}
          <form onSubmit={handleSubmit} className="p-6 bg-[#F8F9FA] border border-[#E2E8F0] space-y-4">
            <div className="font-bold text-[#111111] flex items-center justify-between text-[15px]">
              <span>계정 직접 로그인</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSuperAdminRegister();
                }}
                className="p-2 text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#111111] transition cursor-pointer flex items-center justify-center"
                title="최고 관리자 신규 등록/수정 열기"
                aria-label="최고 관리자 신규 등록/수정 열기"
              >
                <ShieldCheck className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <input
                  type="text"
                  placeholder="이메일 또는 성명 (예: 이진우)"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[15px] text-[#111111]"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  placeholder="비밀번호 또는 PIN (기본: 1234)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[15px] text-[#111111]"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="p-2.5 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] transition cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-40"
                  title="로그인 실행"
                  aria-label="로그인 실행"
                >
                  <LogIn className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </form>

          {/* Quick Member / Role Selector */}
          <div>
            <div className="flex items-center justify-between mb-3 gap-3">
              <span className="font-bold text-[15px] text-[#111111]">
                등록된 팀원 & 관리자 빠른 선택
              </span>
              <div className="relative w-48">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
                <input
                  type="text"
                  placeholder="팀원 검색..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#FFFFFF] border border-[#E2E8F0] text-[14px] text-[#111111]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
              {filteredUsers.map((user) => {
                const isCurrent = user.id === currentUserId;
                return (
                  <div
                    key={user.id}
                    className={`p-3.5 min-h-[54px] border transition flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                        : 'bg-[#FFFFFF] hover:bg-[#F8F9FA] border-[#E2E8F0] text-[#111111]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`font-bold text-[15px] truncate ${isCurrent ? 'text-[#FFFFFF]' : 'text-[#111111]'}`}>
                          {user.name}
                        </span>
                        <span className={`text-[13px] font-medium ${isCurrent ? 'text-[#5BC2E7]' : 'text-[#555555]'}`}>
                          ·{' '}
                          {user.role === 'SUPER_ADMIN'
                            ? '최고관리자'
                            : user.role === 'PROJECT_ADMIN'
                            ? mask('사역팀장')
                            : user.role === 'FINANCE_ADMIN'
                            ? '회계담당'
                            : user.role === 'LOGISTICS_ADMIN'
                            ? '총무/물류'
                            : '일반팀원'}
                        </span>
                      </div>
                      <div className={`text-[13px] truncate mt-0.5 ${isCurrent ? 'text-[#E2E8F0]' : 'text-[#555555]'}`}>
                        {mask(user.organization)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickSwitch(user)}
                      disabled={isCurrent || isSubmitting}
                      className={`p-2 transition cursor-pointer flex items-center justify-center shrink-0 border ${
                        isCurrent
                          ? 'bg-[#5BC2E7] text-[#111111] border-[#5BC2E7] cursor-default'
                          : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#FFE600] border-[#111111]'
                      }`}
                      title={isCurrent ? '현재 로그인된 사용자' : `${user.name} 계정으로 즉시 전환`}
                      aria-label={isCurrent ? '현재 로그인된 사용자' : `${user.name} 계정으로 즉시 전환`}
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#F8F9FA] border-t border-[#E2E8F0] flex items-center justify-between text-[13px] text-[#555555]">
          <span>초기 설정 PIN 번호: <strong className="text-[#111111] font-mono">1234</strong></span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#111111] hover:bg-[#FFE600] bg-[#FFFFFF] border border-[#111111] transition cursor-pointer flex items-center justify-center"
            title="모달 닫기"
            aria-label="모달 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
