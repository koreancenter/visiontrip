import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import {
  Users,
  Plus,
  Search,
  ArrowLeft,
  Check,
  AlertCircle,
} from 'lucide-react';
import { Attendee, Accommodation } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { MarkdownContentRenderer } from './markdown/MarkdownContentRenderer';
import { MarkdownToolbar } from './markdown/MarkdownToolbar';
import { SlashMentionDropdown } from './SlashMentionDropdown';
import { useSlashMention } from '../hooks/useSlashMention';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { useCamouflage } from '../context/CamouflageContext';

interface AttendeesViewProps {
  attendees: Attendee[];
  accommodations: Accommodation[];
  onAddAttendee: (attendee: Partial<Attendee>) => Promise<void>;
  onUpdateAttendee: (id: string, attendee: Partial<Attendee>) => Promise<void>;
  onDeleteAttendee: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
}

export function AttendeesView({
  attendees = [],
  accommodations = [],
  onAddAttendee,
  onUpdateAttendee,
  onDeleteAttendee,
  onDirtyChange,
}: AttendeesViewProps) {
  const { mask } = useCamouflage();
  const safeAttendees = Array.isArray(attendees) ? attendees : [];
  const safeAccommodations = Array.isArray(accommodations) ? accommodations : [];

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('전체');
  const [statusFilter, setStatusFilter] = useState('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Detail Form States
  const [formName, setFormName] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formPos, setFormPos] = useState('');
  const [formRole, setFormRole] = useState<Attendee['role']>('팀원/청년');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formStatus, setFormStatus] = useState<Attendee['status']>('참여확정');
  const [formAccId, setFormAccId] = useState('');
  const [formRoomNum, setFormRoomNum] = useState('');
  const [formDietary, setFormDietary] = useState('');
  const [formPassportExpiry, setFormPassportExpiry] = useState('');
  const [formEmergencyContact, setFormEmergencyContact] = useState('');
  const [formTrainingStatus, setFormTrainingStatus] = useState<Attendee['trainingStatus']>('훈련이수');
  const [formNotes, setFormNotes] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  // Filtering
  const filteredAttendees = useMemo(() => {
    return safeAttendees.filter((att) => {
      if (!att) return false;
      const matchesSearch =
        (att.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (att.organization || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (att.phone || '').includes(searchTerm) ||
        (att.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (att.position && att.position.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesRole = roleFilter === '전체' || att.role === roleFilter;
      const matchesStatus = statusFilter === '전체' || att.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [safeAttendees, searchTerm, roleFilter, statusFilter]);

  // Selected attendee object
  const selectedAttendee = useMemo(() => {
    return safeAttendees.find((a) => a?.id === selectedId) || null;
  }, [safeAttendees, selectedId]);

  const [isEditing, setIsEditing] = useState(false);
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

  // Default selection to first item if none selected and not in new mode
  useEffect(() => {
    if (!isNewMode && filteredAttendees.length > 0) {
      if (!selectedId || !filteredAttendees.some((a) => a.id === selectedId)) {
        loadAttendee(filteredAttendees[0]);
      }
    } else if (!isNewMode && filteredAttendees.length === 0) {
      setSelectedId(null);
    }
  }, [filteredAttendees, isNewMode, selectedId]);

  const loadAttendee = (att: Attendee) => {
    setIsNewMode(false);
    setIsEditing(false);
    setSelectedId(att.id);
    setFormName(att.name);
    setFormOrg(att.organization);
    setFormPos(att.position);
    setFormRole(att.role);
    setFormPhone(att.phone);
    setFormEmail(att.email);
    setFormStatus(att.status);
    setFormAccId(att.accommodationId || '');
    setFormRoomNum(att.roomNumber || '');
    setFormDietary(att.dietaryReq || '');
    setFormPassportExpiry(att.passportExpiry || '');
    setFormEmergencyContact(att.emergencyContact || '');
    setFormTrainingStatus(att.trainingStatus || '훈련이수');
    setFormNotes(att.notes || '');
    setFormError('');
  };

  const handleStartNew = () => {
    setIsNewMode(true);
    setIsEditing(true);
    setSelectedId(null);
    setFormName('');
    setFormOrg('비전교회 청년선교위원회');
    setFormPos('청년 팀원');
    setFormRole('팀원/청년');
    setFormPhone('');
    setFormEmail('');
    setFormStatus('참여확정');
    setFormAccId('');
    setFormRoomNum('');
    setFormDietary('');
    setFormPassportExpiry('');
    setFormEmergencyContact('');
    setFormTrainingStatus('훈련이수');
    setFormNotes('');
    setFormError('');
    setMobileShowDetail(true);
  };

  const handleSelectAttendee = (att: Attendee) => {
    loadAttendee(att);
    setMobileShowDetail(true);
  };

  // Check unsaved changes (dirty state)
  const isDirty = useMemo(() => {
    if (isNewMode) {
      return Boolean(
        formName.trim() ||
        formOrg.trim() ||
        formPhone.trim() ||
        formEmail.trim() ||
        formDietary.trim() ||
        formNotes.trim()
      );
    }
    if (!isEditing || !selectedAttendee) return false;
    return (
      formName !== (selectedAttendee.name || '') ||
      formOrg !== (selectedAttendee.organization || '') ||
      formPos !== (selectedAttendee.position || '') ||
      formRole !== selectedAttendee.role ||
      formPhone !== (selectedAttendee.phone || '') ||
      formEmail !== (selectedAttendee.email || '') ||
      formStatus !== selectedAttendee.status ||
      formAccId !== (selectedAttendee.accommodationId || '') ||
      formRoomNum !== (selectedAttendee.roomNumber || '') ||
      formDietary !== (selectedAttendee.dietaryReq || '') ||
      formPassportExpiry !== (selectedAttendee.passportExpiry || '') ||
      formEmergencyContact !== (selectedAttendee.emergencyContact || '') ||
      formTrainingStatus !== (selectedAttendee.trainingStatus || '훈련이수') ||
      formNotes !== (selectedAttendee.notes || '')
    );
  }, [
    isNewMode,
    isEditing,
    selectedAttendee,
    formName,
    formOrg,
    formPos,
    formRole,
    formPhone,
    formEmail,
    formStatus,
    formAccId,
    formRoomNum,
    formDietary,
    formPassportExpiry,
    formEmergencyContact,
    formTrainingStatus,
    formNotes,
  ]);

  // Sync isDirty with parent component
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  // Navigation Interception State
  const [pendingNav, setPendingNav] = useState<{
    type: 'select' | 'new';
    attendee?: Attendee;
    name: string;
  } | null>(null);

  const handleCardClick = (att: Attendee) => {
    if (!isNewMode && att.id === selectedId) {
      setMobileShowDetail(true);
      return;
    }
    if (isDirty) {
      setPendingNav({
        type: 'select',
        attendee: att,
        name: `'${att.name}' 팀원`,
      });
    } else {
      handleSelectAttendee(att);
    }
  };

  const handleNewClick = () => {
    if (isNewMode) return;
    if (isDirty) {
      setPendingNav({
        type: 'new',
        name: '신규 팀원 등록',
      });
    } else {
      handleStartNew();
    }
  };

  const handleConfirmDiscard = () => {
    if (!pendingNav) return;
    if (pendingNav.type === 'select' && pendingNav.attendee) {
      handleSelectAttendee(pendingNav.attendee);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const handleSaveAndProceed = async () => {
    if (!pendingNav) return;
    await handleSave();
    if (pendingNav.type === 'select' && pendingNav.attendee) {
      handleSelectAttendee(pendingNav.attendee);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const handleToggleCheckItem = async (lineIndex: number) => {
    if (!selectedAttendee) return;
    const currentNotes = formNotes || selectedAttendee.notes || '';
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
    setFormNotes(updatedNotes);
    await onUpdateAttendee(selectedAttendee.id, { notes: updatedNotes });
  };

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  // Immediate Save Handler
  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setFormError('팀원 성명을 입력해주세요.');
      return;
    }

    try {
      setIsSaving(true);
      setFormError('');
      const data: Partial<Attendee> = {
        name: formName.trim(),
        organization: formOrg.trim(),
        position: formPos.trim(),
        role: formRole,
        phone: formPhone.trim(),
        email: formEmail.trim(),
        status: formStatus,
        accommodationId: formAccId || undefined,
        roomNumber: formRoomNum.trim() || undefined,
        dietaryReq: formDietary.trim() || undefined,
        passportExpiry: formPassportExpiry.trim() || undefined,
        emergencyContact: formEmergencyContact.trim() || undefined,
        trainingStatus: formTrainingStatus || '훈련이수',
        notes: formNotes.trim() || undefined,
      };

      if (isNewMode) {
        await onAddAttendee(data);
        showNotification(`'${formName}' 팀원이 성공적으로 등록되었습니다.`);
        setIsNewMode(false);
        setIsEditing(false);
      } else if (selectedId) {
        await onUpdateAttendee(selectedId, data);
        showNotification(`'${formName}' 팀원 상세 정보가 저장되었습니다.`);
        setIsEditing(false);
      }
    } catch (err: any) {
      setFormError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Handler
  const handleDelete = async () => {
    if (!selectedAttendee) return;
    if (window.confirm(`'${selectedAttendee.name}' 팀원을 명단에서 삭제하시겠습니까?`)) {
      await onDeleteAttendee(selectedAttendee.id);
      showNotification(`'${selectedAttendee.name}' 팀원이 삭제되었습니다.`);
      setSelectedId(null);
      setMobileShowDetail(false);
    }
  };

  // Status Badge Helper - Modern Mission Workspace / Field Dark Typography
  const getStatusBadge = (status: Attendee['status'], inverted = false) => {
    switch (status) {
      case '참여확정':
        return (
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${inverted ? 'text-[#B45309] dark:text-[#E2C38B]' : 'text-[#15803D] dark:text-[#6EE7B7]'}`}>
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-[#B45309] dark:bg-[#E2C38B]' : 'bg-[#15803D] dark:bg-[#6EE7B7]'}`} />
            참여확정
          </span>
        );
      case '현지합류':
        return (
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${inverted ? 'text-[#B45309] dark:text-[#E2C38B]' : 'text-[#1E3A8A] dark:text-[#93C5FD]'}`}>
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-[#B45309] dark:bg-[#E2C38B]' : 'bg-[#1E3A8A] dark:bg-[#93C5FD]'}`} />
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
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#64748B] dark:text-[#948E82]">
            <span className="w-2 h-2 rounded-full bg-[#64748B] dark:bg-[#948E82]" />
            등록대기
          </span>
        );
    }
  };

  // Summary Metrics
  const totalCount = attendees.length;
  const confirmedCount = attendees.filter((a) => a.status === '참여확정' || a.status === '현지합류').length;
  const trainedCount = attendees.filter((a) => a.trainingStatus === '훈련이수').length;

  return (
    <div className="space-y-8 text-[#0F172A] dark:text-[#F7F4ED]">
      {/* Modern Mission Workspace Unified Header */}
      <ViewHeader
        id="attendees-view-header"
        icon={Users}
        title={mask('선교 팀원 관리')}
        badge={`총 ${totalCount}명`}
        stats={
          <div className="flex items-center gap-2 text-[14px] text-[#475569] dark:text-[#C7C1B5]">
            <span>참여확정 <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold font-mono tabular-nums">{confirmedCount}명</strong></span>
            <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/25">·</span>
            <span>훈련 이수 <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold font-mono tabular-nums">{trainedCount}명</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-attendee"
            onClick={handleNewClick}
            className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center"
            title="신규 팀원 등록"
            aria-label="신규 팀원 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Screen Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* LEFT PANEL: Master List */}
        <div
          className={`w-full lg:w-[360px] lg:shrink-0 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] shadow-xs dark:shadow-none flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar: Search & Filters */}
          <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#948E82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={mask('팀원 성명, 사역 역할, 연락처 검색...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <div className="flex items-center bg-white dark:bg-[#302422] px-2.5 py-2 border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px]">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역 역할')}: 전체</option>
                  <option value="인솔목회자/팀장" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('인솔목회자/팀장')}</option>
                  <option value="총무/행정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">총무/행정</option>
                  <option value="회계/재정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">회계/재정</option>
                  <option value="찬양/예배" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('찬양/예배')}</option>
                  <option value="사역팀(VBS/전도)" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역팀(VBS/전도)')}</option>
                  <option value="미디어/기록" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미디어/기록</option>
                  <option value="의료/보건" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">의료/보건</option>
                  <option value="통역/현지소통" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">통역/현지소통</option>
                  <option value="팀원/청년" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">팀원/청년</option>
                </select>
              </div>

              <div className="flex items-center bg-white dark:bg-[#302422] px-2.5 py-2 border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px]">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">참여 상태: 전체</option>
                  <option value="참여확정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">참여확정</option>
                  <option value="현지합류" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">현지합류</option>
                  <option value="등록대기" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">등록대기</option>
                  <option value="보류/취소" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">보류/취소</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-[13px] font-semibold text-[#475569] dark:text-[#C7C1B5] px-0.5">
              <span>팀원 <strong className="text-[#0F172A] dark:text-[#F7F4ED] tabular-nums">{filteredAttendees.length}</strong>명</span>
              {isNewMode && (
                <span className="bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#E2C38B]/20 dark:text-[#E2C38B] px-2.5 py-0.5 rounded-[4px] text-[13px] font-bold border dark:border-[#E2C38B]/50">
                  신규 등록 중
                </span>
              )}
            </div>
          </div>

          {/* Attendees Scrollable List */}
          <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 max-h-[calc(100vh-280px)] min-h-[440px] overflow-y-auto custom-scrollbar">
            {filteredAttendees.length === 0 ? (
              <div className="p-10 text-center text-[#64748B] dark:text-[#948E82] space-y-3 flex flex-col items-center">
                <p className="text-[15px] font-medium">검색된 팀원이 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 팀원 추가하기"
                  aria-label="새 팀원 추가하기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              filteredAttendees.map((att) => {
                const isSelected = !isNewMode && selectedId === att.id;

                return (
                  <div
                    key={att.id}
                    onClick={() => handleCardClick(att)}
                    className={`px-4 py-3.5 min-h-[54px] text-left transition cursor-pointer select-none flex items-center ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] font-bold ring-1 ring-inset ring-[#1B4332]/25 dark:ring-[#E2C38B]/30'
                        : 'bg-transparent hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 text-[#0F172A] dark:text-[#F7F4ED]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-extrabold text-[15px] truncate text-[#0F172A] dark:text-[#F7F4ED]">
                          {att.name}
                        </span>
                        <span className="text-[13px] font-medium truncate text-[#475569] dark:text-[#C7C1B5]">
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

        {/* RIGHT PANEL: Detail View & Editor */}
        <div
          className={`flex-1 w-full bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] shadow-xs dark:shadow-none flex flex-col overflow-hidden min-h-[580px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedAttendee && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-[#475569] dark:text-[#C7C1B5] space-y-4">
              <Users className="w-12 h-12 text-[#1B4332] dark:text-[#E2C38B]" />
              <p className="text-[20px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">선택된 팀원이 없습니다.</p>
              <p className="text-[15px] text-[#64748B] dark:text-[#948E82] max-w-sm leading-relaxed">
                왼쪽 명단에서 팀원을 클릭하여 상세 사역 정보 및 여권/안전 사항을 확인하거나 신규 팀원을 등록하세요.
              </p>
              <button
                type="button"
                onClick={handleStartNew}
                className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer flex items-center justify-center"
                title="신규 팀원 등록"
                aria-label="신규 팀원 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden p-6 gap-6">
              {/* Feedback Toast Banner */}
              {saveNotice && (
                <div className="shrink-0 px-4 py-3 rounded-[4px] bg-[#ECFDF5] dark:bg-[#2B2519] border border-[#A7F3D0] dark:border-[#E2C38B]/50 text-[#1B4332] dark:text-[#F7F4ED] text-[14px] font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#15803D] dark:text-[#E2C38B] shrink-0" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {formError && (
                <div className="shrink-0 px-4 py-3 rounded-[4px] bg-[#FEF2F2] dark:bg-[#2D1919] border border-[#FECACA] dark:border-[#FCA5A5]/50 text-[#B91C1C] dark:text-[#FCA5A5] text-[14px] font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {!isEditing && selectedAttendee ? (
                /* PREVIEW MODE */
                <>
                  <div className="shrink-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setMobileShowDetail(false)}
                        className="lg:hidden w-8 h-8 text-[#0F172A] dark:text-[#F7F4ED] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] flex items-center justify-center transition cursor-pointer"
                        title="목록으로 돌아가기"
                        aria-label="목록으로 돌아가기"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <h2
                        id="attendee-detail-title-preview"
                        className="text-[20px] sm:text-[24px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight leading-tight select-text truncate"
                        title={selectedAttendee.name}
                      >
                        {selectedAttendee.name}
                      </h2>
                    </div>

                    <UniversalActionGroup
                      mode="view"
                      onToggleMode={() => setIsEditing(true)}
                      editModeLabel="수정"
                      onDelete={handleDelete}
                      deleteLabel="삭제"
                      deleteTitle="팀원 삭제"
                    />
                  </div>

                  {/* Structured Metadata Grid */}
                  <div className="shrink-0 bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 space-y-4">
                    {/* Top Row: Role, Organization & Status */}
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 pb-3.5 flex-wrap gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-[#1B4332] dark:text-[#E2C38B] font-extrabold text-[15px]">{mask(selectedAttendee.role)}</span>
                        {(selectedAttendee.organization || selectedAttendee.position) && (
                          <>
                            <span className="text-[#64748B] dark:text-[#948E82]">·</span>
                            <span className="text-[15px] text-[#475569] dark:text-[#C7C1B5] font-medium">
                              {[mask(selectedAttendee.organization), mask(selectedAttendee.position)].filter(Boolean).join(' · ')}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-semibold">
                          훈련: <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{selectedAttendee.trainingStatus || '훈련이수'}</strong>
                        </span>
                        {getStatusBadge(selectedAttendee.status)}
                      </div>
                    </div>

                    {/* 4-Column Metadata Matrix */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-[15px]">
                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">연락처</span>
                        {selectedAttendee.phone ? (
                          <a href={`tel:${selectedAttendee.phone}`} className="font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED] hover:text-[#1B4332] dark:hover:text-[#E2C38B] hover:underline font-bold text-[15px] mt-1 inline-block">
                            {selectedAttendee.phone}
                          </a>
                        ) : (
                          <span className="text-[#64748B] dark:text-[#948E82] text-[15px] mt-1 inline-block">-</span>
                        )}
                      </div>

                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">이메일</span>
                        {selectedAttendee.email ? (
                          <a href={`mailto:${selectedAttendee.email}`} className="text-[#0F172A] dark:text-[#F7F4ED] hover:text-[#1B4332] dark:hover:text-[#E2C38B] hover:underline truncate block text-[15px] mt-1 font-semibold" title={selectedAttendee.email}>
                            {selectedAttendee.email}
                          </a>
                        ) : (
                          <span className="text-[#64748B] dark:text-[#948E82] text-[15px] mt-1 inline-block">-</span>
                        )}
                      </div>

                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">여권 만료일</span>
                        <span className="font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED] text-[15px] mt-1 inline-block font-bold">
                          {selectedAttendee.passportExpiry || '-'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">배정 숙소</span>
                        <span className="text-[#0F172A] dark:text-[#F7F4ED] text-[15px] mt-1 font-bold truncate block" title={safeAccommodations.find((a) => a?.id === selectedAttendee.accommodationId)?.name}>
                          {safeAccommodations.find((a) => a?.id === selectedAttendee.accommodationId)?.name || '미배정'}
                          {selectedAttendee.roomNumber ? ` (${selectedAttendee.roomNumber})` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Emergency Contact & Dietary/Health */}
                    {(selectedAttendee.emergencyContact || selectedAttendee.dietaryReq) && (
                      <div className="pt-3.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex flex-wrap items-center gap-5 text-[15px] text-[#475569] dark:text-[#C7C1B5]">
                        {selectedAttendee.emergencyContact && (
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-[#64748B] dark:text-[#948E82]">비상연락:</span>
                            <span className="text-[#0F172A] dark:text-[#F7F4ED] font-bold font-mono tabular-nums">{selectedAttendee.emergencyContact}</span>
                          </div>
                        )}
                        {selectedAttendee.dietaryReq && (
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-[#64748B] dark:text-[#948E82]">식단/건강 유의:</span>
                            <span className="text-[#B45309] dark:text-[#FCD34D] font-bold">{selectedAttendee.dietaryReq}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Markdown Notes Preview */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-[#F8FAFC] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[6px]">
                    <h3 className="text-[13px] font-extrabold text-[#64748B] dark:text-[#948E82] mb-3 uppercase tracking-wider">
                      {mask('사역 메모 & 개인 기도제목')}
                    </h3>
                    {selectedAttendee.notes ? (
                      <MarkdownContentRenderer
                        content={selectedAttendee.notes}
                        onToggleCheckItem={handleToggleCheckItem}
                      />
                    ) : (
                      <p className="text-[15px] text-[#64748B] dark:text-[#948E82] italic">{mask('등록된 사역 메모 또는 기도제목이 없습니다.')}</p>
                    )}
                  </div>
                </>
              ) : (
                /* EDIT / CREATE MODE */
                <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-hidden gap-4">
                  <div className="shrink-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (isNewMode) setSelectedId(null);
                          setIsEditing(false);
                          setIsNewMode(false);
                          setMobileShowDetail(false);
                        }}
                        className="lg:hidden w-8 h-8 text-[#0F172A] dark:text-[#F7F4ED] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] flex items-center justify-center transition cursor-pointer"
                        title="취소하고 돌아가기"
                        aria-label="취소하고 돌아가기"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight truncate">
                        {isNewMode ? '신규 팀원 등록' : `'${formName}' 팀원 정보 수정`}
                      </h2>
                    </div>

                    <UniversalActionGroup
                      mode="edit"
                      onToggleMode={() => {
                        if (isNewMode) {
                          setIsNewMode(false);
                          setSelectedId(null);
                        }
                        setIsEditing(false);
                      }}
                      onSave={handleSave}
                      isSaving={isSaving}
                      saveLabel="저장"
                    />
                  </div>

                  {/* Form Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-[#F8FAFC] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[6px] text-[15px]">
                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">성명 *</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="팀원 성명"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('사역 R&R 구분')}</label>
                      <select
                        value={formRole}
                        onChange={(e) => setFormRole(e.target.value as Attendee['role'])}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                      >
                        <option value="인솔목회자/팀장" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('인솔목회자/팀장')}</option>
                        <option value="총무/행정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">총무/행정</option>
                        <option value="회계/재정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">회계/재정</option>
                        <option value="찬양/예배" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('찬양/예배')}</option>
                        <option value="사역팀(VBS/전도)" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역팀(VBS/전도)')}</option>
                        <option value="미디어/기록" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미디어/기록</option>
                        <option value="의료/보건" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">의료/보건</option>
                        <option value="통역/현지소통" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">통역/현지소통</option>
                        <option value="팀원/청년" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">팀원/청년</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('소속 교회/부서')}</label>
                      <input
                        type="text"
                        value={formOrg}
                        onChange={(e) => setFormOrg(e.target.value)}
                        placeholder={mask('예: 비전교회 청년부')}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">직분/직책</label>
                      <input
                        type="text"
                        value={formPos}
                        onChange={(e) => setFormPos(e.target.value)}
                        placeholder={mask('예: 목사, 전도사, 리더, 부원')}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">참여 상태</label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as Attendee['status'])}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                      >
                        <option value="참여확정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">참여확정</option>
                        <option value="현지합류" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">현지합류</option>
                        <option value="등록대기" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">등록대기</option>
                        <option value="보류/취소" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">보류/취소</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">사전 훈련 상태</label>
                      <select
                        value={formTrainingStatus}
                        onChange={(e) => setFormTrainingStatus(e.target.value as Attendee['trainingStatus'])}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                      >
                        <option value="훈련이수" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">훈련이수</option>
                        <option value="훈련중" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">훈련중</option>
                        <option value="미이수" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미이수</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">연락처</label>
                      <input
                        type="tel"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="010-0000-0000"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] font-mono tabular-nums focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">이메일</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">여권 만료일</label>
                      <input
                        type="date"
                        value={formPassportExpiry}
                        onChange={(e) => setFormPassportExpiry(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">국내 비상연락망 (보호자)</label>
                      <input
                        type="text"
                        value={formEmergencyContact}
                        onChange={(e) => setFormEmergencyContact(e.target.value)}
                        placeholder="예: 모친 (010-1234-5678)"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">배정 숙소</label>
                      <select
                        value={formAccId}
                        onChange={(e) => setFormAccId(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                      >
                        <option value="" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미배정</option>
                        {accommodations.map((acc) => (
                          <option key={acc.id} value={acc.id} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">
                            {acc.name} ({acc.roomType})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">배정 호실</label>
                      <input
                        type="text"
                        value={formRoomNum}
                        onChange={(e) => setFormRoomNum(e.target.value)}
                        placeholder="예: 102호, 201호"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-4">
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">식단/알레르기/상비약 유의사항</label>
                      <input
                        type="text"
                        value={formDietary}
                        onChange={(e) => setFormDietary(e.target.value)}
                        placeholder="예: 땅콩 알레르기, 복용 약물(비염약), 특별 주의사항"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>
                  </div>

                  {/* Markdown Notes Editor */}
                  <div className="flex-1 flex flex-col min-h-[200px] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[6px] overflow-hidden bg-white dark:bg-[#211715]">
                    <MarkdownToolbar
                      textareaRef={textareaRef}
                      content={formNotes}
                      setContent={setFormNotes}
                    />
                    <div className="relative flex-1">
                      <textarea
                        ref={textareaRef}
                        value={formNotes}
                        onChange={(e) => {
                          setFormNotes(e.target.value);
                          handleSlashCheckTrigger();
                        }}
                        onKeyDown={handleSlashKeyDown}
                        placeholder={mask(`사역 준비 메모 및 개인 기도제목을 자유롭게 입력하세요.\n💡 문장 첫머리에 '/' 입력 시 숙소, 사역지 연계 가능\n예시:\n### 사역 담당\n- [ ] VBS 복음 팔찌 50세트 챙기기\n- [ ] 주일 찬양 기타 반주 준비\n> 기도제목: 현지 아이들과 언어의 벽을 넘어 사랑으로 소통하도록`)}
                        className="w-full h-full p-5 text-[15px] bg-white dark:bg-[#211715] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] focus:outline-hidden resize-none font-mono leading-relaxed"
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
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Discard Confirmation Modal */}
      <UnsavedChangesModal
        isOpen={Boolean(pendingNav)}
        targetName={pendingNav?.name || '항목'}
        onStay={() => setPendingNav(null)}
        onDiscard={handleConfirmDiscard}
        onSaveAndProceed={handleSaveAndProceed}
      />
    </div>
  );
}
