import { useState } from 'react';
import { X, Save, Search, Key, ShieldCheck, Check } from 'lucide-react';
import { UserAccount, UserPermissions, UserRole } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';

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
  const [pinResetTargetUser, setPinResetTargetUser] = useState<UserAccount | null>(null);
  const [isResettingPin, setIsResettingPin] = useState(false);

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

  const handleConfirmResetPin = async () => {
    if (!pinResetTargetUser) return;
    try {
      setIsResettingPin(true);
      await onResetPin(pinResetTargetUser.id);
      setMessage(`'${pinResetTargetUser.name}' 팀원의 비밀번호(PIN)가 1234로 초기화되었습니다.`);
      setPinResetTargetUser(null);
    } catch (err: any) {
      setMessage(`오류: ${err.message}`);
      setPinResetTargetUser(null);
    } finally {
      setIsResettingPin(false);
    }
  };

  const filteredUsers = safeUsers.filter(
    (u) =>
      !searchTerm.trim() ||
      (u?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u?.organization || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u?.role || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isErrorMsg = message.startsWith('오류:');

  return (
    <>
      <BaseModal
        isOpen={isOpen}
        onClose={onClose}
        size="xl"
        disableBodyPadding
        preventClose={isSubmitting || isResettingPin}
        icon={<ShieldCheck className="w-4 h-4" />}
        title="팀원 권한 및 접근 제어 관리"
        subtitle="팀원별 역할 지정 및 탭별 세부 제어 권한(RBAC) 설정"
        bodyClassName="overflow-hidden"
        footerHint={
          message ? (
            <span className={isErrorMsg ? 'text-red-600 font-semibold' : 'text-zinc-950 font-semibold'}>
              {message}
            </span>
          ) : (
            '저장 시 팀원이 즉시 변경된 권한으로 동작합니다.'
          )
        }
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
              icon={<X className="w-4 h-4" />}
              label="닫기"
            />
            {selectedUser && (
              <ModalIconActionButton
                variant="primary"
                onClick={handleSave}
                disabled={isSubmitting}
                icon={<Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />}
                label="권한 변경사항 저장"
              />
            )}
          </>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 h-full min-h-0 overflow-hidden">
          {/* Left Column: User List */}
          <div className="border-b md:border-b-0 md:border-r border-zinc-200 bg-stone-50/80 p-4 flex flex-col min-h-0 max-h-56 md:max-h-none overflow-hidden">
            <div className="relative mb-3 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="팀원 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-white border border-zinc-300 rounded-xl text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
              />
            </div>

            <div
              className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white overflow-y-auto flex-1 min-h-0 custom-scrollbar"
              style={{ scrollbarGutter: 'stable' }}
            >
              {filteredUsers.map((u) => {
                const isSelected = u.id === selectedUser?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUser(u)}
                    className={`w-full text-left px-3.5 py-3 min-h-[54px] transition cursor-pointer flex flex-col justify-center ${
                      isSelected
                        ? 'bg-zinc-900 text-white font-bold'
                        : 'bg-white hover:bg-stone-50 text-zinc-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold truncate">{u.name}</span>
                      <span
                        className={`text-xs font-mono shrink-0 ${
                          isSelected ? 'text-yellow-300' : 'text-zinc-500'
                        }`}
                      >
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
                    <span
                      className={`text-xs truncate mt-0.5 ${
                        isSelected ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {mask(u.organization)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Permission Editor */}
          <div
            className="md:col-span-2 p-6 overflow-y-auto min-h-0 space-y-5 bg-white custom-scrollbar"
            style={{ scrollbarGutter: 'stable' }}
          >
            {selectedUser ? (
              <>
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-200">
                  <div className="min-w-0">
                    <h4 className="text-lg font-extrabold text-zinc-950 flex items-center gap-2 flex-wrap">
                      <span>{selectedUser.name}</span>
                      {selectedUser.isSuperAdmin && (
                        <span className="px-2 py-0.5 text-[11px] font-bold bg-yellow-400 text-zinc-950 border border-zinc-900/15 rounded-md">
                          최고 관리자
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-zinc-500 mt-1 truncate">
                      {mask(selectedUser.organization)} · {selectedUser.email}
                    </p>
                  </div>

                  <ModalIconActionButton
                    variant="secondary"
                    onClick={() => setPinResetTargetUser(selectedUser)}
                    icon={<Key className="w-4 h-4" />}
                    label="비밀번호(PIN) 1234로 초기화"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    {mask('사역 역할 지정 (프리셋)')}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleApplyRolePreset(e.target.value as UserRole)}
                    className="w-full h-10 px-3.5 bg-white border border-zinc-300 rounded-xl text-sm text-zinc-950 font-semibold cursor-pointer focus:outline-none focus:border-zinc-900"
                  >
                    <option value="SUPER_ADMIN">최고 관리자 (모든 권한 허용)</option>
                    <option value="PROJECT_ADMIN">{mask('사역팀장 / 인솔단장 (일정·팀원·물품·공문 총괄)')}</option>
                    <option value="FINANCE_ADMIN">{mask('회계 / 재정 담당자 (선교 재정 입출금 전담)')}</option>
                    <option value="LOGISTICS_ADMIN">{mask('총무 / 물류 담당자 (숙소·차량·사역지·공문)')}</option>
                    <option value="TEAM_MEMBER">{mask('일반 선교 팀원 (일정 열람 및 마이페이지)')}</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-bold text-xs text-zinc-800">세부 기능별 접근 권한</span>
                    <span className="text-xs text-zinc-500">체크된 항목에 대해 편집/등록 가능</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                          className={`px-3.5 py-2.5 min-h-[46px] border rounded-xl flex items-center justify-between transition cursor-pointer select-none ${
                            isChecked
                              ? 'bg-stone-50 border-zinc-900 text-zinc-950 font-semibold'
                              : 'bg-white hover:bg-stone-50 border-zinc-200 text-zinc-600'
                          }`}
                        >
                          <span className="text-xs sm:text-sm">{perm.label}</span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePermission(perm.key as keyof UserPermissions)}
                            className="w-4 h-4 accent-zinc-900"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="py-16 text-center text-sm text-zinc-500">
                선택된 팀원이 없습니다.
              </div>
            )}
          </div>
        </div>
      </BaseModal>

      {/* Stacked PIN Reset Confirmation Modal (replaces native confirm()) */}
      <BaseModal
        isOpen={Boolean(pinResetTargetUser)}
        onClose={() => {
          if (!isResettingPin) setPinResetTargetUser(null);
        }}
        size="sm"
        zIndexClass="z-[60]"
        preventClose={isResettingPin}
        icon={<Key className="w-4 h-4" />}
        title="비밀번호(PIN) 초기화 확인"
        subtitle="기본값(1234)으로 즉시 재설정됩니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setPinResetTargetUser(null)}
              disabled={isResettingPin}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              variant="primary"
              onClick={handleConfirmResetPin}
              disabled={isResettingPin}
              icon={<Check className={`w-4 h-4 ${isResettingPin ? 'animate-spin' : ''}`} />}
              label="1234로 초기화"
            />
          </>
        }
      >
        <p className="text-sm text-zinc-700 leading-relaxed">
          <strong className="text-zinc-950">'{pinResetTargetUser?.name}'</strong> 팀원의 비밀번호/PIN을 기본값(
          <code className="px-1.5 py-0.5 bg-stone-100 border border-zinc-200 rounded font-mono text-zinc-950 font-bold">
            1234
          </code>
          )으로 초기화하시겠습니까?
        </p>
      </BaseModal>
    </>
  );
}
