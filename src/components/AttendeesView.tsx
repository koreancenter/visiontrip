import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  Bed,
  Building,
  ArrowLeft,
  Tag,
  ShieldCheck,
  HeartHandshake,
  Calendar,
  AlertTriangle,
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

  // Status Badge Helper - Pure Typography with Minimalist Ink Dot
  const getStatusBadge = (status: Attendee['status']) => {
    switch (status) {
      case '참여확정':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ECEEF2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ECEEF2]" />
            참여확정
          </span>
        );
      case '현지합류':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AE]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9BA1AE]" />
            현지합류
          </span>
        );
      case '보류/취소':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#616773]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#353A47]" />
            보류/취소
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AE]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#616773]" />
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
    <div className="space-y-4">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="attendees-view-header"
        icon={Users}
        title="선교 팀원 관리"
        badge={`총 ${totalCount}명`}
        stats={
          <div className="flex items-center gap-2 text-xs text-[#9BA1AE]">
            <span>참여확정 <strong className="text-[#ECEEF2] font-mono tabular-nums">{confirmedCount}명</strong></span>
            <span className="text-[#353A47]">·</span>
            <span>훈련 이수 <strong className="text-[#ECEEF2] font-mono tabular-nums">{trainedCount}명</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-attendee"
            onClick={handleNewClick}
            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#23262F] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
            title="신규 팀원 등록"
            aria-label="신규 팀원 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Screen Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-4">
        {/* LEFT PANEL: Master List */}
        <div
          className={`w-full lg:w-[420px] lg:shrink-0 bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar: Search & Filters */}
          <div className="p-3 border-b border-[#23262F] bg-[#111215] space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#616773] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="팀원 성명, 사역 역할, 연락처 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#1C1E24] text-[#ECEEF2] placeholder-[#616773] border border-[#23262F] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
              />
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center bg-[#1C1E24] px-2 py-1 rounded-md border border-[#23262F]">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-[#ECEEF2] focus:outline-hidden cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                >
                  <option value="전체">사역 역할: 전체</option>
                  <option value="인솔목회자/팀장">인솔목회자/팀장</option>
                  <option value="총무/행정">총무/행정</option>
                  <option value="회계/재정">회계/재정</option>
                  <option value="찬양/예배">찬양/예배</option>
                  <option value="사역팀(VBS/전도)">사역팀(VBS/전도)</option>
                  <option value="미디어/기록">미디어/기록</option>
                  <option value="의료/보건">의료/보건</option>
                  <option value="통역/현지소통">통역/현지소통</option>
                  <option value="팀원/청년">팀원/청년</option>
                </select>
              </div>

              <div className="flex items-center bg-[#1C1E24] px-2 py-1 rounded-md border border-[#23262F]">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-[#ECEEF2] focus:outline-hidden cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                >
                  <option value="전체">참여 상태: 전체</option>
                  <option value="참여확정">참여확정</option>
                  <option value="현지합류">현지합류</option>
                  <option value="등록대기">등록대기</option>
                  <option value="보류/취소">보류/취소</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#9BA1AE] px-0.5">
              <span>팀원 {filteredAttendees.length}명</span>
              {isNewMode && (
                <span className="text-[#ECEEF2] font-semibold">
                  신규 등록 중
                </span>
              )}
            </div>
          </div>

          {/* Attendees Scrollable List */}
          <div className="divide-y divide-[#23262F] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredAttendees.length === 0 ? (
              <div className="p-8 text-center text-[#616773] space-y-3 flex flex-col items-center">
                <p className="text-xs font-medium">검색된 팀원이 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="p-2 rounded-md text-[#111215] bg-[#ECEEF2] hover:bg-[#252831] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 팀원 추가하기"
                  aria-label="새 팀원 추가하기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              filteredAttendees.map((att) => {
                const isSelected = !isNewMode && selectedId === att.id;
                const acc = safeAccommodations.find((a) => a?.id === att.accommodationId);

                return (
                  <div
                    key={att.id}
                    onClick={() => handleCardClick(att)}
                    className={`p-3 transition cursor-pointer select-none relative ${
                      isSelected
                        ? 'bg-[#1C1E24] border-l-2 border-[#ECEEF2]'
                        : 'hover:bg-[#1C1E24]/60 border-l-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm text-[#ECEEF2]">{att.name}</span>
                          <span className="text-xs text-[#9BA1AE] font-medium">· {att.role}</span>
                        </div>
                        <div className="text-xs text-[#9BA1AE] mt-0.5 flex items-center gap-1">
                          <span>{att.organization || '소속 미입력'}</span>
                          {att.position && <span className="text-[#616773]">· {att.position}</span>}
                        </div>
                      </div>

                      <div className="shrink-0">{getStatusBadge(att.status)}</div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#9BA1AE]">
                      <div>
                        <span className="font-mono tabular-nums">{att.phone || '연락처 없음'}</span>
                      </div>
                      {acc ? (
                        <div className="font-medium text-[#ECEEF2]">
                          <span>
                            {acc.name} {att.roomNumber ? `(${att.roomNumber})` : ''}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#616773]">숙소 미배정</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Detail View & Editor */}
        <div
          className={`flex-1 w-full bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedAttendee && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#616773] space-y-3">
              <Users className="w-12 h-12 text-[#353A47]" />
              <p className="text-sm font-medium text-[#ECEEF2]">선택된 팀원이 없습니다.</p>
              <p className="text-xs text-[#9BA1AE] max-w-xs">
                왼쪽 명단에서 팀원을 클릭하여 상세 사역 정보 및 여권/안전 사항을 확인하거나 신규 팀원을 등록하세요.
              </p>
              <button
                type="button"
                onClick={handleStartNew}
                className="p-2 text-xs font-semibold bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] rounded-lg transition cursor-pointer flex items-center justify-center"
                title="신규 팀원 등록"
                aria-label="신규 팀원 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden p-4 sm:p-5 gap-3">
              {/* Feedback Toast Banner */}
              {saveNotice && (
                <div className="shrink-0 px-3.5 py-1.5 bg-[#1C1E24] border border-[#23262F] text-[#ECEEF2] text-xs font-medium rounded-lg flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#ECEEF2] shrink-0" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {formError && (
                <div className="shrink-0 px-3.5 py-1.5 bg-[#1C1E24] border border-[#353A47] text-[#ECEEF2] text-xs font-medium rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-[#ECEEF2] shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {!isEditing && selectedAttendee ? (
                /* PREVIEW MODE */
                <>
                  <div className="shrink-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setMobileShowDetail(false)}
                        className="lg:hidden p-1.5 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition"
                        title="목록으로 돌아가기"
                        aria-label="목록으로 돌아가기"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <h2
                        id="attendee-detail-title-preview"
                        className="text-xl sm:text-2xl font-bold text-[#ECEEF2] tracking-tight leading-tight select-text truncate"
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

                  {/* Metadata Preview Bar - Zero-Pill Editorial Ribbon */}
                  <div className="shrink-0 flex items-center gap-2.5 flex-wrap text-xs bg-[#1C1E24] px-3.5 py-2.5 rounded-lg border border-[#23262F]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#ECEEF2]">
                      <Tag className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span>{selectedAttendee.role}</span>
                    </div>

                    <span className="text-[#353A47]">·</span>
                    <div>{getStatusBadge(selectedAttendee.status)}</div>

                    <span className="text-[#353A47]">·</span>
                    <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span>훈련: <strong className="text-[#ECEEF2]">{selectedAttendee.trainingStatus || '훈련이수'}</strong></span>
                    </div>

                    {(selectedAttendee.organization || selectedAttendee.position) && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                          <Building className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <span>
                            {[selectedAttendee.organization, selectedAttendee.position].filter(Boolean).join(' · ')}
                          </span>
                        </div>
                      </>
                    )}

                    {selectedAttendee.phone && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                          <Phone className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <a href={`tel:${selectedAttendee.phone}`} className="hover:text-[#ECEEF2] hover:underline font-mono tabular-nums">
                            {selectedAttendee.phone}
                          </a>
                        </div>
                      </>
                    )}

                    {selectedAttendee.email && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                          <Mail className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <a href={`mailto:${selectedAttendee.email}`} className="hover:text-[#ECEEF2] hover:underline">
                            {selectedAttendee.email}
                          </a>
                        </div>
                      </>
                    )}

                    {selectedAttendee.passportExpiry && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                          <Calendar className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <span>여권만료: <strong className="font-mono tabular-nums font-medium text-[#ECEEF2]">{selectedAttendee.passportExpiry}</strong></span>
                        </div>
                      </>
                    )}

                    {selectedAttendee.emergencyContact && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                          <HeartHandshake className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <span>비상연락: {selectedAttendee.emergencyContact}</span>
                        </div>
                      </>
                    )}

                    {selectedAttendee.accommodationId && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#ECEEF2]">
                          <Bed className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <span>
                            {safeAccommodations.find((a) => a?.id === selectedAttendee.accommodationId)?.name || '숙소 배정'}
                            {selectedAttendee.roomNumber ? ` (${selectedAttendee.roomNumber})` : ''}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Dietary / Medical warning if present */}
                  {selectedAttendee.dietaryReq && (
                    <div className="shrink-0 px-3 py-1.5 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#9BA1AE] shrink-0" />
                      <span><strong>식단/건강 유의사항:</strong> {selectedAttendee.dietaryReq}</span>
                    </div>
                  )}

                  {/* Markdown Notes Preview */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar p-4 bg-[#111215] rounded-lg border border-[#23262F]">
                    <h3 className="text-xs font-bold text-[#9BA1AE] mb-2 uppercase tracking-wider">
                      사역 메모 & 개인 기도제목
                    </h3>
                    {selectedAttendee.notes ? (
                      <MarkdownContentRenderer
                        content={selectedAttendee.notes}
                        onToggleCheckItem={handleToggleCheckItem}
                      />
                    ) : (
                      <p className="text-xs text-[#616773] italic">등록된 사역 메모 또는 기도제목이 없습니다.</p>
                    )}
                  </div>
                </>
              ) : (
                /* EDIT / CREATE MODE */
                <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-hidden gap-3">
                  <div className="shrink-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (isNewMode) setSelectedId(null);
                          setIsEditing(false);
                          setIsNewMode(false);
                          setMobileShowDetail(false);
                        }}
                        className="lg:hidden p-1.5 rounded-lg text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition"
                        title="취소하고 돌아가기"
                        aria-label="취소하고 돌아가기"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <h2 className="text-xl sm:text-2xl font-bold text-[#ECEEF2] tracking-tight truncate">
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 bg-[#111215] border border-[#23262F] rounded-lg text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">성명 *</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="팀원 성명"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사역 R&R 구분</label>
                      <select
                        value={formRole}
                        onChange={(e) => setFormRole(e.target.value as Attendee['role'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="인솔목회자/팀장">인솔목회자/팀장</option>
                        <option value="총무/행정">총무/행정</option>
                        <option value="회계/재정">회계/재정</option>
                        <option value="찬양/예배">찬양/예배</option>
                        <option value="사역팀(VBS/전도)">사역팀(VBS/전도)</option>
                        <option value="미디어/기록">미디어/기록</option>
                        <option value="의료/보건">의료/보건</option>
                        <option value="통역/현지소통">통역/현지소통</option>
                        <option value="팀원/청년">팀원/청년</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">소속 교회/부서</label>
                      <input
                        type="text"
                        value={formOrg}
                        onChange={(e) => setFormOrg(e.target.value)}
                        placeholder="예: 비전교회 청년부"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">직분/직책</label>
                      <input
                        type="text"
                        value={formPos}
                        onChange={(e) => setFormPos(e.target.value)}
                        placeholder="예: 목사, 전도사, 리더, 부원"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">참여 상태</label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as Attendee['status'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="참여확정">참여확정</option>
                        <option value="현지합류">현지합류</option>
                        <option value="등록대기">등록대기</option>
                        <option value="보류/취소">보류/취소</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사전 훈련 상태</label>
                      <select
                        value={formTrainingStatus}
                        onChange={(e) => setFormTrainingStatus(e.target.value as Attendee['trainingStatus'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="훈련이수">훈련이수</option>
                        <option value="훈련중">훈련중</option>
                        <option value="미이수">미이수</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">연락처</label>
                      <input
                        type="tel"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="010-0000-0000"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">이메일</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">여권 만료일</label>
                      <input
                        type="date"
                        value={formPassportExpiry}
                        onChange={(e) => setFormPassportExpiry(e.target.value)}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">국내 비상연락망 (보호자)</label>
                      <input
                        type="text"
                        value={formEmergencyContact}
                        onChange={(e) => setFormEmergencyContact(e.target.value)}
                        placeholder="예: 모친 (010-1234-5678)"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">배정 숙소</label>
                      <select
                        value={formAccId}
                        onChange={(e) => setFormAccId(e.target.value)}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="">미배정</option>
                        {accommodations.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} ({acc.roomType})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">배정 호실</label>
                      <input
                        type="text"
                        value={formRoomNum}
                        onChange={(e) => setFormRoomNum(e.target.value)}
                        placeholder="예: 102호, 201호"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-4">
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">식단/알레르기/상비약 유의사항</label>
                      <input
                        type="text"
                        value={formDietary}
                        onChange={(e) => setFormDietary(e.target.value)}
                        placeholder="예: 땅콩 알레르기, 복용 약물(비염약), 특별 주의사항"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>
                  </div>

                  {/* Markdown Notes Editor */}
                  <div className="flex-1 flex flex-col min-h-[180px] border border-[#23262F] rounded-lg overflow-hidden bg-[#16181D]">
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
                        placeholder={`사역 준비 메모 및 개인 기도제목을 자유롭게 입력하세요.\n💡 문장 첫머리에 '/' 입력 시 숙소, 사역지 연계 가능\n예시:\n### 사역 담당\n- [ ] VBS 복음 팔찌 50세트 챙기기\n- [ ] 주일 찬양 기타 반주 준비\n> 기도제목: 현지 아이들과 언어의 장벽을 넘어 사랑으로 소통하도록`}
                        className="w-full h-full p-3 text-xs bg-[#16181D] text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden resize-none font-mono leading-relaxed"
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
