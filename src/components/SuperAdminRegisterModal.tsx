import { useState } from 'react';
import {
  X,
  Save,
} from 'lucide-react';
import { UserAccount } from '../types';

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
  const [name, setName] = useState(currentSuperAdmin?.name || '');
  const [email, setEmail] = useState(currentSuperAdmin?.email || '');
  const [pin, setPin] = useState('');
  const [organization, setOrganization] = useState(
    currentSuperAdmin?.organization || '비전교회 청년선교위원회'
  );
  const [phone, setPhone] = useState(currentSuperAdmin?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#16181D] rounded-2xl shadow-2xl border border-[#23262F] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        {/* Header - Pure Typography Title without Left Icon */}
        <div className="px-5 py-4 bg-[#131417] border-b border-[#23262F] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-sm text-[#ECEEF2] tracking-tight">
              {currentSuperAdmin ? '최고 관리자 정보 변경' : '비전트립 최고 관리자 등록'}
            </h3>
            <p className="text-[11px] text-[#9BA1AE] mt-0.5 font-normal">시스템 총괄 및 팀원 권한 제어 권한 부여</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 rounded-lg bg-[#1C1E24] border border-[#EF4444]/30 text-[#EF4444] text-xs">
              {error}
            </div>
          )}

          <div className="p-2.5 bg-[#131417] rounded-lg border border-[#23262F] text-[#9BA1AE] leading-relaxed text-[11px]">
            최고 관리자는 프로젝트 신규 생성·삭제, 팀원별 세부 접근 권한(재정, 숙소, 차량, 일정 등) 부여 및 시스템 설정을 총괄합니다.
          </div>

          <div>
            <label className="block font-semibold text-[#ECEEF2] mb-1">
              관리자 성명 <span className="text-[#9BA1AE]">*</span>
            </label>
            <input
              type="text"
              placeholder="예: 김선임 팀장"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#131417] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-[#ECEEF2] mb-1">
              이메일 주소 <span className="text-[#9BA1AE]">*</span>
            </label>
            <input
              type="email"
              placeholder="admin@kwavemission.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#131417] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-[#ECEEF2] mb-1">
              {currentSuperAdmin ? '새 비밀번호/PIN (변경 시에만 입력)' : '비밀번호 또는 PIN (4자리 이상) *'}
            </label>
            <input
              type="password"
              placeholder={currentSuperAdmin ? '기존 번호 유지 시 비워두세요' : '1234'}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#131417] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#ECEEF2] mb-1">
              소속 교회 / 단체
            </label>
            <input
              type="text"
              placeholder="비전교회 청년선교위원회"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#131417] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#ECEEF2] mb-1">
              비상 연락망
            </label>
            <input
              type="text"
              placeholder="010-3812-4921"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#131417] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder:text-[#616773] focus:outline-hidden focus:border-[#4A5060] font-mono tabular-nums"
            />
          </div>

          {/* Action Buttons: Icon-Only per RULE[AGENTS_md] */}
          <div className="pt-3 border-t border-[#23262F] flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#252831] border border-[#23262F] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
              title="취소"
              aria-label="취소"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="p-2 rounded-lg text-[#ECEEF2] bg-[#252831] hover:bg-[#303441] border border-[#3A404F] transition cursor-pointer flex items-center justify-center shadow-xs disabled:opacity-50"
              title="최고 관리자 등록 저장"
              aria-label="최고 관리자 등록 저장"
            >
              <Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
