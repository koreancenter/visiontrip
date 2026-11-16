import { useState } from 'react';
import { X, Save, Search, Key } from 'lucide-react';
import { UserAccount, UserPermissions, UserRole } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

interface PermissionsManageModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: (UserAccount & {
    assignedEventsCount?: number;
    assignedTasksCount?: number;
  })[];
  onUpdatePermissions: (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>
  ) => Promise<void>;
  onResetPin: (userId: string) => Promise<void>;
}

export function PermissionsManageModal({
  isOpen,
  onClose,
  users = [],
  onUpdatePermissions,
  onResetPin,
}: PermissionsManageModalProps) {
  const { mask } = useSecurityCamouflage();
  const safeUsers = Array.isArray(users) ? users : [];
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string>(safeUsers[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const selectedUser = safeUsers.find((u) => u?.id === selectedUserId) || safeUsers[0];
  const [role, setRole] = useState<UserRole>(selectedUser?.role || 'TEAM_MEMBER');
  const [permissions, setPermissions] = useState<UserPermissions>(
    selectedUser?.permissions || {
      canManageProjects: false,
      canManageSchedules: false,
      canManageMembers: false,
      canManageAccommodations: false,
      canManageVehicles: false,
      canManageVenues: false,
      canManageVendors: false,
      canManageTasks: false,
      canManageDocuments: false,
      canManageFinances: false,
    }
  );

  if (!isOpen) return null;

  const handleSelectUser = (u: UserAccount) => {
    setSelectedUserId(u.id);
    setRole(u.role);
    setPermissions(u.permissions);
    setMessage('');
  };

  const handleApplyRolePreset = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole === 'SUPER_ADMIN') {
      setPermissions({
        canManageProjects: true,
        canManageSchedules: true,
        canManageMembers: true,
        canManageAccommodations: true,
        canManageVehicles: true,
        canManageVenues: true,
        canManageVendors: true,
        canManageTasks: true,
        canManageDocuments: true,
        canManageFinances: true,
      });
    } else if (newRole === 'PROJECT_ADMIN') {
      setPermissions({
        canManageProjects: false,
        canManageSchedules: true,
        canManageMembers: true,
        canManageAccommodations: true,
        canManageVehicles: true,
        canManageVenues: true,
        canManageVendors: true,
        canManageTasks: true,
        canManageDocuments: true,
        canManageFinances: false,
      });
    } else if (newRole === 'FINANCE_ADMIN') {
      setPermissions({
        canManageProjects: false,
        canManageSchedules: false,
        canManageMembers: false,
        canManageAccommodations: false,
        canManageVehicles: false,
        canManageVenues: false,
        canManageVendors: false,
        canManageTasks: false,
        canManageDocuments: false,
        canManageFinances: true,
      });
    } else if (newRole === 'LOGISTICS_ADMIN') {
      setPermissions({
        canManageProjects: false,
        canManageSchedules: true,
        canManageMembers: false,
        canManageAccommodations: true,
        canManageVehicles: true,
        canManageVenues: true,
        canManageVendors: true,
        canManageTasks: true,
        canManageDocuments: true,
        canManageFinances: false,
      });
    } else {
      setPermissions({
        canManageProjects: false,
        canManageSchedules: false,
        canManageMembers: false,
        canManageAccommodations: false,
        canManageVehicles: false,
        canManageVenues: false,
        canManageVendors: false,
        canManageTasks: false,
        canManageDocuments: false,
        canManageFinances: false,
      });
    }
  };

  const handleTogglePermission = (key: keyof UserPermissions) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    if (!selectedUser) return;
    try {
      setIsSubmitting(true);
      setMessage('');
      await onUpdatePermissions(selectedUser.id, role, permissions);
      setMessage(`'${selectedUser.name}' 팀원의 권한이 성공적으로 저장되었습니다.`);
    } catch (err: any) {
      setMessage(`오류: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPinClick = async (userId: string) => {
    if (!confirm('이 팀원의 비밀번호/PIN을 기본값(1234)으로 초기화하시겠습니까?')) return;
    try {
      await onResetPin(userId);
      setMessage('비밀번호(PIN)가 1234로 초기화되었습니다.');
    } catch (err: any) {
      setMessage(`오류: ${err.message}`);
    }
  };

  const filteredUsers = safeUsers.filter(
    (u) =>
      !searchTerm.trim() ||
      (u?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u?.organization || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u?.role || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border-2 border-[#111111] w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-[#F8F9FA] border-b-2 border-[#111111] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-extrabold text-[20px] text-[#111111] tracking-tight leading-snug">팀원 권한 및 접근 제어 관리</h3>
            <p className="text-[13px] text-[#555555] mt-1 font-medium">팀원별 역할 지정 및 탭별 세부 제어 권한(RBAC) 설정</p>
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

        {message && (
          <div className="px-6 py-3 bg-[#5BC2E7] border-b border-[#111111] text-[#111111] text-[14px] font-bold shrink-0">
            {message}
          </div>
        )}

        {/* Body Split View */}
        <div className="grid grid-cols-1 md:grid-cols-3 flex-1 overflow-hidden">
          {/* Left Column: User List */}
          <div className="border-r border-[#E2E8F0] bg-[#F8F9FA] p-4 flex flex-col overflow-hidden">
            <div className="relative mb-3 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
              <input
                type="text"
                placeholder="팀원 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] text-[15px] text-[#111111]"
              />
            </div>

            <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0] overflow-y-auto flex-1 custom-scrollbar">
              {filteredUsers.map((u) => {
                const isSelected = u.id === selectedUser?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUser(u)}
                    className={`w-full text-left px-3.5 py-3 min-h-[54px] transition cursor-pointer flex flex-col justify-center ${
                      isSelected
                        ? 'bg-[#111111] text-[#FFFFFF] font-bold'
                        : 'bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-bold truncate">{u.name}</span>
                      <span className={`text-[13px] font-mono ${isSelected ? 'text-[#FFE600]' : 'text-[#555555]'}`}>
                        {u.role === 'SUPER_ADMIN'
                          ? '최고'
                          : u.role === 'PROJECT_ADMIN'
                          ? '팀장'
                          : u.role === 'FINANCE_ADMIN'
                          ? '회계'
                          : u.role === 'LOGISTICS_ADMIN'
                          ? '총무'
                          : '팀원'}
                      </span>
                    </div>
                    <span className={`text-[13px] truncate mt-0.5 ${isSelected ? 'text-[#E2E8F0]' : 'text-[#555555]'}`}>
                      {mask(u.organization)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Permission Editor */}
          <div className="col-span-2 p-6 overflow-y-auto text-[15px] leading-relaxed space-y-6 bg-[#FFFFFF] custom-scrollbar">
            {selectedUser ? (
              <>
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                  <div>
                    <h4 className="text-[20px] font-extrabold text-[#111111] flex items-center gap-2">
                      {selectedUser.name}
                      {selectedUser.isSuperAdmin && (
                        <span className="px-2.5 py-0.5 text-[13px] font-bold bg-[#FFE600] text-[#111111] border border-[#111111]">
                          최고 관리자
                        </span>
                      )}
                    </h4>
                    <p className="text-[14px] text-[#555555] mt-1">
                      {mask(selectedUser.organization)} · {selectedUser.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleResetPinClick(selectedUser.id)}
                    className="p-2 text-[#111111] bg-[#FFFFFF] hover:bg-[#FFE600] border border-[#111111] transition cursor-pointer flex items-center justify-center"
                    title="비밀번호(PIN) 1234로 초기화"
                    aria-label="비밀번호(PIN) 1234로 초기화"
                  >
                    <Key className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block font-bold text-[13px] text-[#111111] mb-1.5">
                    {mask('사역 역할 지정 (프리셋)')}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleApplyRolePreset(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#111111] text-[15px] text-[#111111] font-semibold cursor-pointer"
                  >
                    <option value="SUPER_ADMIN">최고 관리자 (모든 권한 허용)</option>
                    <option value="PROJECT_ADMIN">{mask('사역팀장 / 인솔단장 (일정·팀원·물품·공문 총괄)')}</option>
                    <option value="FINANCE_ADMIN">{mask('회계 / 재정 담당자 (선교 재정 입출금 전담)')}</option>
                    <option value="LOGISTICS_ADMIN">{mask('총무 / 물류 담당자 (숙소·차량·사역지·공문)')}</option>
                    <option value="TEAM_MEMBER">{mask('일반 선교 팀원 (일정 열람 및 마이페이지)')}</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-[14px] text-[#111111]">세부 기능별 접근 권한</span>
                    <span className="text-[13px] text-[#555555]">체크된 항목에 대해 편집/등록 가능</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { key: 'canManageProjects', label: mask('비전트립 프로젝트 관리') },
                      { key: 'canManageSchedules', label: mask('사역 일정 등록 및 편집') },
                      { key: 'canManageMembers', label: mask('팀원 관리 및 정보 수정') },
                      { key: 'canManageFinances', label: mask('선교 재정 수입/지출 관리') },
                      { key: 'canManageAccommodations', label: mask('숙소 및 선교관 배정') },
                      { key: 'canManageVehicles', label: mask('이동 차량 및 탑승자 관리') },
                      { key: 'canManageVenues', label: mask('사역지 및 현지교회 관리') },
                      { key: 'canManageVendors', label: mask('협력 선교사 및 동역자 관리') },
                      { key: 'canManageTasks', label: mask('준비 과제 및 패킹 물품 관리') },
                      { key: 'canManageDocuments', label: mask('선교 공문 작성 및 발송') },
                    ].map((perm) => {
                      const isChecked = Boolean(permissions[perm.key as keyof UserPermissions]);
                      return (
                        <label
                          key={perm.key}
                          className={`px-3.5 py-3 min-h-[52px] border flex items-center justify-between transition cursor-pointer select-none ${
                            isChecked
                              ? 'bg-[#F8F9FA] border-[#111111] text-[#111111] font-bold'
                              : 'bg-[#FFFFFF] hover:bg-[#F8F9FA] border-[#E2E8F0] text-[#555555]'
                          }`}
                        >
                          <span className="text-[14px]">{perm.label}</span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePermission(perm.key as keyof UserPermissions)}
                            className="w-4 h-4 accent-[#111111]"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Save Button: Icon-Only per RULE[AGENTS_md] */}
                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-[13px] text-[#555555]">
                    저장 시 팀원이 즉시 변경된 권한으로 동작합니다.
                  </span>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSubmitting}
                    className="p-2.5 text-[#111111] bg-[#FFE600] hover:bg-[#F5DC00] border border-[#111111] transition cursor-pointer flex items-center justify-center disabled:opacity-40"
                    title="권한 변경사항 저장"
                    aria-label="권한 변경사항 저장"
                  >
                    <Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </>
            ) : (
              <div className="py-16 text-center text-[15px] text-[#555555]">
                선택된 팀원이 없습니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
