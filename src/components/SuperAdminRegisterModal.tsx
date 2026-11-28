import React, { useState, useEffect } from 'react';
import { Save, ShieldCheck, X } from 'lucide-react';
import { UserAccount } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';

interface SuperAdminRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (data: {
    name: string;
    email: string;
    pin: string;
    organization: string;
    phone?: string;
  }) => Promise<void>;
  currentSuperAdmin?: UserAccount;
}

export function SuperAdminRegisterModal({
  isOpen,
  onClose,
  onRegister,
  currentSuperAdmin,
}: SuperAdminRegisterModalProps) {
  const { mask } = useSecurityCamouflage();
  const [name, setName] = useState(currentSuperAdmin?.name || '');
  const [email, setEmail] = useState(currentSuperAdmin?.email || '');
  const [pin, setPin] = useState('');
  const [organization, setOrganization] = useState(
    currentSuperAdmin?.organization || '비전교회 청년선교위원회'
  );
  const [phone, setPhone] = useState(currentSuperAdmin?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(currentSuperAdmin?.name || '');
      setEmail(currentSuperAdmin?.email || '');
      setPin('');
      setOrganization(currentSuperAdmin?.organization || '비전교회 청년선교위원회');
      setPhone(currentSuperAdmin?.phone || '');
      setError('');
    }
  }, [isOpen, currentSuperAdmin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('성명과 이메일은 필수 입력 사항입니다.');
      return;
    }
    if (!currentSuperAdmin && (!pin || pin.length < 4)) {
      setError('비밀번호/PIN은 4자리 이상 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onRegister({
        name: name.trim(),
        email: email.trim(),
        pin: pin.trim() || '1234',
        organization: organization.trim(),
        phone: phone.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || '최고 관리자 등록에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<ShieldCheck className="w-4 h-4 text-accent" />}
      title={currentSuperAdmin ? '최고 관리자 정보 변경' : mask('비전트립 최고 관리자 등록')}
      subtitle="시스템 총괄 및 팀원 권한 제어 권한 부여"
      onSubmit={handleSubmit}
      preventClose={isSubmitting}
      closeOnBackdrop={!isSubmitting}
      closeOnEsc={!isSubmitting}
      footerHint="최고 관리자 계정은 모든 프로젝트 및 권한을 관리합니다."
      footerActions={
        <>
          <ModalIconActionButton
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
            icon={<X className="w-4 h-4" />}
            label="취소"
          />
          <ModalIconActionButton
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            icon={<Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />}
            label="최고 관리자 등록 저장"
          />
        </>
      }
    >
      <div className="space-y-4 text-[14px]">
        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#FEF2F2] dark:bg-status-coral-soft border border-[#FECACA] dark:border-[#FCA5A5]/40 text-[#B91C1C] dark:text-[#FCA5A5] text-[13px] font-semibold">
            {error}
          </div>
        )}

        <div className="bg-accent-soft dark:bg-elevated border border-accent-soft-border dark:border-transparent border-l-4 border-l-accent rounded-r-xl px-4 py-3 text-ink-secondary leading-relaxed text-[13px]">
          최고 관리자는 프로젝트 신규 생성·삭제, 팀원별 세부 접근 권한(재정, 숙소, 차량, 일정 등) 부여 및 시스템 설정을 총괄합니다.
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            관리자 성명 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
          </label>
          <input
            type="text"
            placeholder="예: 김선임 팀장"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:border-accent focus:outline-none text-[14px]"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            이메일 주소 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
          </label>
          <input
            type="email"
            placeholder="admin@kwavemission.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:border-accent focus:outline-none text-[14px]"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            {currentSuperAdmin
              ? '새 비밀번호/PIN (변경 시에만 입력)'
              : '비밀번호 또는 PIN (4자리 이상) *'}
          </label>
          <input
            type="password"
            placeholder={currentSuperAdmin ? '기존 번호 유지 시 비워두세요' : '1234'}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:border-accent focus:outline-none text-[14px]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            {mask('소속 교회 / 단체')}
          </label>
          <input
            type="text"
            placeholder={mask('비전교회 청년선교위원회')}
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:border-accent focus:outline-none text-[14px]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            비상 연락망
          </label>
          <input
            type="text"
            placeholder="010-3812-4921"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:border-accent focus:outline-none text-[14px] font-mono tabular-nums"
          />
        </div>
      </div>
    </BaseModal>
  );
}
