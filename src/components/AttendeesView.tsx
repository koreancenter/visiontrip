import { useState, useMemo, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import {
  Users,
  Plus,
  Search,
  ArrowLeft,
  Check,
  AlertCircle,
  User,
  ShieldCheck,
  HeartPulse,
  Upload,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Save,
  X,
  FolderOpen,
  Sparkles,
  Car,
  Copy,
  KeyRound,
  UserMinus,
  Trash2,
  Eye,
} from 'lucide-react';
import {
  Attendee,
  Accommodation,
  Vehicle,
  VisionTripProject,
  UserAccount,
  ProjectMembership,
  ProjectRole,
} from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { MarkdownContentRenderer } from './markdown/MarkdownContentRenderer';
import { MarkdownToolbar } from './markdown/MarkdownToolbar';
import { SlashMentionDropdown } from './SlashMentionDropdown';
import { useSlashMention } from '../hooks/useSlashMention';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { useCamouflage } from '../context/CamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { ModalTabs, ModalTabPanel, ModalTabItem } from './ModalTabs';
import { ActionableEmptyState } from './ActionableEmptyState';
import {
  EffectiveProjectAccess,
  PROJECT_ROLE_LABELS,
  isUserSuperAdmin,
} from '../utils/permissions';

type AttendeeModalTab = 'basic' | 'travel' | 'care';

interface AttendeesViewProps {
  attendees: Attendee[];
  accommodations: Accommodation[];
  vehicles?: Vehicle[];
  onAddAttendee: (attendee: Partial<Attendee>) => Promise<void>;
  onUpdateAttendee: (id: string, attendee: Partial<Attendee>) => Promise<void>;
  onDeleteAttendee: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
  activeProject?: VisionTripProject | null;
  users?: UserAccount[];
  projectMemberships?: ProjectMembership[];
  effectiveAccess?: EffectiveProjectAccess;
  onUpdateMembership?: (
    userId: string,
    updates: { projectRole?: ProjectRole; duty?: string }
  ) => Promise<any>;
  onRemoveMembership?: (userId: string) => Promise<any>;
  canEdit?: boolean;
}

const STARTER_ATTENDEE_CSV = `성명,역할,소속,직분,연락처,이메일
이진우,인솔목회자/팀장,비전교회 청년선교부,담당목사,010-2211-4401,jwlee@visionchurch.kr
송지원,총무/행정,비전교회 선교국,실무간사,010-9012-7744,jwsong@visionchurch.kr
김은혜,회계/재정,비전교회 청년부,회계팀장,010-3348-9021,ehkim@visionchurch.kr`;

export function AttendeesView({
  attendees = [],
  accommodations = [],
  vehicles = [],
  onAddAttendee,
  onUpdateAttendee,
  onDeleteAttendee,
  onDirtyChange,
  activeProject,
  users = [],
  projectMemberships = [],
  effectiveAccess,
  onUpdateMembership,
  onRemoveMembership,
  canEdit = true,
}: AttendeesViewProps) {
  const { mask } = useCamouflage();
  const safeAttendees = Array.isArray(attendees) ? attendees : [];
  const safeAccommodations = Array.isArray(accommodations) ? accommodations : [];
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];

  const isSuperAdmin = Boolean(effectiveAccess?.isSuperAdmin);
  const canManageMembers =
    canEdit && (effectiveAccess ? effectiveAccess.permissions.canManageMembers : true);
  const canViewInviteCode =
    Boolean(activeProject?.inviteCode) &&
    (isSuperAdmin || effectiveAccess?.effectiveRole === 'PROJECT_ADMIN');

  // Invite code copy state & membership editing state
  const [inviteCopied, setInviteCopied] = useState(false);
  const [dutyDrafts, setDutyDrafts] = useState<Record<string, string>>({});
  const [savingMembershipUserId, setSavingMembershipUserId] = useState<string | null>(null);
  const [removeMembershipTarget, setRemoveMembershipTarget] = useState<{
    userId: string;
    name: string;
  } | null>(null);
  const [deleteAttendeeTarget, setDeleteAttendeeTarget] = useState<Attendee | null>(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('전체');
  const [statusFilter, setStatusFilter] = useState('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Modal & Tabbed Progressive Disclosure State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isNewMode, setIsNewMode] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<AttendeeModalTab>('basic');
  const [showModalCloseConfirm, setShowModalCloseConfirm] = useState(false);

  // Batch CSV / Quick Import Modal State
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchText, setBatchText] = useState('');
  const [isBatchImporting, setIsBatchImporting] = useState(false);
  const [batchError, setBatchError] = useState('');
  const batchFileInputRef = useRef<HTMLInputElement>(null);

  // Form States — Tab 1 (Basic Profile)
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState<Attendee['role']>('팀원/청년');
  const [formOrg, setFormOrg] = useState('');
  const [formPos, setFormPos] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formStatus, setFormStatus] = useState<Attendee['status']>('참여확정');

  // Form States — Tab 2 (Travel & Security)
  const [formEnglishName, setFormEnglishName] = useState('');
  const [formDateOfBirth, setFormDateOfBirth] = useState('');
  const [formPassportNumber, setFormPassportNumber] = useState('');
  const [formPassportExpiry, setFormPassportExpiry] = useState('');
  const [formVisaStatus, setFormVisaStatus] = useState('해당없음(무비자)');
  const [formEmergencyContact, setFormEmergencyContact] = useState('');
  const [formTrainingStatus, setFormTrainingStatus] = useState<Attendee['trainingStatus']>('훈련이수');

  // Form States — Tab 3 (Logistics & Care)
  const [formAccId, setFormAccId] = useState('');
  const [formRoomNum, setFormRoomNum] = useState('');
  const [formVehicleId, setFormVehicleId] = useState('');
  const [formDietary, setFormDietary] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  // Joined project memberships + user account profiles for active project
  const activeMembershipsWithUsers = useMemo(() => {
    const pid = activeProject?.id;
    if (!pid) return [];
    const list = (projectMemberships || []).filter((m) => m && m.projectId === pid);
    return list
      .map((m) => {
        const user = (users || []).find((u) => u && u.id === m.userId) || null;
        return {
          membership: m,
          user,
          name: user?.name || m.userId,
          email: user?.email || '',
          isSuper: isUserSuperAdmin(user),
        };
      })
      .sort((a, b) => {
        if (a.membership.projectRole !== b.membership.projectRole) {
          return a.membership.projectRole === 'PROJECT_ADMIN' ? -1 : 1;
        }
        return a.name.localeCompare(b.name, 'ko');
      });
  }, [activeProject?.id, projectMemberships, users]);

  const superAdminSupervisors = useMemo(() => {
    return (users || []).filter((u) => u && isUserSuperAdmin(u));
  }, [users]);

  useEffect(() => {
    const nextDrafts: Record<string, string> = {};
    activeMembershipsWithUsers.forEach((item) => {
      nextDrafts[item.membership.userId] = item.membership.duty || '';
    });
    setDutyDrafts(nextDrafts);
  }, [activeMembershipsWithUsers]);

  const handleCopyInviteCode = async () => {
    const code = activeProject?.inviteCode;
    if (!code) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setInviteCopied(true);
      showNotification(`초대 참여 코드(${code})가 클립보드에 복사되었습니다.`);
      window.setTimeout(() => setInviteCopied(false), 2000);
    } catch {
      showNotification(`초대 참여 코드: ${code}`);
    }
  };

  const handleRoleChangeForMember = async (
    userId: string,
    memberName: string,
    nextRole: ProjectRole
  ) => {
    if (!onUpdateMembership || !isSuperAdmin) return;
    try {
      setSavingMembershipUserId(userId);
      await onUpdateMembership(userId, { projectRole: nextRole });
      showNotification(
        `${memberName}님의 프로젝트 권한이 '${PROJECT_ROLE_LABELS[nextRole]}'(으)로 변경되었습니다.`
      );
    } catch (err: any) {
      showNotification(err?.message || '프로젝트 권한 변경에 실패했습니다.');
    } finally {
      setSavingMembershipUserId(null);
    }
  };

  const handleSaveDutyForMember = async (userId: string, memberName: string) => {
    if (!onUpdateMembership || !canManageMembers) return;
    const nextDuty = (dutyDrafts[userId] || '').trim();
    try {
      setSavingMembershipUserId(userId);
      await onUpdateMembership(userId, { duty: nextDuty || '팀 멤버' });
      showNotification(`${memberName}님의 사역 직책이 저장되었습니다.`);
    } catch (err: any) {
      showNotification(err?.message || '사역 직책 저장에 실패했습니다.');
    } finally {
      setSavingMembershipUserId(null);
    }
  };

  const handleConfirmRemoveMembership = async () => {
    if (!removeMembershipTarget || !onRemoveMembership) return;
    try {
      setSavingMembershipUserId(removeMembershipTarget.userId);
      await onRemoveMembership(removeMembershipTarget.userId);
      showNotification(
        `${removeMembershipTarget.name}님의 프로젝트 참여가 해제되었습니다.`
      );
      setRemoveMembershipTarget(null);
    } catch (err: any) {
      showNotification(err?.message || '멤버 제거에 실패했습니다.');
    } finally {
      setSavingMembershipUserId(null);
    }
  };

  // Filtering
  const filteredAttendees = useMemo(() => {
    return safeAttendees.filter((att) => {
      if (!att) return false;
      const matchesSearch =
        (att.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (att.englishName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (att.organization || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (att.phone || '').includes(searchTerm) ||
        (att.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (att.position && att.position.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesRole = roleFilter === '전체' || att.role === roleFilter;
      const matchesStatus = statusFilter === '전체' || att.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [safeAttendees, searchTerm, roleFilter, statusFilter]);

  const selectedAttendee = useMemo(() => {
    return safeAttendees.find((a) => a?.id === selectedId) || null;
  }, [safeAttendees, selectedId]);

  const assignedVehicleForSelected = useMemo(() => {
    if (!selectedAttendee) return null;
    if (selectedAttendee.vehicleId) {
      return safeVehicles.find((v) => v?.id === selectedAttendee.vehicleId) || null;
    }
    return safeVehicles.find((v) => v?.assignedAttendeeIds?.includes(selectedAttendee.id)) || null;
  }, [selectedAttendee, safeVehicles]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Slash mention hook
  const {
    isOpen: isSlashOpen,
    position: slashPosition,
    currentCategory: slashCategory,
    searchTerm: slashSearchTerm,
    items: slashItems,
    selectedIndex: slashSelectedIndex,
    onSelectCategory: handleSlashSelectCategory,
    onSelectItem: handleSlashSelectItem,
    onClose: handleSlashClose,
    handleCheckTrigger: handleSlashCheckTrigger,
    handleKeyDown: handleSlashKeyDown,
  } = useSlashMention({
    textareaRef,
    content: formNotes,
    setContent: setFormNotes,
    attendees,
    accommodations,
  });

  // Default selection to first item if none selected
  useEffect(() => {
    if (filteredAttendees.length > 0) {
      if (!selectedId || !filteredAttendees.some((a) => a.id === selectedId)) {
        setSelectedId(filteredAttendees[0].id);
      }
    } else {
      setSelectedId(null);
    }
  }, [filteredAttendees, selectedId]);

  const populateFormFromAttendee = (att: Attendee) => {
    const matchedVeh =
      att.vehicleId ||
      safeVehicles.find((v) => v?.assignedAttendeeIds?.includes(att.id))?.id ||
      '';

    setFormName(att.name || '');
    setFormRole(att.role || '팀원/청년');
    setFormOrg(att.organization || '');
    setFormPos(att.position || '');
    setFormPhone(att.phone || '');
    setFormEmail(att.email || '');
    setFormStatus(att.status || '참여확정');

    setFormEnglishName(att.englishName || '');
    setFormDateOfBirth(att.dateOfBirth || '');
    setFormPassportNumber(att.passportNumber || '');
    setFormPassportExpiry(att.passportExpiry || '');
    setFormVisaStatus(att.visaStatus || '해당없음(무비자)');
    setFormEmergencyContact(att.emergencyContact || '');
    setFormTrainingStatus(att.trainingStatus || '훈련이수');

    setFormAccId(att.accommodationId || '');
    setFormRoomNum(att.roomNumber || '');
    setFormVehicleId(matchedVeh);
    setFormDietary(att.dietaryReq || '');
    setFormNotes(att.notes || '');
    setFormError('');
  };

  const handleOpenCreateModal = () => {
    setIsNewMode(true);
    setActiveModalTab('basic');
    setFormName('');
    setFormRole('팀원/청년');
    setFormOrg('비전교회 청년선교위원회');
    setFormPos('청년 팀원');
    setFormPhone('');
    setFormEmail('');
    setFormStatus('참여확정');

    setFormEnglishName('');
    setFormDateOfBirth('');
    setFormPassportNumber('');
    setFormPassportExpiry('');
    setFormVisaStatus('해당없음(무비자)');
    setFormEmergencyContact('');
    setFormTrainingStatus('훈련이수');

    setFormAccId('');
    setFormRoomNum('');
    setFormVehicleId('');
    setFormDietary('');
    setFormNotes('');
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (att: Attendee) => {
    setIsNewMode(false);
    setActiveModalTab('basic');
    populateFormFromAttendee(att);
    setIsFormModalOpen(true);
  };

  // Dirty check while modal is open
  const isDirty = useMemo(() => {
    if (!isFormModalOpen) return false;
    if (isNewMode) {
      return Boolean(
        formName.trim() ||
          formPhone.trim() ||
          formEmail.trim() ||
          formEnglishName.trim() ||
          formPassportNumber.trim() ||
          formDietary.trim() ||
          formNotes.trim()
      );
    }
    if (!selectedAttendee) return false;
    const origVehId =
      selectedAttendee.vehicleId ||
      safeVehicles.find((v) => v?.assignedAttendeeIds?.includes(selectedAttendee.id))?.id ||
      '';
    return (
      formName !== (selectedAttendee.name || '') ||
      formRole !== selectedAttendee.role ||
      formOrg !== (selectedAttendee.organization || '') ||
      formPos !== (selectedAttendee.position || '') ||
      formPhone !== (selectedAttendee.phone || '') ||
      formEmail !== (selectedAttendee.email || '') ||
      formStatus !== selectedAttendee.status ||
      formEnglishName !== (selectedAttendee.englishName || '') ||
      formDateOfBirth !== (selectedAttendee.dateOfBirth || '') ||
      formPassportNumber !== (selectedAttendee.passportNumber || '') ||
      formPassportExpiry !== (selectedAttendee.passportExpiry || '') ||
      formVisaStatus !== (selectedAttendee.visaStatus || '해당없음(무비자)') ||
      formEmergencyContact !== (selectedAttendee.emergencyContact || '') ||
      formTrainingStatus !== (selectedAttendee.trainingStatus || '훈련이수') ||
      formAccId !== (selectedAttendee.accommodationId || '') ||
      formRoomNum !== (selectedAttendee.roomNumber || '') ||
      formVehicleId !== origVehId ||
      formDietary !== (selectedAttendee.dietaryReq || '') ||
      formNotes !== (selectedAttendee.notes || '')
    );
  }, [
    isFormModalOpen,
    isNewMode,
    selectedAttendee,
    safeVehicles,
    formName,
    formRole,
    formOrg,
    formPos,
    formPhone,
    formEmail,
    formStatus,
    formEnglishName,
    formDateOfBirth,
    formPassportNumber,
    formPassportExpiry,
    formVisaStatus,
    formEmergencyContact,
    formTrainingStatus,
    formAccId,
    formRoomNum,
    formVehicleId,
    formDietary,
    formNotes,
  ]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  const handleRequestCloseModal = () => {
    if (isSaving) return;
    if (isDirty) {
      setShowModalCloseConfirm(true);
    } else {
      setIsFormModalOpen(false);
      setIsNewMode(false);
    }
  };

  const handleToggleCheckItem = async (lineIndex: number) => {
    if (!selectedAttendee) return;
    const currentNotes = selectedAttendee.notes || '';
    const lines = currentNotes.split('\n');
    if (lineIndex < 0 || lineIndex >= lines.length) return;
    const target = lines[lineIndex];

    if (target.startsWith('- [ ] ')) {
      lines[lineIndex] = target.replace('- [ ] ', '- [x] ');
    } else if (target.startsWith('- [x] ')) {
      lines[lineIndex] = target.replace('- [x] ', '- [ ] ');
    } else {
      return;
    }

    const updatedNotes = lines.join('\n');
    await onUpdateAttendee(selectedAttendee.id, { notes: updatedNotes });
  };

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  // Persistent Save Handler — works from ANY tab (Tab 1, 2, or 3)
  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setFormError('팀원 성명을 입력해주세요. (1단계 기본 인적사항)');
      setActiveModalTab('basic');
      return;
    }

    try {
      setIsSaving(true);
      setFormError('');
      const data: Partial<Attendee> = {
        name: formName.trim(),
        englishName: formEnglishName.trim() || undefined,
        dateOfBirth: formDateOfBirth.trim() || undefined,
        organization: formOrg.trim(),
        position: formPos.trim(),
        role: formRole,
        phone: formPhone.trim(),
        email: formEmail.trim(),
        status: formStatus,
        accommodationId: formAccId || undefined,
        roomNumber: formRoomNum.trim() || undefined,
        vehicleId: formVehicleId || undefined,
        dietaryReq: formDietary.trim() || undefined,
        passportNumber: formPassportNumber.trim() || undefined,
        passportExpiry: formPassportExpiry.trim() || undefined,
        visaStatus: formVisaStatus || undefined,
        emergencyContact: formEmergencyContact.trim() || undefined,
        trainingStatus: formTrainingStatus || '훈련이수',
        notes: formNotes.trim() || undefined,
      };

      if (isNewMode) {
        await onAddAttendee(data);
        showNotification(`'${formName}' 팀원이 성공적으로 등록되었습니다.`);
      } else if (selectedId) {
        await onUpdateAttendee(selectedId, data);
        showNotification(`'${formName}' 팀원 상세 정보가 저장되었습니다.`);
      }
      setIsFormModalOpen(false);
      setIsNewMode(false);
    } catch (err: any) {
      setFormError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedAttendee || !canManageMembers) return;
    setDeleteAttendeeTarget(selectedAttendee);
  };

  const handleConfirmDeleteAttendee = async () => {
    if (!deleteAttendeeTarget) return;
    const target = deleteAttendeeTarget;
    setDeleteAttendeeTarget(null);
    await onDeleteAttendee(target.id);
    showNotification(`'${target.name}' 팀원이 삭제되었습니다.`);
    if (selectedId === target.id) {
      setSelectedId(null);
      setMobileShowDetail(false);
    }
  };

  // Batch Import Handlers
  const handleBatchFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) setBatchText(content);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleBatchSubmit = async () => {
    const lines = batchText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setBatchError('등록할 팀원 명단 텍스트 또는 CSV 데이터를 입력해주세요.');
      return;
    }

    const startIdx =
      lines[0].includes('성명') || lines[0].toLowerCase().includes('name') ? 1 : 0;
    const parsed: Partial<Attendee>[] = [];

    const validRoles: Attendee['role'][] = [
      '인솔목회자/팀장',
      '총무/행정',
      '회계/재정',
      '찬양/예배',
      '사역팀(VBS/전도)',
      '미디어/기록',
      '의료/보건',
      '통역/현지소통',
      '팀원/청년',
    ];

    for (let i = startIdx; i < lines.length; i++) {
      const cols = lines[i].includes('\t') ? lines[i].split('\t') : lines[i].split(',');
      const name = cols[0]?.trim();
      if (!name) continue;
      const rawRole = cols[1]?.trim() || '팀원/청년';
      const role = validRoles.includes(rawRole as Attendee['role'])
        ? (rawRole as Attendee['role'])
        : '팀원/청년';

      parsed.push({
        name,
        role,
        organization: cols[2]?.trim() || '비전교회 청년선교위원회',
        position: cols[3]?.trim() || '청년 팀원',
        phone: cols[4]?.trim() || '',
        email: cols[5]?.trim() || '',
        status: '참여확정',
        trainingStatus: '훈련이수',
      });
    }

    if (parsed.length === 0) {
      setBatchError('유효한 팀원 행을 찾지 못했습니다. (예: 홍길동, 팀원/청년, 비전교회)');
      return;
    }

    try {
      setIsBatchImporting(true);
      setBatchError('');
      for (const item of parsed) {
        await onAddAttendee(item);
      }
      setIsBatchModalOpen(false);
      setBatchText('');
      showNotification(`${parsed.length}명의 팀원이 일괄 등록되었습니다.`);
    } catch (err: any) {
      setBatchError(err.message || '일괄 등록 중 오류가 발생했습니다.');
    } finally {
      setIsBatchImporting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setRoleFilter('전체');
    setStatusFilter('전체');
  };

  const getStatusBadge = (status: Attendee['status'], inverted = false) => {
    switch (status) {
      case '참여확정':
        return (
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${inverted ? 'text-highlight' : 'text-[#15803D] dark:text-[#6EE7B7]'}`}>
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-highlight dark:bg-accent' : 'bg-[#15803D] dark:bg-[#6EE7B7]'}`} />
            참여확정
          </span>
        );
      case '현지합류':
        return (
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${inverted ? 'text-highlight' : 'text-[#1E3A8A] dark:text-[#93C5FD]'}`}>
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-highlight dark:bg-accent' : 'bg-[#1E3A8A] dark:bg-[#93C5FD]'}`} />
            현지합류
          </span>
        );
      case '보류/취소':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
            <span className="w-2 h-2 rounded-full bg-[#B91C1C] dark:bg-[#FCA5A5]" />
            보류/취소
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted">
            <span className="w-2 h-2 rounded-full bg-ink-muted" />
            등록대기
          </span>
        );
    }
  };

  // Summary Metrics
  const totalCount = safeAttendees.length;
  const confirmedCount = safeAttendees.filter((a) => a.status === '참여확정' || a.status === '현지합류').length;
  const trainedCount = safeAttendees.filter((a) => a.trainingStatus === '훈련이수').length;

  const modalTabs: ModalTabItem<AttendeeModalTab>[] = [
    {
      id: 'basic',
      label: '1. 기본 인적사항',
      icon: <User className="w-3.5 h-3.5" />,
    },
    {
      id: 'travel',
      label: '2. 출입국·여권',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
    },
    {
      id: 'care',
      label: '3. 배정·특이사항',
      icon: <HeartPulse className="w-3.5 h-3.5" />,
    },
  ];

  const isTrueEmpty = safeAttendees.length === 0;

  return (
    <div className="space-y-8 text-ink">
      {/* Modern Mission Workspace Unified Header */}
      <ViewHeader
        id="attendees-view-header"
        icon={Users}
        title={mask('선교 팀원 관리')}
        badge={`계정 ${activeMembershipsWithUsers.length}명 · 명단 ${totalCount}명`}
        stats={
          <div className="flex flex-wrap items-center gap-2.5 text-[14px] text-ink-secondary">
            <span>참여확정 <strong className="text-ink font-extrabold font-mono tabular-nums">{confirmedCount}명</strong></span>
            <span className="text-[#CBD5E1] dark:text-ink">·</span>
            <span>훈련 이수 <strong className="text-ink font-extrabold font-mono tabular-nums">{trainedCount}명</strong></span>
            {canViewInviteCode && activeProject?.inviteCode && (
              <>
                <span className="text-[#CBD5E1] dark:text-ink">·</span>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] bg-accent-soft border border-accent-soft-border text-ink">
                  <KeyRound className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="text-[12.5px] font-semibold text-ink-secondary">참여 코드</span>
                  <span className="font-mono text-[13px] font-extrabold text-accent tracking-wider">
                    {activeProject.inviteCode}
                  </span>
                  <button
                    type="button"
                    id="btn-copy-invite-code"
                    onClick={handleCopyInviteCode}
                    className="w-6 h-6 rounded-[4px] bg-white hover:bg-accent hover:text-accent-ink text-accent border border-accent-soft-border dark:bg-elevated dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
                    title={`참여 코드 ${activeProject.inviteCode} 복사`}
                    aria-label={`참여 코드 ${activeProject.inviteCode} 복사`}
                  >
                    {inviteCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </>
            )}
          </div>
        }
        actions={
          canManageMembers ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                id="btn-batch-attendees"
                onClick={() => {
                  setBatchError('');
                  setIsBatchModalOpen(true);
                }}
                className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong transition cursor-pointer flex items-center justify-center"
                title="엑셀 / CSV 팀원 일괄 등록"
                aria-label="엑셀 / CSV 팀원 일괄 등록"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                type="button"
                id="btn-new-attendee"
                onClick={handleOpenCreateModal}
                className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
                title="신규 팀원 등록"
                aria-label="신규 팀원 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] bg-elevated border border-line text-[12px] font-bold text-ink-secondary"
              title="팀 멤버 열람 전용"
            >
              <Eye className="w-3.5 h-3.5 text-ink-muted" />
              <span>열람 전용</span>
            </span>
          )
        }
      />

      {!canManageMembers && (
        <div
          role="status"
          id="attendees-readonly-notice"
          className="px-4 py-2.5 rounded-[6px] bg-elevated border border-line text-[13px] font-medium text-ink-secondary flex items-center gap-2"
        >
          <Eye className="w-4 h-4 text-ink-muted shrink-0" />
          <span>팀 멤버 열람 전용 화면입니다. 일정이나 배정 수정은 팀 리더에게 문의하세요.</span>
        </div>
      )}

      {/* Feedback Notice Banner */}
      {saveNotice && (
        <div className="px-4 py-3 rounded-[6px] bg-accent-soft dark:bg-highlight-soft border border-accent-soft-border text-accent dark:text-ink text-[14px] font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-[#15803D] dark:text-accent shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* Project-Scoped RBAC Membership Roster (Joined projectMemberships + users) */}
      <section
        aria-label="프로젝트 소속 계정 및 권한 관리"
        className="bg-surface border border-line border-t-2 border-t-accent rounded-[6px] shadow-xs dark:shadow-none overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-line bg-elevated flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
              <h2 className="text-[16px] font-extrabold text-ink tracking-tight">
                {mask('프로젝트 소속 계정 및 역할 현황')}
              </h2>
              <span className="px-2 py-0.5 rounded-[4px] bg-accent-soft text-accent border border-accent-soft-border font-mono text-[11.5px] font-bold">
                합류 {activeMembershipsWithUsers.length}명
              </span>
            </div>
            <p className="text-[12.5px] text-ink-secondary mt-1">
              {isSuperAdmin
                ? '관리자는 합류한 계정을 팀 리더로 승격하거나 팀 멤버로 조정하고 사역 직책을 관리할 수 있습니다.'
                : canManageMembers
                ? '팀 리더는 소속 팀원의 사역 직책을 편집할 수 있습니다. (권한 승격·강등은 관리자 전용)'
                : '팀 멤버 계정은 현재 프로젝트의 구성원과 사역 직책을 열람 전용으로 확인할 수 있습니다.'}
            </p>
          </div>
          {superAdminSupervisors.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
              <span className="text-ink-muted font-semibold">총괄 감독:</span>
              {superAdminSupervisors.map((sup) => (
                <span
                  key={sup.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-highlight-soft text-highlight border border-highlight-border font-bold"
                  title={`${sup.name} (${sup.email}) · 관리자`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{sup.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {activeMembershipsWithUsers.length === 0 ? (
          <div className="p-6 text-center text-[13.5px] text-ink-muted">
            {canViewInviteCode && activeProject?.inviteCode
              ? `아직 참여 코드(${activeProject.inviteCode})로 합류한 계정이 없습니다.`
              : '현재 프로젝트에 연결된 사용자 계정이 없습니다.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="border-b border-line bg-sub/50 text-[12px] font-bold text-ink-secondary">
                  <th className="py-2.5 px-4">이름</th>
                  <th className="py-2.5 px-4">이메일</th>
                  <th className="py-2.5 px-4">프로젝트 권한</th>
                  <th className="py-2.5 px-4">사역 직책</th>
                  {isSuperAdmin && <th className="py-2.5 px-4 text-right">관리</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {activeMembershipsWithUsers.map(({ membership, name, email, isSuper }) => {
                  const isBusy = savingMembershipUserId === membership.userId;
                  const draftDuty = dutyDrafts[membership.userId] ?? membership.duty ?? '';
                  const isDutyDirty = draftDuty.trim() !== (membership.duty || '').trim();
                  const isAdminRole = membership.projectRole === 'PROJECT_ADMIN';

                  return (
                    <tr
                      key={membership.id}
                      className="hover:bg-surface-hover/60 transition"
                    >
                      <td className="py-3 px-4 font-bold text-ink whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{name}</span>
                          {isSuper && (
                            <span className="px-1.5 py-0.5 rounded bg-highlight-soft text-highlight border border-highlight-border text-[10.5px] font-bold">
                              관리자
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-ink-secondary font-mono text-[12.5px] whitespace-nowrap">
                        {email || '-'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isSuperAdmin && onUpdateMembership && !isSuper ? (
                          <select
                            aria-label={`${name} 프로젝트 권한 선택`}
                            value={membership.projectRole}
                            disabled={isBusy}
                            onChange={(e) =>
                              handleRoleChangeForMember(
                                membership.userId,
                                name,
                                e.target.value as ProjectRole
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-[4px] border text-[12.5px] font-bold cursor-pointer focus:outline-hidden focus:border-accent ${
                              isAdminRole
                                ? 'bg-accent-soft border-accent-soft-border text-accent'
                                : 'bg-white dark:bg-elevated border-line-strong text-ink'
                            }`}
                          >
                            <option value="PROJECT_ADMIN" className="bg-white text-ink dark:bg-surface dark:text-ink">
                              팀 리더
                            </option>
                            <option value="MEMBER" className="bg-white text-ink dark:bg-surface dark:text-ink">
                              팀 멤버
                            </option>
                          </select>
                        ) : (
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-[4px] border text-[12px] font-bold ${
                              isSuper
                                ? 'bg-highlight-soft border-highlight-border text-highlight'
                                : isAdminRole
                                ? 'bg-accent-soft border-accent-soft-border text-accent'
                                : 'bg-elevated border-line-strong text-ink-secondary'
                            }`}
                          >
                            {isSuper
                              ? '관리자'
                              : PROJECT_ROLE_LABELS[membership.projectRole]}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {canManageMembers && onUpdateMembership ? (
                          <div className="flex items-center gap-1.5 max-w-[240px]">
                            <input
                              type="text"
                              aria-label={`${name} 사역 직책`}
                              value={draftDuty}
                              disabled={isBusy}
                              onChange={(e) =>
                                setDutyDrafts((prev) => ({
                                  ...prev,
                                  [membership.userId]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && isDutyDirty) {
                                  e.preventDefault();
                                  handleSaveDutyForMember(membership.userId, name);
                                }
                              }}
                              placeholder="예: 단장, 총무, 찬양팀장"
                              className="w-full min-w-[120px] px-2.5 py-1 rounded-[4px] bg-white dark:bg-elevated border border-line-strong text-[12.5px] font-semibold text-ink focus:outline-hidden focus:border-accent"
                            />
                            {isDutyDirty && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSaveDutyForMember(membership.userId, name)}
                                className="w-7 h-7 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center shrink-0"
                                title="사역 직책 저장"
                                aria-label="사역 직책 저장"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="font-semibold text-ink">
                            {mask(membership.duty || '팀 멤버')}
                          </span>
                        )}
                      </td>
                      {isSuperAdmin && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {!isSuper && onRemoveMembership ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setRemoveMembershipTarget({
                                  userId: membership.userId,
                                  name,
                                })
                              }
                              className="w-7 h-7 rounded-[4px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] dark:bg-elevated dark:hover:bg-[#271517] dark:text-[#FCA5A5] dark:border-line-strong transition cursor-pointer inline-flex items-center justify-center"
                              title="프로젝트 멤버십 해제"
                              aria-label={`${name} 프로젝트 멤버십 해제`}
                            >
                              <UserMinus className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-[11.5px] text-ink-muted">보호됨</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* True Empty State when no team members exist */}
      {isTrueEmpty ? (
        <div className="bg-surface border border-line border-t-2 border-t-accent rounded-[6px] shadow-xs dark:shadow-none">
          <ActionableEmptyState
            icon={<Users className="w-7 h-7" />}
            title="아직 등록된 선교 팀원이 없습니다"
            description="파견 팀원의 인적사항과 사역 R&R, 여권·비자 보안 정보, 숙소·차량 배정 및 식단·알레르기 유의사항까지 한 곳에서 체계적으로 관리할 수 있습니다."
            primaryAction={
              canManageMembers
                ? {
                    label: '+ 첫 팀원 등록하기',
                    icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                    onClick: handleOpenCreateModal,
                  }
                : undefined
            }
            secondaryAction={
              canManageMembers
                ? {
                    label: '엑셀/CSV 일괄 업로드',
                    icon: <Upload className="w-4 h-4" />,
                    onClick: () => {
                      setBatchError('');
                      setIsBatchModalOpen(true);
                    },
                  }
                : undefined
            }
          />
        </div>
      ) : (
        /* Master-Detail Split Screen Layout */
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* LEFT PANEL: Master List */}
          <div
            className={`w-full lg:w-[360px] lg:shrink-0 bg-surface border-t-2 border-t-accent border-x border-b border-line rounded-[6px] shadow-xs dark:shadow-none flex flex-col overflow-hidden ${
              mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* List Toolbar: Search & Filters */}
            <div className="p-4 border-b border-line bg-elevated space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={mask('팀원 성명, 사역 역할, 연락처 검색...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-surface dark:bg-elevated text-ink placeholder-ink-muted dark:placeholder-ink-muted border border-line-strong rounded-[4px] focus:outline-hidden focus:border-accent"
                />
              </div>

              {/* Filters Row */}
              <div className="grid grid-cols-2 gap-2 text-[13px]">
                <div className="flex items-center bg-surface dark:bg-elevated px-2.5 py-2 border border-line-strong rounded-[4px]">
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full bg-transparent border-0 text-[13px] font-semibold text-ink focus:outline-hidden cursor-pointer"
                  >
                    <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역 역할')}: 전체</option>
                    <option value="인솔목회자/팀장" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('인솔목회자/팀장')}</option>
                    <option value="총무/행정" className="bg-white text-ink dark:bg-surface dark:text-ink">총무/행정</option>
                    <option value="회계/재정" className="bg-white text-ink dark:bg-surface dark:text-ink">회계/재정</option>
                    <option value="찬양/예배" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('찬양/예배')}</option>
                    <option value="사역팀(VBS/전도)" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역팀(VBS/전도)')}</option>
                    <option value="미디어/기록" className="bg-white text-ink dark:bg-surface dark:text-ink">미디어/기록</option>
                    <option value="의료/보건" className="bg-white text-ink dark:bg-surface dark:text-ink">의료/보건</option>
                    <option value="통역/현지소통" className="bg-white text-ink dark:bg-surface dark:text-ink">통역/현지소통</option>
                    <option value="팀원/청년" className="bg-white text-ink dark:bg-surface dark:text-ink">팀원/청년</option>
                  </select>
                </div>

                <div className="flex items-center bg-surface dark:bg-elevated px-2.5 py-2 border border-line-strong rounded-[4px]">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-transparent border-0 text-[13px] font-semibold text-ink focus:outline-hidden cursor-pointer"
                  >
                    <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">참여 상태: 전체</option>
                    <option value="참여확정" className="bg-white text-ink dark:bg-surface dark:text-ink">참여확정</option>
                    <option value="현지합류" className="bg-white text-ink dark:bg-surface dark:text-ink">현지합류</option>
                    <option value="등록대기" className="bg-white text-ink dark:bg-surface dark:text-ink">등록대기</option>
                    <option value="보류/취소" className="bg-white text-ink dark:bg-surface dark:text-ink">보류/취소</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between text-[13px] font-semibold text-ink-secondary px-0.5">
                <span>팀원 <strong className="text-ink tabular-nums">{filteredAttendees.length}</strong>명</span>
              </div>
            </div>

            {/* Attendees Scrollable List */}
            <div className="divide-y divide-line max-h-[calc(100vh-280px)] min-h-[440px] overflow-y-auto custom-scrollbar">
              {filteredAttendees.length === 0 ? (
                <ActionableEmptyState
                  compact
                  icon={<Search className="w-5 h-5" />}
                  title="검색 조건에 맞는 팀원이 없습니다"
                  description="검색어나 역할·상태 필터를 초기화하거나 새 팀원을 바로 등록해 보세요."
                  primaryAction={{
                    label: '필터 초기화',
                    icon: <RotateCcw className="w-3.5 h-3.5" />,
                    onClick: handleResetFilters,
                  }}
                  secondaryAction={
                    canManageMembers
                      ? {
                          label: '+ 팀원 등록',
                          icon: <Plus className="w-3.5 h-3.5" />,
                          onClick: handleOpenCreateModal,
                        }
                      : undefined
                  }
                />
              ) : (
                filteredAttendees.map((att) => {
                  const isSelected = selectedId === att.id;

                  return (
                    <div
                      key={att.id}
                      onClick={() => {
                        setSelectedId(att.id);
                        setMobileShowDetail(true);
                      }}
                      className={`px-4 py-3.5 min-h-[54px] text-left transition cursor-pointer select-none flex items-center ${
                        isSelected
                          ? 'bg-accent-soft dark:bg-elevated text-ink font-bold ring-1 ring-inset ring-accent/25 dark:ring-accent/30'
                          : 'bg-transparent hover:bg-surface-hover text-ink'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-extrabold text-[15px] truncate text-ink">
                            {att.name}
                          </span>
                          <span className="text-[13px] font-medium truncate text-ink-secondary">
                            · {mask(att.role)}
                          </span>
                        </div>

                        <div className="shrink-0">{getStatusBadge(att.status)}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Detail Preview */}
          <div
            className={`flex-1 w-full bg-surface border-t-2 border-t-accent border-x border-b border-line rounded-[6px] shadow-xs dark:shadow-none flex flex-col overflow-hidden min-h-[580px] ${
              !mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {!selectedAttendee ? (
              <ActionableEmptyState
                className="flex-1"
                icon={<Users className="w-7 h-7" />}
                title="선택된 팀원이 없습니다"
                description="왼쪽 명단에서 팀원을 선택해 여권·비자 정보와 숙소·차량 배정 내역을 확인하세요."
                primaryAction={
                  canManageMembers
                    ? {
                        label: '+ 신규 팀원 등록',
                        icon: <Plus className="w-4 h-4" />,
                        onClick: handleOpenCreateModal,
                      }
                    : undefined
                }
                secondaryAction={
                  canManageMembers
                    ? {
                        label: '엑셀/CSV 일괄 등록',
                        icon: <Upload className="w-4 h-4" />,
                        onClick: () => {
                          setBatchError('');
                          setIsBatchModalOpen(true);
                        },
                      }
                    : undefined
                }
              />
            ) : (
              <div className="flex-1 flex flex-col h-full overflow-hidden p-6 gap-6">
                <div className="shrink-0 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="lg:hidden w-8 h-8 text-ink bg-elevated hover:bg-surface-hover-strong border border-line-strong rounded-[4px] flex items-center justify-center transition cursor-pointer"
                      title="목록으로 돌아가기"
                      aria-label="목록으로 돌아가기"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2
                          id="attendee-detail-title-preview"
                          className="text-[20px] sm:text-[24px] font-extrabold text-ink tracking-tight leading-tight select-text truncate"
                          title={selectedAttendee.name}
                        >
                          {selectedAttendee.name}
                        </h2>
                        {selectedAttendee.englishName && (
                          <span className="text-[13px] font-mono font-semibold text-ink-muted uppercase">
                            ({selectedAttendee.englishName})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {canManageMembers && (
                    <UniversalActionGroup
                      mode="view"
                      onToggleMode={() => handleOpenEditModal(selectedAttendee)}
                      editModeLabel="수정"
                      onDelete={handleDelete}
                      deleteLabel="삭제"
                      deleteTitle="팀원 삭제"
                    />
                  )}
                </div>

                {/* Structured Metadata Grid */}
                <div className="shrink-0 bg-elevated border border-line rounded-[6px] p-6 space-y-4">
                  {/* Top Row: Role, Organization & Status */}
                  <div className="flex items-center justify-between border-b border-line pb-3.5 flex-wrap gap-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-accent font-extrabold text-[15px]">{mask(selectedAttendee.role)}</span>
                      {(selectedAttendee.organization || selectedAttendee.position) && (
                        <>
                          <span className="text-ink-muted">·</span>
                          <span className="text-[15px] text-ink-secondary font-medium">
                            {[mask(selectedAttendee.organization), mask(selectedAttendee.position)].filter(Boolean).join(' · ')}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[13px] text-ink-muted font-semibold">
                        훈련: <strong className="text-ink">{selectedAttendee.trainingStatus || '훈련이수'}</strong>
                      </span>
                      {getStatusBadge(selectedAttendee.status)}
                    </div>
                  </div>

                  {/* 4-Column Metadata Matrix */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-[15px]">
                    <div>
                      <span className="text-[13px] text-ink-muted block font-bold tracking-wider">연락처</span>
                      {selectedAttendee.phone ? (
                        <a href={`tel:${selectedAttendee.phone}`} className="font-mono tabular-nums text-ink hover:text-accent hover:underline font-bold text-[15px] mt-1 inline-block">
                          {selectedAttendee.phone}
                        </a>
                      ) : (
                        <span className="text-ink-muted text-[15px] mt-1 inline-block">-</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[13px] text-ink-muted block font-bold tracking-wider">이메일</span>
                      {selectedAttendee.email ? (
                        <a href={`mailto:${selectedAttendee.email}`} className="text-ink hover:text-accent hover:underline truncate block text-[15px] mt-1 font-semibold" title={selectedAttendee.email}>
                          {selectedAttendee.email}
                        </a>
                      ) : (
                        <span className="text-ink-muted text-[15px] mt-1 inline-block">-</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[13px] text-ink-muted block font-bold tracking-wider">여권 / 비자</span>
                      <span className="font-mono tabular-nums text-ink text-[14px] mt-1 inline-block font-bold">
                        {selectedAttendee.passportNumber || selectedAttendee.passportExpiry || '-'}
                      </span>
                      {selectedAttendee.visaStatus && (
                        <span className="block text-[12px] text-ink-secondary mt-0.5">
                          비자: {selectedAttendee.visaStatus}
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[13px] text-ink-muted block font-bold tracking-wider">배정 숙소 · 차량</span>
                      <span className="text-ink text-[14px] mt-1 font-bold truncate block" title={safeAccommodations.find((a) => a?.id === selectedAttendee.accommodationId)?.name}>
                        {safeAccommodations.find((a) => a?.id === selectedAttendee.accommodationId)?.name || '숙소 미배정'}
                        {selectedAttendee.roomNumber ? ` (${selectedAttendee.roomNumber})` : ''}
                      </span>
                      <span className="text-[12px] text-ink-secondary flex items-center gap-1 mt-0.5 truncate">
                        <Car className="w-3 h-3 shrink-0 text-accent" />
                        {assignedVehicleForSelected ? assignedVehicleForSelected.name : '차량 미배정'}
                      </span>
                    </div>
                  </div>

                  {/* Emergency Contact, DOB & Dietary/Health */}
                  {(selectedAttendee.dateOfBirth || selectedAttendee.emergencyContact || selectedAttendee.dietaryReq) && (
                    <div className="pt-3.5 border-t border-line flex flex-wrap items-center gap-5 text-[14px] text-ink-secondary">
                      {selectedAttendee.dateOfBirth && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-ink-muted">생년월일:</span>
                          <span className="text-ink font-bold font-mono tabular-nums">{selectedAttendee.dateOfBirth}</span>
                        </div>
                      )}
                      {selectedAttendee.emergencyContact && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-ink-muted">비상연락:</span>
                          <span className="text-ink font-bold font-mono tabular-nums">{selectedAttendee.emergencyContact}</span>
                        </div>
                      )}
                      {selectedAttendee.dietaryReq && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-ink-muted">식단/건강 유의:</span>
                          <span className="text-status-amber font-bold">{selectedAttendee.dietaryReq}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Markdown Notes Preview */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-elevated border border-line rounded-[6px]">
                  <h3 className="text-[13px] font-extrabold text-ink-muted mb-3 uppercase tracking-wider">
                    {mask('사역 메모 & 개인 기도제목')}
                  </h3>
                  {selectedAttendee.notes ? (
                    <MarkdownContentRenderer
                      content={selectedAttendee.notes}
                      onToggleCheckItem={canManageMembers ? handleToggleCheckItem : undefined}
                    />
                  ) : (
                    <p className="text-[15px] text-ink-muted italic">{mask('등록된 사역 메모 또는 기도제목이 없습니다.')}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3-Step Progressive Disclosure Attendee Create/Edit Modal */}
      <BaseModal
        isOpen={isFormModalOpen}
        onClose={handleRequestCloseModal}
        size="lg"
        fixedBodyHeight="h-[min(450px,60dvh)]"
        preventClose={isSaving}
        icon={<Users className="w-4 h-4" />}
        title={isNewMode ? '신규 선교 팀원 등록' : `'${formName || selectedAttendee?.name}' 팀원 정보 수정`}
        subtitle="1단계 기본 정보만 입력 후 바로 저장하거나, 여권·배정 정보를 단계별로 입력하세요."
        onSubmit={handleSave}
        noValidate
        subHeader={
          <ModalTabs
            tabs={modalTabs}
            activeTab={activeModalTab}
            onChange={(tabId) => setActiveModalTab(tabId as AttendeeModalTab)}
            variant="underline"
            idPrefix="attendee-form"
            rightSlot={
              <span className="text-[11px] font-mono font-bold text-ink-muted tabular-nums hidden sm:inline">
                {activeModalTab === 'basic' ? 'STEP 1/3' : activeModalTab === 'travel' ? 'STEP 2/3' : 'STEP 3/3'}
              </span>
            }
          />
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <div className="flex items-center gap-1.5">
              {activeModalTab !== 'basic' && (
                <button
                  type="button"
                  onClick={() => setActiveModalTab(activeModalTab === 'care' ? 'travel' : 'basic')}
                  className="px-3 py-2 rounded-[6px] bg-white hover:bg-[#F1F5F9] text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>이전 단계</span>
                </button>
              )}
              {activeModalTab !== 'care' && (
                <button
                  type="button"
                  onClick={() => setActiveModalTab(activeModalTab === 'basic' ? 'travel' : 'care')}
                  className="px-3 py-2 rounded-[6px] bg-white hover:bg-[#F1F5F9] text-accent border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-accent dark:border-line-strong text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
                >
                  <span>다음 단계</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handleRequestCloseModal}
                disabled={isSaving}
                title="취소"
                aria-label="취소"
                className="w-9 h-9 rounded-[6px] bg-white hover:bg-[#F1F5F9] text-ink-secondary border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:border-line-strong transition cursor-pointer inline-flex items-center justify-center disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="submit"
                disabled={isSaving}
                title={isSaving ? '저장 중...' : isNewMode ? '팀원 등록 저장' : '변경사항 저장'}
                aria-label={isSaving ? '저장 중...' : isNewMode ? '팀원 등록 저장' : '변경사항 저장'}
                className="w-9 h-9 rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer inline-flex items-center justify-center shadow-xs disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {formError && (
            <div className="px-4 py-3 rounded-[6px] bg-[#FEF2F2] dark:bg-status-coral-soft border border-[#FECACA] dark:border-[#FCA5A5]/50 text-[#B91C1C] dark:text-[#FCA5A5] text-[13.5px] font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* TAB 1: Basic Profile */}
          <ModalTabPanel tabId="basic" activeTab={activeModalTab} idPrefix="attendee-form" keepMounted>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14.5px]">
              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  성명 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="팀원 성명 입력"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  {mask('사역 R&R 구분')}
                </label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value as Attendee['role'])}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-none focus:border-accent cursor-pointer"
                >
                  <option value="인솔목회자/팀장" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('인솔목회자/팀장')}</option>
                  <option value="총무/행정" className="bg-white text-ink dark:bg-surface dark:text-ink">총무/행정</option>
                  <option value="회계/재정" className="bg-white text-ink dark:bg-surface dark:text-ink">회계/재정</option>
                  <option value="찬양/예배" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('찬양/예배')}</option>
                  <option value="사역팀(VBS/전도)" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역팀(VBS/전도)')}</option>
                  <option value="미디어/기록" className="bg-white text-ink dark:bg-surface dark:text-ink">미디어/기록</option>
                  <option value="의료/보건" className="bg-white text-ink dark:bg-surface dark:text-ink">의료/보건</option>
                  <option value="통역/현지소통" className="bg-white text-ink dark:bg-surface dark:text-ink">통역/현지소통</option>
                  <option value="팀원/청년" className="bg-white text-ink dark:bg-surface dark:text-ink">팀원/청년</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  {mask('소속 교회/부서')}
                </label>
                <input
                  type="text"
                  value={formOrg}
                  onChange={(e) => setFormOrg(e.target.value)}
                  placeholder={mask('예: 비전교회 청년부')}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">직분/직책</label>
                <input
                  type="text"
                  value={formPos}
                  onChange={(e) => setFormPos(e.target.value)}
                  placeholder={mask('예: 목사, 전도사, 리더, 부원')}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">연락처</label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="010-0000-0000"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted font-mono tabular-nums focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">이메일</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="member@visionchurch.kr"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">참여 상태</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as Attendee['status'])}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-none focus:border-accent cursor-pointer"
                >
                  <option value="참여확정" className="bg-white text-ink dark:bg-surface dark:text-ink">참여확정</option>
                  <option value="현지합류" className="bg-white text-ink dark:bg-surface dark:text-ink">현지합류</option>
                  <option value="등록대기" className="bg-white text-ink dark:bg-surface dark:text-ink">등록대기</option>
                  <option value="보류/취소" className="bg-white text-ink dark:bg-surface dark:text-ink">보류/취소</option>
                </select>
              </div>
            </div>
          </ModalTabPanel>

          {/* TAB 2: Travel & Security */}
          <ModalTabPanel tabId="travel" activeTab={activeModalTab} idPrefix="attendee-form" keepMounted>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14.5px]">
              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  여권 영문 성명 (English Name)
                </label>
                <input
                  type="text"
                  value={formEnglishName}
                  onChange={(e) => setFormEnglishName(e.target.value.toUpperCase())}
                  placeholder="예: HONG GILDONG"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted font-mono uppercase focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  생년월일 (DOB)
                </label>
                <input
                  type="date"
                  value={formDateOfBirth}
                  onChange={(e) => setFormDateOfBirth(e.target.value)}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  여권 번호
                </label>
                <input
                  type="text"
                  value={formPassportNumber}
                  onChange={(e) => setFormPassportNumber(e.target.value.toUpperCase())}
                  placeholder="예: M12345678"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted font-mono uppercase focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  여권 만료일
                </label>
                <input
                  type="date"
                  value={formPassportExpiry}
                  onChange={(e) => setFormPassportExpiry(e.target.value)}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  비자 / 입국허가 상태
                </label>
                <select
                  value={formVisaStatus}
                  onChange={(e) => setFormVisaStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-none focus:border-accent cursor-pointer"
                >
                  <option value="해당없음(무비자)" className="bg-white text-ink dark:bg-surface dark:text-ink">해당없음 (무비자/도착비자)</option>
                  <option value="발급완료" className="bg-white text-ink dark:bg-surface dark:text-ink">사전 비자/e-VOA 발급완료</option>
                  <option value="신청진행중" className="bg-white text-ink dark:bg-surface dark:text-ink">신청 진행중</option>
                  <option value="미신청" className="bg-white text-ink dark:bg-surface dark:text-ink">미신청</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  사전 훈련 상태
                </label>
                <select
                  value={formTrainingStatus}
                  onChange={(e) => setFormTrainingStatus(e.target.value as Attendee['trainingStatus'])}
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-none focus:border-accent cursor-pointer"
                >
                  <option value="훈련이수" className="bg-white text-ink dark:bg-surface dark:text-ink">훈련이수</option>
                  <option value="훈련중" className="bg-white text-ink dark:bg-surface dark:text-ink">훈련중</option>
                  <option value="미이수" className="bg-white text-ink dark:bg-surface dark:text-ink">미이수</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  국내 비상연락처 (보호자/가족)
                </label>
                <input
                  type="text"
                  value={formEmergencyContact}
                  onChange={(e) => setFormEmergencyContact(e.target.value)}
                  placeholder="예: 모친 (010-1234-5678)"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </ModalTabPanel>

          {/* TAB 3: Logistics & Care */}
          <ModalTabPanel tabId="care" activeTab={activeModalTab} idPrefix="attendee-form" keepMounted>
            <div className="space-y-4 text-[14.5px]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">배정 숙소</label>
                  <select
                    value={formAccId}
                    onChange={(e) => setFormAccId(e.target.value)}
                    className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="" className="bg-white text-ink dark:bg-surface dark:text-ink">미배정</option>
                    {safeAccommodations.map((acc) => (
                      <option key={acc.id} value={acc.id} className="bg-white text-ink dark:bg-surface dark:text-ink">
                        {acc.name} ({acc.roomType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">배정 호실</label>
                  <input
                    type="text"
                    value={formRoomNum}
                    onChange={(e) => setFormRoomNum(e.target.value)}
                    placeholder="예: 102호"
                    className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">배정 이동 차량</label>
                  <select
                    value={formVehicleId}
                    onChange={(e) => setFormVehicleId(e.target.value)}
                    className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="" className="bg-white text-ink dark:bg-surface dark:text-ink">미배정</option>
                    {safeVehicles.map((veh) => (
                      <option key={veh.id} value={veh.id} className="bg-white text-ink dark:bg-surface dark:text-ink">
                        {veh.name} ({veh.capacity}인승)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  식단 / 알레르기 / 상비약 유의사항
                </label>
                <input
                  type="text"
                  value={formDietary}
                  onChange={(e) => setFormDietary(e.target.value)}
                  placeholder="예: 땅콩 알레르기, 복용 약물(비염약), 특별 주의사항"
                  className="w-full px-3 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  {mask('사역 준비 메모 & 개인 기도제목')}
                </label>
                <div className="flex flex-col min-h-[160px] border border-line-strong rounded-[6px] overflow-hidden bg-white dark:bg-sub">
                  <MarkdownToolbar
                    textareaRef={textareaRef}
                    content={formNotes}
                    setContent={setFormNotes}
                  />
                  <div className="relative flex-1">
                    <textarea
                      ref={textareaRef}
                      rows={4}
                      value={formNotes}
                      onChange={(e) => {
                        setFormNotes(e.target.value);
                        handleSlashCheckTrigger();
                      }}
                      onKeyDown={handleSlashKeyDown}
                      placeholder={mask(`사역 준비 메모 및 개인 기도제목을 입력하세요. ('/' 입력 시 숙소·사역지 멘션)`)}
                      className="w-full h-full p-4 text-[14px] bg-white dark:bg-sub text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden resize-none font-mono leading-relaxed"
                    />
                    <SlashMentionDropdown
                      isOpen={isSlashOpen}
                      position={slashPosition}
                      currentCategory={slashCategory}
                      searchTerm={slashSearchTerm}
                      items={slashItems}
                      selectedIndex={slashSelectedIndex}
                      onSelectCategory={handleSlashSelectCategory}
                      onSelectItem={handleSlashSelectItem}
                      onClose={handleSlashClose}
                    />
                  </div>
                </div>
              </div>
            </div>
          </ModalTabPanel>
        </div>
      </BaseModal>

      {/* Batch CSV / Quick-Starter Attendee Import Modal */}
      <BaseModal
        isOpen={isBatchModalOpen}
        onClose={() => !isBatchImporting && setIsBatchModalOpen(false)}
        size="lg"
        fixedBodyHeight="h-[min(430px,58dvh)]"
        preventClose={isBatchImporting}
        icon={<Upload className="w-4 h-4" />}
        title="선교 팀원 일괄 등록 (CSV / 명단 붙여넣기)"
        subtitle="엑셀·구글시트 명단을 복사해 붙여넣거나 기본 직책 편제를 불러올 수 있습니다."
        footerActions={
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setIsBatchModalOpen(false)}
              disabled={isBatchImporting}
              title="취소"
              aria-label="취소"
              className="w-9 h-9 rounded-[6px] bg-white hover:bg-[#F1F5F9] text-ink-secondary border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:border-line-strong transition cursor-pointer inline-flex items-center justify-center disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleBatchSubmit}
              disabled={isBatchImporting}
              title={isBatchImporting ? '등록 중...' : '명단 일괄 등록'}
              aria-label={isBatchImporting ? '등록 중...' : '명단 일괄 등록'}
              className="w-9 h-9 rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer inline-flex items-center justify-center disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {batchError && (
            <div className="px-4 py-2.5 rounded-[6px] bg-[#FEF2F2] dark:bg-status-coral-soft border border-[#FECACA] dark:border-[#FCA5A5]/50 text-[#B91C1C] dark:text-[#FCA5A5] text-[13px] font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{batchError}</span>
            </div>
          )}

          <div className="p-4 bg-elevated rounded-[6px] border border-line text-xs text-ink-secondary space-y-2">
            <p className="font-bold text-sm text-ink">
              열 순서: <code className="font-mono text-accent">성명, 역할, 소속, 직분, 연락처, 이메일</code>
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setBatchText(STARTER_ATTENDEE_CSV)}
                className="px-3 py-1.5 rounded-[4px] bg-white hover:bg-accent-soft text-accent border border-accent-soft-border dark:bg-surface dark:text-accent dark:border-accent font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>기본 선교단 편제 예시 채우기</span>
              </button>
              <input
                ref={batchFileInputRef}
                type="file"
                accept=".csv,.txt"
                onChange={handleBatchFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => batchFileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-[4px] bg-white hover:bg-[#F1F5F9] text-ink border border-line-strong dark:bg-surface dark:text-ink dark:border-line-strong font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>CSV 파일 선택</span>
              </button>
            </div>
          </div>

          <textarea
            rows={8}
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            placeholder={STARTER_ATTENDEE_CSV}
            className="w-full p-3.5 font-mono text-sm bg-surface dark:bg-elevated border border-line-strong rounded-[6px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-none focus:border-accent resize-none"
          />
        </div>
      </BaseModal>

      {/* Discard Confirmation Modal when closing dirty Attendee Modal */}
      <UnsavedChangesModal
        isOpen={showModalCloseConfirm}
        targetName="팀원 정보 입력 창 닫기"
        onStay={() => setShowModalCloseConfirm(false)}
        onDiscard={() => {
          setShowModalCloseConfirm(false);
          setIsFormModalOpen(false);
          setIsNewMode(false);
        }}
        onSaveAndProceed={async () => {
          setShowModalCloseConfirm(false);
          await handleSave();
        }}
      />

      {/* Delete Attendee Confirmation Modal (replaces window.confirm) */}
      <BaseModal
        isOpen={Boolean(deleteAttendeeTarget)}
        onClose={() => setDeleteAttendeeTarget(null)}
        size="sm"
        icon={<Trash2 className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5]" />}
        title="선교 팀원 삭제 확인"
        subtitle="명단에서 해당 팀원의 인적·배정 정보를 삭제합니다."
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setDeleteAttendeeTarget(null)}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              variant="danger"
              onClick={handleConfirmDeleteAttendee}
              icon={<Trash2 className="w-4 h-4" />}
              label="팀원 삭제 확인"
            />
          </>
        }
      >
        <p className="text-[14px] text-ink leading-relaxed">
          <strong>{deleteAttendeeTarget?.name}</strong> 팀원을 현재 프로젝트 명단에서 삭제하시겠습니까?
        </p>
      </BaseModal>

      {/* Remove Project Membership Confirmation Modal */}
      <BaseModal
        isOpen={Boolean(removeMembershipTarget)}
        onClose={() => setRemoveMembershipTarget(null)}
        size="sm"
        icon={<UserMinus className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5]" />}
        title="프로젝트 멤버십 해제 확인"
        subtitle="해당 계정의 현재 프로젝트 접근 권한을 제거합니다."
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setRemoveMembershipTarget(null)}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              variant="danger"
              onClick={handleConfirmRemoveMembership}
              icon={<UserMinus className="w-4 h-4" />}
              label="멤버십 해제 확인"
            />
          </>
        }
      >
        <p className="text-[14px] text-ink leading-relaxed">
          <strong>{removeMembershipTarget?.name}</strong> 계정을 현재 프로젝트에서 제외하시겠습니까? (계정 자체는 삭제되지 않으며 참여 코드로 재합류할 수 있습니다.)
        </p>
      </BaseModal>
    </div>
  );
}
