import { useState, useEffect } from 'react';
import { X, Save, Search, Key, ShieldCheck, Check, ExternalLink } from 'lucide-react';
import { UserAccount, UserPermissions, UserRole, VisionTripProject } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { DEFAULT_ROLE_PERMISSIONS, PERMISSION_DEFINITIONS, isUserSuperAdmin } from '../utils/permissions';

interface PermissionsManageModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: (UserAccount & {
    assignedEventsCount?: number;
    assignedTasksCount?: number;
  })[];
  projects?: VisionTripProject[];
  onUpdatePermissions: (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, UserRole>,
    managedProjectIds?: string[]
  ) => Promise<void>;
  onResetPin: (userId: string) => Promise<void>;
  onOpenFullConsole?: () => void;
}

export function PermissionsManageModal({
  isOpen,
  onClose,
  users = [],
  projects = [],
  onUpdatePermissions,
  onResetPin,
  onOpenFullConsole,
}: PermissionsManageModalProps) {
  const { mask } = useSecurityCamouflage();
  const safeUsers = Array.isArray(users) ? users : [];
  const safeProjects = Array.isArray(projects) ? projects : [];
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string>(safeUsers[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [pinResetTargetUser, setPinResetTargetUser] = useState<UserAccount | null>(null);
  const [isResettingPin, setIsResettingPin] = useState(false);

  const selectedUser = safeUsers.find((u) => u?.id === selectedUserId) || safeUsers[0];
  const [role, setRole] = useState<UserRole>(selectedUser?.role || 'TEAM_MEMBER');
  const [permissions, setPermissions] = useState<UserPermissions>(
    selectedUser?.permissions || { ...DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER }
  );
  const [projectRoles, setProjectRoles] = useState<Record<string, UserRole>>(
    selectedUser?.projectRoles || {}
  );

  useEffect(() => {
    if (selectedUser) {
      setRole(selectedUser.role);
      setPermissions({
        ...DEFAULT_ROLE_PERMISSIONS[selectedUser.role],
        ...(selectedUser.permissions || {}),
      });
      setProjectRoles({ ...(selectedUser.projectRoles || {}) });
    }
  }, [selectedUser]);

  const handleSelectUser = (u: UserAccount) => {
    setSelectedUserId(u.id);
    setRole(u.role);
    setPermissions({
      ...DEFAULT_ROLE_PERMISSIONS[u.role],
      ...(u.permissions || {}),
    });
    setProjectRoles({ ...(u.projectRoles || {}) });
    setMessage('');
  };

  const handleApplyRolePreset = (newRole: UserRole) => {
    setRole(newRole);
    setPermissions({ ...DEFAULT_ROLE_PERMISSIONS[newRole] });
  };

  const handleTogglePermission = (key: keyof UserPermissions) => {
    if (key === 'canManageProjects' && role !== 'SUPER_ADMIN') {
      setMessage('오류: 프로젝트 총괄 권한은 최고 관리자(SUPER_ADMIN) 역할에서만 허용됩니다.');
      return;
    }
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleProjectRoleChange = (projectId: string, assignedRole: UserRole | 'NONE') => {
    setProjectRoles((prev) => {
      const next = { ...prev };
      if (assignedRole === 'NONE' || assignedRole === 'TEAM_MEMBER') {
        delete next[projectId];
      } else {
        next[projectId] = assignedRole;
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!selectedUser) return;
    try {
      setIsSubmitting(true);
      setMessage('');
      const managedIds =
        role === 'SUPER_ADMIN'
          ? ['*']
          : Object.entries(projectRoles)
              .filter(([, r]) => r && r !== 'TEAM_MEMBER')
              .map(([pid]) => pid);
      await onUpdatePermissions(selectedUser.id, role, permissions, projectRoles, managedIds);
      setMessage(`'${selectedUser.name}' 팀원의 권한 및 프로젝트 범위가 저장되었습니다.`);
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
        icon={<ShieldCheck className="w-4 h-4 text-[#E2C38B]" />}
        title="팀원 권한 및 프로젝트별 접근 범위 관리"
        subtitle="기본 역할 지정, 프로젝트별 관리자(Project Admin) 매핑 및 세부 기능 권한 제어"
        bodyClassName="overflow-hidden"
        headerActions={
          onOpenFullConsole ? (
            <ModalIconActionButton
              variant="secondary"
              onClick={() => {
                onClose();
                onOpenFullConsole();
              }}
              icon={<ExternalLink className="w-4 h-4" />}
              label="최고 관리자 전체 콘솔 페이지로 열기"
              className="w-8 h-8"
            />
          ) : undefined
        }
        footerHint={
          message ? (
            <span className={isErrorMsg ? 'text-[#FCA5A5] font-semibold' : 'text-[#6EE7B7] font-semibold'}>
              {message}
            </span>
          ) : (
            '저장 시 프로젝트별 권한 범위에 따라 즉시 반영됩니다.'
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
          <div className="border-b md:border-b-0 md:border-r border-[#F7F4ED]/14 bg-[#191816] p-4 flex flex-col min-h-0 max-h-56 md:max-h-none overflow-hidden">
            <div className="relative mb-3 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#948E82]" />
              <input
                type="text"
                placeholder="팀원 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-[#292724] border border-[#F7F4ED]/18 rounded-xl text-sm text-[#F7F4ED] placeholder:text-[#948E82] focus:outline-none focus:border-[#E2C38B]"
              />
            </div>

            <div
              className="divide-y divide-[#F7F4ED]/10 border border-[#F7F4ED]/14 rounded-xl bg-[#1F1E1C] overflow-y-auto flex-1 min-h-0 custom-scrollbar"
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
                        ? 'bg-[#292724] border-l-2 border-l-[#E2C38B] text-[#F7F4ED] font-bold'
                        : 'bg-[#1F1E1C] hover:bg-[#292724]/60 text-[#C7C1B5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-bold truncate ${isSelected ? 'text-[#F7F4ED]' : 'text-[#F7F4ED]/90'}`}>{u.name}</span>
                      <span
                        className={`text-xs font-mono shrink-0 ${
                          isSelected ? 'text-[#E2C38B]' : 'text-[#948E82]'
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
                        isSelected ? 'text-[#C7C1B5]' : 'text-[#948E82]'
                      }`}
                    >
                      {mask(u.organization)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Permission & Project Scope Editor */}
          <div
            className="md:col-span-2 p-6 overflow-y-auto min-h-0 space-y-5 bg-[#1F1E1C] custom-scrollbar"
            style={{ scrollbarGutter: 'stable' }}
          >
            {selectedUser ? (
              <>
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F7F4ED]/14">
                  <div className="min-w-0">
                    <h4 className="text-lg font-extrabold text-[#F7F4ED] flex items-center gap-2 flex-wrap">
                      <span>{selectedUser.name}</span>
                      {isUserSuperAdmin(selectedUser) && (
                        <span className="px-2 py-0.5 text-[11px] font-bold bg-[#E2C38B] text-[#141413] rounded-md">
                          최고 관리자
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-[#948E82] mt-1 truncate">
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
                  <label className="block text-xs font-semibold text-[#C7C1B5] mb-1.5">
                    {mask('기본 시스템 역할 지정 (프리셋)')}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleApplyRolePreset(e.target.value as UserRole)}
                    className="w-full h-10 px-3.5 bg-[#292724] border border-[#F7F4ED]/18 rounded-xl text-sm text-[#F7F4ED] font-semibold cursor-pointer focus:outline-none focus:border-[#E2C38B]"
                  >
                    <option value="SUPER_ADMIN" className="bg-[#1F1E1C]">최고 관리자 (모든 프로젝트 생성/삭제 및 전역 권한)</option>
                    <option value="PROJECT_ADMIN" className="bg-[#1F1E1C]">{mask('프로젝트 관리자 / 사역팀장 (배정 프로젝트 총괄)')}</option>
                    <option value="FINANCE_ADMIN" className="bg-[#1F1E1C]">{mask('회계 / 재정 관리자 (배정 프로젝트 재정 입출금)')}</option>
                    <option value="LOGISTICS_ADMIN" className="bg-[#1F1E1C]">{mask('총무 / 물류 관리자 (배정 프로젝트 숙소·차량·사역지)')}</option>
                    <option value="TEAM_MEMBER" className="bg-[#1F1E1C]">{mask('일반 선교 팀원 (열람 및 마이페이지)')}</option>
                  </select>
                </div>

                {/* Per-Project Scope Assignment */}
                {safeProjects.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-[#C7C1B5]">프로젝트별 관리 범위</span>
                      <span className="text-xs text-[#948E82]">
                        {role === 'SUPER_ADMIN'
                          ? '최고 관리자는 전체 프로젝트 자동 허용'
                          : '미배정 프로젝트는 열람 전용으로 제한'}
                      </span>
                    </div>

                    {role === 'SUPER_ADMIN' ? (
                      <div className="px-3.5 py-2.5 bg-[#292724] border border-[#F7F4ED]/14 rounded-xl text-xs text-[#C7C1B5] font-medium">
                        최고 관리자 계정은 모든 비전트립 프로젝트에 대해 전역 제어 권한을 가집니다.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {safeProjects.map((proj) => {
                          const assigned = projectRoles[proj.id] || 'NONE';
                          return (
                            <div
                              key={proj.id}
                              className="px-3.5 py-2.5 border border-[#F7F4ED]/14 rounded-xl bg-[#292724] flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#F7F4ED] truncate">{mask(proj.name)}</p>
                                <p className="text-[11px] text-[#948E82] font-mono">
                                  {mask(proj.country)} · {proj.startDate}
                                </p>
                              </div>
                              <select
                                value={assigned}
                                onChange={(e) =>
                                  handleProjectRoleChange(proj.id, e.target.value as UserRole | 'NONE')
                                }
                                aria-label={`${proj.name} 역할 선택`}
                                className="h-8 px-2.5 bg-[#191816] border border-[#F7F4ED]/18 rounded-lg text-xs font-semibold text-[#F7F4ED] shrink-0 cursor-pointer focus:border-[#E2C38B] focus:outline-none"
                              >
                                <option value="NONE" className="bg-[#1F1E1C]">미배정 (열람전용)</option>
                                <option value="PROJECT_ADMIN" className="bg-[#1F1E1C]">프로젝트 관리자</option>
                                <option value="FINANCE_ADMIN" className="bg-[#1F1E1C]">재정 관리자</option>
                                <option value="LOGISTICS_ADMIN" className="bg-[#1F1E1C]">물류 관리자</option>
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-bold text-xs text-[#C7C1B5]">세부 기능별 접근 권한</span>
                    <span className="text-xs text-[#948E82]">체크된 항목에 대해 편집/등록 가능</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PERMISSION_DEFINITIONS.map((perm) => {
                      const isChecked = Boolean(permissions[perm.key]);
                      const isLocked = perm.superAdminOnly && role !== 'SUPER_ADMIN';
                      return (
                        <label
                          key={perm.key}
                          className={`px-3.5 py-2.5 min-h-[46px] border rounded-xl flex items-center justify-between transition select-none ${
                            isLocked
                              ? 'bg-[#191816] border-[#F7F4ED]/10 text-[#948E82]/60 cursor-not-allowed'
                              : isChecked
                              ? 'bg-[#2B2519] border-[#E2C38B]/60 text-[#F7F4ED] font-semibold cursor-pointer'
                              : 'bg-[#191816] hover:bg-[#292724] border-[#F7F4ED]/14 text-[#C7C1B5] cursor-pointer'
                          }`}
                        >
                          <span className="text-xs sm:text-sm">{mask(perm.label)}</span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isLocked}
                            onChange={() => handleTogglePermission(perm.key)}
                            className="w-4 h-4 accent-[#E2C38B]"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="py-16 text-center text-sm text-[#948E82]">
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
        icon={<Key className="w-4 h-4 text-[#E2C38B]" />}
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
        <p className="text-sm text-[#C7C1B5] leading-relaxed">
          <strong className="text-[#F7F4ED]">'{pinResetTargetUser?.name}'</strong> 팀원의 비밀번호/PIN을 기본값(
          <code className="px-1.5 py-0.5 bg-[#292724] border border-[#F7F4ED]/18 rounded font-mono text-[#E2C38B] font-bold">
            1234
          </code>
          )으로 초기화하시겠습니까?
        </p>
      </BaseModal>
    </>
  );
}
