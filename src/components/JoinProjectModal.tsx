import React, { useState, useMemo, useEffect } from 'react';
import { KeyRound, Check, X, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { normalizeInviteCodeInput } from '../utils/permissions';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

interface JoinProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoinProject: (inviteCode: string) => Promise<any>;
  visibleProjects?: { id: string; inviteCode?: string; name?: string }[];
}

const DEMO_INVITE_HINTS = [
  { code: 'CEBU26', label: '2026 필리핀 세부' },
  { code: 'BALI26', label: '2026 발리' },
  { code: 'CHMA26', label: '2026 치앙마이' },
  { code: 'CAMB27', label: '2027 캄보디아' },
];

export function JoinProjectModal({
  isOpen,
  onClose,
  onJoinProject,
  visibleProjects = [],
}: JoinProjectModalProps) {
  const { mask } = useSecurityCamouflage();
  const [inviteCode, setInviteCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setInviteCode('');
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen]);

  const joinedCodes = useMemo(() => {
    return new Set(
      visibleProjects
        .map((p) => normalizeInviteCodeInput(p.inviteCode || ''))
        .filter(Boolean)
    );
  }, [visibleProjects]);

  const handleChangeCode = (val: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setInviteCode(normalizeInviteCodeInput(val).slice(0, 6));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeInviteCodeInput(inviteCode);
    if (normalized.length < 4) {
      setErrorMsg('초대 참여 코드 6자리를 정확히 입력해주세요. (예: BALI26)');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const result = await onJoinProject(normalized);
      const joinedName = result?.project?.name || normalized;
      setSuccessMsg(`"${mask(joinedName)}" 프로젝트에 참여 멤버로 합류했습니다.`);
      window.setTimeout(() => {
        onClose();
      }, 650);
    } catch (err: any) {
      setErrorMsg(
        err?.message || '유효하지 않은 참여 코드입니다. 프로젝트 관리자에게 코드를 확인해주세요.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<KeyRound className="w-4 h-4 text-accent" />}
      title={mask('참여 코드로 프로젝트 합류')}
      subtitle="최고 관리자 또는 프로젝트 관리자에게 전달받은 6자리 참여 코드를 입력하세요"
      onSubmit={handleSubmit}
      footerHint={
        <span>합류 시 기본 권한은 참여 멤버(열람 전용)로 배정됩니다.</span>
      }
      footerActions={
        <>
          <ModalIconActionButton
            variant="secondary"
            onClick={onClose}
            icon={<X className="w-4 h-4" />}
            label="취소"
            disabled={isSubmitting}
          />
          <ModalIconActionButton
            variant="primary"
            type="submit"
            icon={<Check className="w-4 h-4" />}
            label="프로젝트 합류 확인"
            disabled={isSubmitting || inviteCode.length < 4}
          />
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label
            htmlFor="join-invite-code-input"
            className="block text-[13px] font-bold text-ink mb-1.5"
          >
            프로젝트 참여 코드 (6자리 영문·숫자)
          </label>
          <input
            id="join-invite-code-input"
            type="text"
            autoFocus
            value={inviteCode}
            onChange={(e) => handleChangeCode(e.target.value)}
            placeholder="예: BALI26"
            maxLength={6}
            className="w-full h-12 px-4 rounded-xl bg-white dark:bg-elevated border border-line-strong focus:border-accent focus:outline-none font-mono text-[20px] font-extrabold tracking-[0.28em] uppercase text-center text-ink placeholder:text-ink-muted placeholder:tracking-normal placeholder:text-[14px] placeholder:font-sans"
          />
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#271517] border border-[#FECACA] dark:border-[#FCA5A5]/40 text-[#B91C1C] dark:text-[#FCA5A5] text-[13px] font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-[#0D261D] border border-[#A7F3D0] dark:border-[#34D399]/40 text-[#047857] dark:text-[#6EE7B7] text-[13px] font-bold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-elevated border border-line space-y-2">
          <div className="flex items-center gap-1.5 text-[12px] font-bold text-ink-secondary">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>체험용 프로젝트 참여 코드 예시 (클릭하여 입력)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_INVITE_HINTS.map((hint) => {
              const alreadyJoined = joinedCodes.has(hint.code);
              return (
                <button
                  key={hint.code}
                  type="button"
                  onClick={() => handleChangeCode(hint.code)}
                  className={`px-3 py-2 rounded-lg border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                    inviteCode === hint.code
                      ? 'bg-accent-soft border-accent text-ink'
                      : 'bg-surface hover:bg-surface-hover border-line text-ink-secondary'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[12.5px] font-extrabold text-accent">
                      {hint.code}
                    </div>
                    <div className="text-[11px] text-ink-muted truncate">
                      {mask(hint.label)}
                    </div>
                  </div>
                  {alreadyJoined && (
                    <span className="px-1.5 py-0.5 rounded bg-elevated border border-line text-[10px] font-bold text-ink-muted shrink-0">
                      합류됨
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </BaseModal>
  );
}
