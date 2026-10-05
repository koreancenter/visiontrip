import { useState } from 'react';
import {
  ShieldCheck,
  X,
  Save,
  Search,
  Key,
  CheckCircle2,
  Users,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { UserAccount, UserPermissions, UserRole } from '../types';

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
  users,
  onUpdatePermissions,
  onResetPin,
}: PermissionsManageModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Selected user editing state
  const selectedUser = users.find((u) => u.id === selectedUserId) || users[0];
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

  // When switching selected user
  const handleSelectUser = (u: UserAccount) => {
    setSelectedUserId(u.id);
    setRole(u.role);
    setPermissions(u.permissions);
    setMessage('');
  };

  // Role preset handler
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
        canManageTasks: true,
        canManageDocuments: false,
        canManageFinances: true,
      });
    } else if (newRole === 'LOGISTICS_ADMIN') {
      setPermissions({
        canManageProjects: false,
        canManageSchedules: false,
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

  const filteredUsers = users.filter(
    (u) =>
      !searchTerm.trim() ||
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-purple-600 flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm">최고 관리자 전용: 팀원 권한 부여 및 관리</h3>
              <p className="text-[11px] text-purple-300">팀원별 역할 지정 및 탭별 세부 제어 권한(RBAC) 설정</p>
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

        {/* Status Message */}
        {message && (
          <div className="px-5 py-2 bg-teal-50 border-b border-teal-200 text-teal-800 text-xs flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
            <span>{message}</span>
          </div>
        )}

        {/* Body Split View */}
        <div className="grid grid-cols-1 md:grid-cols-3 flex-1 overflow-hidden">
          {/* Left Column: User List */}
          <div className="border-r border-slate-200 bg-slate-50/70 p-3 flex flex-col overflow-hidden">
            <div className="relative mb-2">
              <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="팀원 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-7 pr-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {filteredUsers.map((u) => {
                const isSel = u.id === selectedUserId;
                return (
                  <div
                    key={u.id}
                    onClick={() => handleSelectUser(u)}
                    className={`p-2.5 rounded-lg border transition cursor-pointer text-xs ${
                      isSel
                        ? 'bg-purple-50/90 border-purple-400 ring-1 ring-purple-400/30'
                        : 'bg-white hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{u.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'PROJECT_ADMIN'
                            ? 'bg-blue-100 text-blue-800'
                            : u.role === 'FINANCE_ADMIN'
                            ? 'bg-amber-100 text-amber-800'
                            : u.role === 'LOGISTICS_ADMIN'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.role === 'SUPER_ADMIN'
                          ? '최고'
                          : u.role === 'PROJECT_ADMIN'
                          ? '팀장'
                          : u.role === 'FINANCE_ADMIN'
                          ? '회계'
                          : u.role === 'LOGISTICS_ADMIN'
                          ? '물류'
                          : '팀원'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {u.organization}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Permission Editor */}
          <div className="col-span-2 p-5 overflow-y-auto text-xs space-y-4 bg-white">
            {selectedUser ? (
              <>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      {selectedUser.name}
                      {selectedUser.isSuperAdmin && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold border border-purple-300">
                          최고 관리자
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedUser.organization} · {selectedUser.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleResetPinClick(selectedUser.id)}
                    className="p-1.5 rounded-md text-slate-600 hover:text-amber-700 bg-slate-50 hover:bg-amber-50 border border-slate-200 transition cursor-pointer flex items-center justify-center"
                    title="비밀번호 1234로 초기화"
                    aria-label="비밀번호 1234로 초기화"
                  >
                    <Key className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Role Preset Selector */}
                <div>
                  <label className="block font-semibold text-slate-800 mb-1.5">
                    사역 역할 지정 (프리셋)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleApplyRolePreset(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-purple-500"
                  >
                    <option value="SUPER_ADMIN">최고 관리자 (모든 권한 허용)</option>
                    <option value="PROJECT_ADMIN">사역팀장 / 인솔단장 (일정·팀원·물품·공문 총괄)</option>
                    <option value="FINANCE_ADMIN">회계 / 재정 담당자 (선교 재정 입출금 전담)</option>
                    <option value="LOGISTICS_ADMIN">총무 / 물류 담당자 (숙소·차량·사역지·공문)</option>
                    <option value="TEAM_MEMBER">일반 선교 팀원 (일정 열람 및 마이페이지)</option>
                  </select>
                </div>

                {/* Granular Permissions Checklist */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-800">세부 기능별 접근 권한</span>
                    <span className="text-[11px] text-slate-500">체크된 항목에 대해 편집/등록 가능</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { key: 'canManageProjects', label: '비전트립 프로젝트 관리' },
                      { key: 'canManageSchedules', label: '사역 일정 등록 및 편집' },
                      { key: 'canManageMembers', label: '팀원 관리 및 정보 수정' },
                      { key: 'canManageFinances', label: '선교 재정 수입/지출 관리' },
                      { key: 'canManageAccommodations', label: '숙소 및 선교관 배정' },
                      { key: 'canManageVehicles', label: '이동 차량 및 탑승자 관리' },
                      { key: 'canManageVenues', label: '사역지 및 현지교회 관리' },
                      { key: 'canManageVendors', label: '협력 선교사 및 동역자 관리' },
                      { key: 'canManageTasks', label: '준비 과제 및 패킹 물품 관리' },
                      { key: 'canManageDocuments', label: '선교 공문 작성 및 발송' },
                    ].map((perm) => {
                      const isChecked = Boolean(permissions[perm.key as keyof UserPermissions]);
                      return (
                        <label
                          key={perm.key}
                          className={`p-2.5 rounded-lg border flex items-center justify-between transition cursor-pointer select-none ${
                            isChecked
                              ? 'bg-purple-50/60 border-purple-300 text-purple-950 font-semibold'
                              : 'bg-slate-50/60 border-slate-200 text-slate-600'
                          }`}
                        >
                          <span className="text-xs">{perm.label}</span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePermission(perm.key as keyof UserPermissions)}
                            className="rounded text-purple-600 focus:ring-purple-500"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Save Button: Icon-Only */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    저장 시 팀원이 즉시 변경된 권한으로 동작합니다.
                  </span>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSubmitting}
                    className="p-2 rounded-lg text-white bg-purple-600 hover:bg-purple-700 transition cursor-pointer flex items-center justify-center shadow-sm disabled:opacity-50"
                    title="권한 변경사항 저장"
                    aria-label="권한 변경사항 저장"
                  >
                    <Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                선택된 팀원이 없습니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
