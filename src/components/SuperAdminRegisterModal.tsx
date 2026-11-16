import { useState } from 'react';
import { X, Save } from 'lucide-react';
import { UserAccount } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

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
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border-2 border-[#111111] w-full max-w-md overflow-hidden flex flex-col">
        <div className="p-6 bg-[#F8F9FA] border-b-2 border-[#111111] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-extrabold text-[20px] text-[#111111] tracking-tight leading-snug">
              {currentSuperAdmin ? '최고 관리자 정보 변경' : mask('비전트립 최고 관리자 등록')}
            </h3>
            <p className="text-[13px] text-[#555555] mt-1 font-medium">시스템 총괄 및 팀원 권한 제어 권한 부여</p>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-[15px] leading-relaxed">
          {error && (
            <div className="p-3.5 bg-[#FEF2F2] border border-[#E53E3E] text-[#E53E3E] text-[14px] font-medium">
              {error}
            </div>
          )}

          <div className="p-4 bg-[#F8F9FA] border border-[#E2E8F0] text-[#555555] leading-relaxed text-[14px]">
            최고 관리자는 프로젝트 신규 생성·삭제, 팀원별 세부 접근 권한(재정, 숙소, 차량, 일정 등) 부여 및 시스템 설정을 총괄합니다.
          </div>

          <div>
            <label className="block font-bold text-[#111111] text-[13px] mb-1.5">
              관리자 성명 <span className="text-[#E53E3E]">*</span>
            </label>
            <input
              type="text"
              placeholder="예: 김선임 팀장"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-[#111111] text-[13px] mb-1.5">
              이메일 주소 <span className="text-[#E53E3E]">*</span>
            </label>
            <input
              type="email"
              placeholder="admin@kwavemission.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-[#111111] text-[13px] mb-1.5">
              {currentSuperAdmin ? '새 비밀번호/PIN (변경 시에만 입력)' : '비밀번호 또는 PIN (4자리 이상) *'}
            </label>
            <input
              type="password"
              placeholder={currentSuperAdmin ? '기존 번호 유지 시 비워두세요' : '1234'}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#111111] text-[13px] mb-1.5">
              {mask('소속 교회 / 단체')}
            </label>
            <input
              type="text"
              placeholder={mask('비전교회 청년선교위원회')}
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#111111] text-[13px] mb-1.5">
              비상 연락망
            </label>
            <input
              type="text"
              placeholder="010-3812-4921"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[#111111] text-[15px] font-mono tabular-nums"
            />
          </div>

          {/* Action Buttons: Icon-Only per RULE[AGENTS_md] */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 text-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] border border-[#E2E8F0] hover:border-[#111111] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
              title="취소"
              aria-label="취소"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="p-2 text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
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
