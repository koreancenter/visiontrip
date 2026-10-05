import { useState } from 'react';
import { ShieldCheck, X, Save } from 'lucide-react';
import { UserAccount } from '../types';

interface SuperAdminRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (data: Partial<UserAccount>) => Promise<void>;
  currentSuperAdmin?: Partial<UserAccount> | null;
}

export function SuperAdminRegisterModal({
  isOpen,
  onClose,
  onRegister,
  currentSuperAdmin,
}: SuperAdminRegisterModalProps) {
  const [name, setName] = useState(currentSuperAdmin?.name || '');
  const [email, setEmail] = useState(currentSuperAdmin?.email || '');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState(currentSuperAdmin?.organization || '비전교회 청년선교위원회');
  const [phone, setPhone] = useState(currentSuperAdmin?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('관리자 성명을 입력해 주세요.');
      return;
    }
    if (!email.trim()) {
      setError('관리자 이메일을 입력해 주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onRegister({
        name: name.trim(),
        email: email.trim(),
        password: password.trim() || 'admin',
        organization: organization.trim(),
        phone: phone.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err.message || '최고 관리자 등록 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm">
                {currentSuperAdmin ? '최고 관리자 정보 변경' : '비전트립 최고 관리자 등록'}
              </h3>
              <p className="text-[11px] text-teal-400">시스템 총괄 및 팀원 권한 제어 권한 부여</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          <div className="p-2.5 bg-teal-50/70 rounded-lg border border-teal-200/80 text-teal-800 leading-relaxed text-[11px]">
            최고 관리자는 프로젝트 신규 생성·삭제, 팀원별 세부 접근 권한(재정, 숙소, 차량, 일정 등) 부여 및 시스템 설정을 총괄합니다.
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              관리자 성명 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="예: 이진우 목사"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              관리자 이메일 (로그인 ID) <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              placeholder="admin@visionchurch.kr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              로그인 비밀번호 / PIN
            </label>
            <input
              type="password"
              placeholder="비워둘 시 기본값(admin 또는 1234) 적용"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              소속 교회 / 선교 부서
            </label>
            <input
              type="text"
              placeholder="비전교회 청년선교위원회"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              비상 연락망
            </label>
            <input
              type="text"
              placeholder="010-3812-4921"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          {/* Action Buttons: Icon-Only */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition cursor-pointer flex items-center justify-center disabled:opacity-50"
              title="취소"
              aria-label="취소"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="p-2 rounded-lg text-white bg-teal-600 hover:bg-teal-700 transition cursor-pointer flex items-center justify-center shadow-sm disabled:opacity-50"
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
