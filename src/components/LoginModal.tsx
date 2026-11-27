import React, { useState, useEffect } from 'react';
import {
  LogIn,
  X,
  ShieldCheck,
  UserCheck,
  Search,
} from 'lucide-react';
import { UserAccount } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (identifier: string, password?: string) => Promise<UserAccount | void>;
  onFastSwitch: (userId: string) => Promise<UserAccount | void>;
  onOpenSuperAdminRegister: () => void;
  users: UserAccount[];
  currentUserId?: string;
  isDemoMode?: boolean;
}

export function LoginModal({
  isOpen,
  onClose,
  onLogin,
  onFastSwitch,
  onOpenSuperAdminRegister,
  users,
  currentUserId,
  isDemoMode = false,
}: LoginModalProps) {
  const { mask } = useSecurityCamouflage();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [quickSearch, setQuickSearch] = useState('');

  const isCallerSuperAdmin =
    !isDemoMode &&
    Boolean(currentUserId) &&
    users.find((u) => u.id === currentUserId)?.role === 'SUPER_ADMIN';

  const showQuickDirectory = Boolean(isDemoMode || isCallerSuperAdmin);

  useEffect(() => {
    if (isOpen) {
      setError('');
    }
  }, [isOpen]);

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
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size={showQuickDirectory ? 'lg' : 'md'}
      fixedBodyHeight={showQuickDirectory ? 'h-[min(460px,64dvh)]' : undefined}
      icon={<LogIn className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />}
      title={
        showQuickDirectory
          ? mask('비전트립 로그인 & 계정 전환')
          : mask('비전트립 계정 로그인')
      }
      subtitle={
        isCallerSuperAdmin
          ? '최고 관리자 권한으로 계정을 전환하거나 새로 로그인합니다'
          : isDemoMode
          ? '실제 계정으로 로그인하거나 데모 체험용 계정을 선택합니다'
          : '성명 또는 이메일과 비밀번호/PIN으로 로그인합니다'
      }
      preventClose={isSubmitting}
      closeOnBackdrop={!isSubmitting}
      closeOnEsc={!isSubmitting}
      footerHint={
        <span>
          초기 설정 PIN 번호:{' '}
          <strong className="text-[#1B4332] dark:text-[#E2C38B] font-mono">1234</strong>
        </span>
      }
      footerActions={
        <ModalIconActionButton
          variant="secondary"
          onClick={onClose}
          disabled={isSubmitting}
          icon={<X className="w-4 h-4" />}
          label="모달 닫기"
        />
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#FEF2F2] dark:bg-[#2D1919] border border-[#FECACA] dark:border-[#FCA5A5]/40 text-[#B91C1C] dark:text-[#FCA5A5] text-[13px] font-semibold">
            {error}
          </div>
        )}

        {/* Direct Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 space-y-3.5"
        >
          <div className="font-bold text-[#0F172A] dark:text-[#F7F4ED] flex items-center justify-between text-[14px]">
            <span>계정 직접 로그인</span>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => {
                onClose();
                onOpenSuperAdminRegister();
              }}
              icon={<ShieldCheck className="w-4 h-4" />}
              label="최고 관리자 신규 등록/수정 열기"
              className="w-8 h-8"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#C7C1B5] mb-1.5">
                이메일 또는 성명
              </label>
              <input
                type="text"
                placeholder="이메일 또는 성명 (예: 이진우)"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[14px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:border-[#1B4332] dark:focus:border-[#E2C38B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#C7C1B5] mb-1.5">
                비밀번호 또는 PIN
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  placeholder="비밀번호 또는 PIN (기본: 1234)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[14px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:border-[#1B4332] dark:focus:border-[#E2C38B] focus:outline-none"
                />
                <ModalIconActionButton
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  icon={
                    <LogIn
                      className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`}
                    />
                  }
                  label="로그인 실행"
                  className="h-10 w-10"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Quick Member / Role Selector — Only exposed in Demo Sandbox or for authenticated SUPER_ADMIN */}
        {showQuickDirectory && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-bold text-[14px] text-[#0F172A] dark:text-[#F7F4ED]">
                {isCallerSuperAdmin
                  ? '등록된 팀원 & 관리자 빠른 전환'
                  : '데모 체험용 팀원 & 관리자 빠른 선택'}
              </span>
              <div className="relative w-full sm:w-52">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#948E82]" />
                <input
                  type="text"
                  placeholder="팀원 검색..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[13px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:border-[#1B4332] dark:focus:border-[#E2C38B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredUsers.map((user) => {
                const isCurrent = user.id === currentUserId;
                return (
                  <div
                    key={user.id}
                    className={`p-3 rounded-xl min-h-[54px] border transition flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-[#ECFDF5] dark:bg-[#2B2519] text-[#0F172A] dark:text-[#F7F4ED] border-[#1B4332] dark:border-[#E2C38B]'
                        : 'bg-white dark:bg-[#211715] hover:bg-[#F8FAFC] dark:hover:bg-[#302422] border-[#E2E8F0] dark:border-[#F7F4ED]/14 text-[#0F172A] dark:text-[#F7F4ED]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-[14px] truncate text-[#0F172A] dark:text-[#F7F4ED]">
                          {user.name}
                        </span>
                        <span
                          className={`text-[12px] font-semibold ${
                            isCurrent ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#948E82]'
                          }`}
                        >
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
                      <div
                        className={`text-[12px] truncate mt-0.5 ${
                          isCurrent ? 'text-[#475569] dark:text-[#C7C1B5]' : 'text-[#64748B] dark:text-[#948E82]'
                        }`}
                      >
                        {mask(user.organization)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickSwitch(user)}
                      disabled={isCurrent || isSubmitting}
                      className={`w-8 h-8 rounded-lg transition cursor-pointer flex items-center justify-center shrink-0 border ${
                        isCurrent
                          ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B] cursor-default'
                          : 'bg-[#F8FAFC] text-[#334155] hover:bg-[#1B4332] hover:text-white border-[#CBD5E1] dark:bg-[#302422] dark:text-[#F7F4ED] dark:hover:bg-[#F7F4ED] dark:hover:text-[#1A1110] dark:border-[#F7F4ED]/20'
                      }`}
                      title={
                        isCurrent
                          ? '현재 로그인된 사용자'
                          : `${user.name} 계정으로 즉시 전환`
                      }
                      aria-label={
                        isCurrent
                          ? '현재 로그인된 사용자'
                          : `${user.name} 계정으로 즉시 전환`
                      }
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </BaseModal>
  );
}
