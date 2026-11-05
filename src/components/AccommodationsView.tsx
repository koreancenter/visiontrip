import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import {
  Bed,
  Plus,
  MapPin,
  Phone,
  Calendar,
  Users,
  Search,
  Filter,
  Check,
  AlertCircle,
  DollarSign,
  ArrowLeft,
  UserCheck,
  X,
} from 'lucide-react';
import { Accommodation, Attendee } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { MarkdownContentRenderer } from './markdown/MarkdownContentRenderer';
import { MarkdownToolbar } from './markdown/MarkdownToolbar';
import { SlashMentionDropdown } from './SlashMentionDropdown';
import { useSlashMention } from '../hooks/useSlashMention';
import { UnsavedChangesModal } from './UnsavedChangesModal';

interface AccommodationsViewProps {
  accommodations: Accommodation[];
  attendees: Attendee[];
  onAddAccommodation: (acc: Partial<Accommodation>) => Promise<void>;
  onUpdateAccommodation: (id: string, acc: Partial<Accommodation>) => Promise<void>;
  onDeleteAccommodation: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
}

export function AccommodationsView({
  accommodations = [],
  attendees = [],
  onAddAccommodation,
  onUpdateAccommodation,
  onDeleteAccommodation,
  onDirtyChange,
}: AccommodationsViewProps) {
  const safeAccs = Array.isArray(accommodations) ? accommodations : [];
  const safeAttendees = Array.isArray(attendees) ? attendees : [];

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formRoomType, setFormRoomType] = useState('디럭스 트윈');
  const [formRoomNumber, setFormRoomNumber] = useState('');
  const [formCapacity, setFormCapacity] = useState<number>(2);
  const [formCheckIn, setFormCheckIn] = useState('2026-09-15');
  const [formCheckOut, setFormCheckOut] = useState('2026-09-18');
  const [formContact, setFormContact] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formCostPerNight, setFormCostPerNight] = useState<number>(200000);
  const [formStatus, setFormStatus] = useState<Accommodation['status']>('배정여유');
  const [formNotes, setFormNotes] = useState('');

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
    attendees: safeAttendees,
    accommodations: safeAccs,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Filtering
  const filteredAccommodations = useMemo(() => {
    return safeAccs.filter((acc) => {
      if (!acc) return false;
      const matchesSearch =
        (acc.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (acc.roomType || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (acc.roomNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (acc.address || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (acc.contact || '').includes(searchTerm);

      const matchesStatus = statusFilter === '전체' || acc.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [safeAccs, searchTerm, statusFilter]);

  // Selected item
  const selectedAcc = useMemo(() => {
    return safeAccs.find((a) => a?.id === selectedId) || null;
  }, [safeAccs, selectedId]);

  // Assigned attendees for selected accommodation
  const assignedAttendees = useMemo(() => {
    if (!selectedAcc) return [];
    return safeAttendees.filter(
      (att) =>
        att &&
        (att.accommodationId === selectedAcc.id ||
          (selectedAcc.assignedAttendeeIds && selectedAcc.assignedAttendeeIds.includes(att.id)))
    );
  }, [safeAttendees, selectedAcc]);

  // Auto-select first item
  useEffect(() => {
    if (!isNewMode && filteredAccommodations.length > 0) {
      if (!selectedId || !filteredAccommodations.some((a) => a.id === selectedId)) {
        loadAccommodation(filteredAccommodations[0]);
      }
    } else if (!isNewMode && filteredAccommodations.length === 0) {
      setSelectedId(null);
    }
  }, [filteredAccommodations, isNewMode, selectedId]);

  const loadAccommodation = (acc: Accommodation) => {
    setIsNewMode(false);
    setIsEditing(false);
    setSelectedId(acc.id);
    setFormName(acc.name);
    setFormRoomType(acc.roomType);
    setFormRoomNumber(acc.roomNumber);
    setFormCapacity(acc.capacity);
    setFormCheckIn(acc.checkIn);
    setFormCheckOut(acc.checkOut);
    setFormContact(acc.contact);
    setFormAddress(acc.address);
    setFormCostPerNight(acc.costPerNight || 0);
    setFormStatus(acc.status);
    setFormNotes(acc.notes || '');
    setError('');
  };

  const handleStartNew = () => {
    setIsNewMode(true);
    setIsEditing(true);
    setSelectedId(null);
    setFormName('');
    setFormRoomType('디럭스 트윈');
    setFormRoomNumber('');
    setFormCapacity(2);
    setFormCheckIn('2026-09-15');
    setFormCheckOut('2026-09-18');
    setFormContact('');
    setFormAddress('');
    setFormCostPerNight(150000);
    setFormStatus('배정여유');
    setFormNotes('### 숙소 안내 및 배정 메모\n- [ ] 룸 키 수령 및 전달\n- [ ] 조식 및 와이파이 안내문 부착');
    setError('');
    setMobileShowDetail(true);
  };

  const handleSelectAcc = (acc: Accommodation) => {
    loadAccommodation(acc);
    setMobileShowDetail(true);
  };

  // Check dirty state
  const isDirty = useMemo(() => {
    if (isNewMode) {
      return Boolean(formName.trim() || formRoomNumber.trim() || formAddress.trim());
    }
    if (!selectedAcc || !isEditing) return false;
    return (
      formName !== selectedAcc.name ||
      formRoomType !== selectedAcc.roomType ||
      formRoomNumber !== selectedAcc.roomNumber ||
      formCapacity !== selectedAcc.capacity ||
      formCheckIn !== selectedAcc.checkIn ||
      formCheckOut !== selectedAcc.checkOut ||
      formContact !== selectedAcc.contact ||
      formAddress !== selectedAcc.address ||
      formCostPerNight !== (selectedAcc.costPerNight || 0) ||
      formStatus !== selectedAcc.status ||
      formNotes !== (selectedAcc.notes || '')
    );
  }, [
    isNewMode,
    selectedAcc,
    isEditing,
    formName,
    formRoomType,
    formRoomNumber,
    formCapacity,
    formCheckIn,
    formCheckOut,
    formContact,
    formAddress,
    formCostPerNight,
    formStatus,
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

  // Discard & Navigation modal state
  const [pendingNav, setPendingNav] = useState<{
    type: 'select' | 'new';
    acc?: Accommodation;
    name?: string;
  } | null>(null);

  const handleCardClick = (acc: Accommodation) => {
    if (!isNewMode && acc.id === selectedId) {
      setMobileShowDetail(true);
      return;
    }
    if (isDirty) {
      setPendingNav({
        type: 'select',
        acc,
        name: `'${acc.name} (${acc.roomNumber || acc.roomType})' 객실`,
      });
    } else {
      handleSelectAcc(acc);
    }
  };

  const handleNewClick = () => {
    if (isNewMode) return;
    if (isDirty) {
      setPendingNav({
        type: 'new',
        name: '신규 숙소 호실 등록',
      });
    } else {
      handleStartNew();
    }
  };

  const handleConfirmDiscard = () => {
    if (!pendingNav) return;
    if (pendingNav.type === 'select' && pendingNav.acc) {
      handleSelectAcc(pendingNav.acc);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const handleSaveAndProceed = async () => {
    if (!pendingNav) return;
    await handleSave();
    if (pendingNav.type === 'select' && pendingNav.acc) {
      handleSelectAcc(pendingNav.acc);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const handleToggleCheckItem = async (lineIndex: number) => {
    if (!selectedAcc) return;
    const currentNotes = formNotes || selectedAcc.notes || '';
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
    await onUpdateAccommodation(selectedAcc.id, { notes: updatedNotes });
  };

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  // Save Handler
  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setError('숙소명(선교센터명)을 입력해주세요.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      const data: Partial<Accommodation> = {
        name: formName.trim(),
        roomType: formRoomType.trim(),
        roomNumber: formRoomNumber.trim(),
        capacity: Number(formCapacity),
        checkIn: formCheckIn,
        checkOut: formCheckOut,
        contact: formContact.trim(),
        address: formAddress.trim(),
        costPerNight: Number(formCostPerNight) || 0,
        status: formStatus,
        notes: formNotes.trim(),
      };

      if (isNewMode) {
        await onAddAccommodation(data);
        showNotification(`'${formName} (${formRoomNumber || formRoomType})' 객실이 등록되었습니다.`);
        setIsNewMode(false);
        setIsEditing(false);
      } else if (selectedId) {
        await onUpdateAccommodation(selectedId, data);
        showNotification(`'${formName} (${formRoomNumber || formRoomType})' 객실 정보가 저장되었습니다.`);
        setIsEditing(false);
      }
    } catch (err: any) {
      setError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Handler
  const handleDelete = async () => {
    if (!selectedAcc) return;
    if (window.confirm(`'${selectedAcc.name} (${selectedAcc.roomNumber || selectedAcc.roomType})' 객실을 삭제하시겠습니까?`)) {
      await onDeleteAccommodation(selectedAcc.id);
      showNotification(`'${selectedAcc.name}' 객실이 삭제되었습니다.`);
      setSelectedId(null);
      setMobileShowDetail(false);
    }
  };

  // Status Badge Helper - Zero-Pill Minimalist Typography
  const getStatusBadge = (status: Accommodation['status']) => {
    switch (status) {
      case '배정여유':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ECEEF2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ECEEF2]" />
            배정여유
          </span>
        );
      case '배정완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AE]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9BA1AE]" />
            배정완료
          </span>
        );
      case '예약대기':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#616773]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#353A47]" />
            예약대기
          </span>
        );
    }
  };

  // Metrics
  const totalRooms = accommodations.length;
  const totalCapacity = accommodations.reduce((sum, a) => sum + (a.capacity || 0), 0);
  const totalAssignedAttendees = attendees.filter((att) => !!att.accommodationId).length;

  return (
    <div className="space-y-4">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="accommodations-view-header"
        icon={Bed}
        title="숙소 및 선교관 배정"
        badge={`총 ${totalRooms}개 호실`}
        stats={
          <div className="flex items-center gap-2 text-xs text-[#9BA1AE]">
            <span>정원 <strong className="text-[#ECEEF2] font-mono tabular-nums">{totalCapacity}명</strong></span>
            <span className="text-[#353A47]">·</span>
            <span>배정 <strong className="text-[#ECEEF2] font-mono tabular-nums">{totalAssignedAttendees}명</strong></span>
            <span className="text-[#353A47]">·</span>
            <span>잔여 <strong className="text-[#ECEEF2] font-mono tabular-nums">{Math.max(0, totalCapacity - totalAssignedAttendees)}석</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-accommodation"
            onClick={handleNewClick}
            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#23262F] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
            title="신규 숙소 호실 등록"
            aria-label="신규 숙소 호실 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-4">
        {/* LEFT PANEL: Master List */}
        <div
          className={`w-full lg:w-[420px] lg:shrink-0 bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar: Search & Filter */}
          <div className="p-3 border-b border-[#23262F] bg-[#111215] space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#616773] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="선교관, 호텔, 게스트하우스, 방 유형, 호수 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#1C1E24] border border-[#23262F] rounded-lg text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2]"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1 bg-[#1C1E24] px-2 py-1 rounded-md border border-[#23262F] flex-1">
                <Filter className="w-3 h-3 text-[#616773] shrink-0" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-[#ECEEF2] focus:outline-hidden cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                >
                  <option value="전체">배정 상태: 전체</option>
                  <option value="배정여유">배정여유</option>
                  <option value="배정완료">배정완료</option>
                  <option value="예약대기">예약대기</option>
                </select>
              </div>

              <div className="text-[11px] text-[#9BA1AE] shrink-0">
                {filteredAccommodations.length}개 객실
              </div>
            </div>
          </div>

          {/* Rooms Scrollable List */}
          <div className="divide-y divide-[#23262F] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredAccommodations.length === 0 ? (
              <div className="p-8 text-center text-[#616773] space-y-3 flex flex-col items-center">
                <Bed className="w-8 h-8 mx-auto text-[#353A47]" />
                <p className="text-xs font-medium text-[#9BA1AE]">검색된 객실이 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="p-2 rounded-md text-[#111215] bg-[#ECEEF2] hover:bg-[#252831] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 객실 등록하기"
                  aria-label="새 객실 등록하기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              filteredAccommodations.map((acc) => {
                const isSelected = !isNewMode && selectedId === acc.id;
                const assignedCount = attendees.filter(
                  (att) =>
                    att.accommodationId === acc.id ||
                    (acc.assignedAttendeeIds && acc.assignedAttendeeIds.includes(att.id))
                ).length;

                return (
                  <div
                    key={acc.id}
                    onClick={() => handleCardClick(acc)}
                    className={`p-3 transition cursor-pointer select-none relative ${
                      isSelected
                        ? 'bg-[#1C1E24] border-l-2 border-[#ECEEF2]'
                        : 'hover:bg-[#1C1E24]/60 border-l-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm text-[#ECEEF2]">{acc.name}</span>
                          {acc.roomNumber && (
                            <span className="text-xs font-mono tabular-nums text-[#9BA1AE] font-medium">
                              · {acc.roomNumber}호
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#9BA1AE] mt-0.5">{acc.roomType}</div>
                      </div>

                      <div className="shrink-0">{getStatusBadge(acc.status)}</div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#9BA1AE]">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-[#616773]" />
                        <span>
                          정원 <span className="font-mono tabular-nums">{acc.capacity}명</span> (배정: <strong className="font-mono tabular-nums text-[#ECEEF2]">{assignedCount}</strong>명)
                        </span>
                      </div>
                      <div className="flex items-center gap-1 font-mono tabular-nums text-[#ECEEF2]">
                        <span>₩{acc.costPerNight ? acc.costPerNight.toLocaleString() : '0'}/박</span>
                      </div>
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
          {!selectedAcc && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#616773] space-y-3">
              <Bed className="w-12 h-12 text-[#353A47]" />
              <p className="text-sm font-medium text-[#ECEEF2]">선택된 객실이 없습니다.</p>
              <p className="text-xs text-[#9BA1AE] max-w-xs">
                왼쪽 목록에서 객실을 클릭하여 마크다운 상세 정보를 확인하거나 신규 객실을 등록하세요.
              </p>
              <button
                type="button"
                onClick={handleStartNew}
                className="p-2 text-xs font-semibold bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] rounded-lg transition cursor-pointer flex items-center justify-center"
                title="신규 객실 등록"
                aria-label="신규 객실 등록"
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

              {error && (
                <div className="shrink-0 px-3.5 py-1.5 bg-[#1C1E24] border border-[#353A47] text-[#ECEEF2] text-xs font-medium rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-[#ECEEF2] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!isEditing && selectedAcc ? (
                /* PREVIEW MODE */
                <>
                  {/* Title & Preview Actions Header */}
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
                        id="accommodation-detail-title-preview"
                        className="text-xl sm:text-2xl font-bold text-[#ECEEF2] tracking-tight leading-tight select-text truncate"
                        title={selectedAcc.name}
                      >
                        {selectedAcc.name} {selectedAcc.roomNumber ? `(${selectedAcc.roomNumber})` : ''}
                      </h2>
                    </div>

                    <UniversalActionGroup
                      mode="view"
                      onToggleMode={() => setIsEditing(true)}
                      editModeLabel="수정"
                      onDelete={handleDelete}
                      deleteLabel="삭제"
                      deleteTitle="객실 삭제"
                    />
                  </div>

                  {/* Metadata Preview Bar */}
                  <div className="shrink-0 flex items-center gap-2.5 flex-wrap text-xs bg-[#1C1E24] px-3.5 py-2.5 rounded-lg border border-[#23262F]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#ECEEF2]">
                      <Bed className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span>{selectedAcc.roomType}</span>
                    </div>

                    <span className="text-[#353A47]">·</span>
                    <div>{getStatusBadge(selectedAcc.status)}</div>

                    <span className="text-[#353A47]">·</span>
                    <div className="flex items-center gap-1.5 font-medium text-[#ECEEF2]">
                      <Users className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span>
                        배정 <strong className="font-mono tabular-nums text-[#ECEEF2]">{assignedAttendees.length}</strong> / <span className="font-mono tabular-nums text-[#9BA1AE]">{selectedAcc.capacity}명</span>
                      </span>
                    </div>

                    <span className="text-[#353A47]">·</span>
                    <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                      <Calendar className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span className="font-mono tabular-nums text-[#ECEEF2]">
                        {selectedAcc.checkIn} ~ {selectedAcc.checkOut}
                      </span>
                    </div>

                    {selectedAcc.costPerNight ? (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1 font-mono tabular-nums font-medium text-[#ECEEF2]">
                          <DollarSign className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <span>₩{selectedAcc.costPerNight.toLocaleString()}/박</span>
                        </div>
                      </>
                    ) : null}

                    {selectedAcc.contact && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                          <Phone className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <a href={`tel:${selectedAcc.contact}`} className="hover:text-[#ECEEF2] hover:underline font-mono tabular-nums">
                            {selectedAcc.contact}
                          </a>
                        </div>
                      </>
                    )}

                    {selectedAcc.address && (
                      <>
                        <span className="text-[#353A47]">·</span>
                        <div className="flex items-center gap-1.5 font-medium text-[#9BA1AE]">
                          <MapPin className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                          <span className="truncate max-w-[200px]" title={selectedAcc.address}>
                            {selectedAcc.address}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Assigned Attendees Clean Bar */}
                  {assignedAttendees.length > 0 && (
                    <div className="shrink-0 flex items-center gap-2 flex-wrap text-xs bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[11px] font-semibold text-[#9BA1AE] flex items-center gap-1 shrink-0">
                        <UserCheck className="w-3.5 h-3.5 text-[#616773]" />
                        배정 팀원:
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {assignedAttendees.map((att) => (
                          <span
                            key={att.id}
                            className="bg-[#111215] text-[#ECEEF2] px-2 py-0.5 rounded border border-[#23262F] text-xs font-medium"
                          >
                            {att.name} <span className="text-[#616773] text-[11px]">({att.organization || att.role})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Document / Markdown Content Preview */}
                  <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 bg-[#111215] rounded-lg border border-[#23262F]">
                    <MarkdownContentRenderer
                      content={selectedAcc.notes || ''}
                      onToggleCheckItem={handleToggleCheckItem}
                      emptyMessage="작성된 숙소 특이사항 및 상세 메모가 없습니다."
                    />
                  </div>
                </>
              ) : (
                /* EDIT MODE */
                <>
                  {/* Title & Edit Actions Header */}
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
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="선교센터/숙소명 입력 *"
                        className="flex-1 min-w-0 px-3 py-1.5 text-lg font-bold text-[#ECEEF2] bg-[#1C1E24] border border-[#23262F] focus:border-[#ECEEF2] focus:ring-1 focus:ring-[#ECEEF2] rounded-lg transition"
                      />
                      <input
                        type="text"
                        value={formRoomNumber}
                        onChange={(e) => setFormRoomNumber(e.target.value)}
                        placeholder="호수 (예: 702호)"
                        className="w-32 px-3 py-1.5 text-sm font-semibold text-[#ECEEF2] bg-[#1C1E24] border border-[#23262F] focus:border-[#ECEEF2] focus:ring-1 focus:ring-[#ECEEF2] rounded-lg transition"
                      />
                    </div>

                    <UniversalActionGroup
                      mode="edit"
                      onSave={() => handleSave()}
                      saveLabel="저장"
                      isSaving={isSaving}
                      onDelete={!isNewMode && selectedAcc ? handleDelete : undefined}
                      deleteLabel={selectedAcc ? '삭제' : '초기화'}
                      deleteTitle={selectedAcc ? '삭제' : '초기화'}
                      extraActions={
                        !isNewMode && selectedAcc ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedAcc) loadAccommodation(selectedAcc);
                            }}
                            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-[#1C1E24] transition cursor-pointer flex items-center justify-center"
                            title="수정 취소"
                            aria-label="수정 취소"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        ) : null
                      }
                    />
                  </div>

                  {/* Compact Structured Metadata Inputs Bar */}
                  <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#111215] p-2.5 rounded-lg border border-[#23262F] text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">객실 유형</label>
                      <input
                        type="text"
                        required
                        value={formRoomType}
                        onChange={(e) => setFormRoomType(e.target.value)}
                        placeholder="디럭스 트윈 / 스위트"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">수용 정원 (명)</label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={formCapacity}
                        onChange={(e) => setFormCapacity(Number(e.target.value))}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">배정 상태</label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as Accommodation['status'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="배정여유">배정여유</option>
                        <option value="배정완료">배정완료</option>
                        <option value="예약대기">예약대기</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">1박 숙박 비용 (원)</label>
                      <input
                        type="number"
                        step={10000}
                        value={formCostPerNight}
                        onChange={(e) => setFormCostPerNight(Number(e.target.value))}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">체크인 날짜</label>
                      <input
                        type="date"
                        value={formCheckIn}
                        onChange={(e) => setFormCheckIn(e.target.value)}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">체크아웃 날짜</label>
                      <input
                        type="date"
                        value={formCheckOut}
                        onChange={(e) => setFormCheckOut(e.target.value)}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">프론트/담당 연락처</label>
                      <input
                        type="text"
                        value={formContact}
                        onChange={(e) => setFormContact(e.target.value)}
                        placeholder="02-123-4567"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">도로명 주소</label>
                      <input
                        type="text"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        placeholder="서울특별시 용산구 소월로"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2]"
                      />
                    </div>
                  </div>

                  {/* Markdown Toolbar */}
                  <MarkdownToolbar
                    textareaRef={textareaRef}
                    content={formNotes}
                    setContent={setFormNotes}
                    idPrefix="accommodation-md"
                    onSlashTrigger={() => {
                      const textarea = textareaRef.current;
                      if (!textarea) return;
                      const val = textarea.value;
                      const cursor = textarea.selectionStart;
                      const prefix = cursor > 0 && val[cursor - 1] !== '\n' ? '\n/' : '/';
                      const updated = val.substring(0, cursor) + prefix + val.substring(cursor);
                      setFormNotes(updated);
                      const newPos = cursor + prefix.length;
                      setTimeout(() => {
                        if (textareaRef.current) {
                          textareaRef.current.focus();
                          textareaRef.current.setSelectionRange(newPos, newPos);
                          handleSlashCheckTrigger();
                        }
                      }, 20);
                    }}
                  />

                  {/* Markdown Textarea */}
                  <div className={`relative w-full flex-1 min-h-0 flex flex-col transition-all duration-300 ease-out ${isSlashOpen ? 'min-h-[480px]' : 'min-h-[220px]'}`}>
                    <textarea
                      ref={textareaRef}
                      value={formNotes}
                      onChange={(e) => {
                        setFormNotes(e.target.value);
                        handleSlashCheckTrigger();
                      }}
                      onKeyUp={(e) => {
                        if (!['ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape'].includes(e.key)) {
                          handleSlashCheckTrigger();
                        }
                      }}
                      onKeyDown={handleSlashKeyDown}
                      placeholder={`자유롭게 객실 메모나 특이사항을 적어보세요.\n💡 문장 첫머리에 '/' 입력 시 참석자, 숙소, 장소, 거래처, 할 일 멘션 가능\n예시:\n### 체크인 안내\n- [ ] 객실 키 수령 및 배부\n- [ ] 조식 쿠폰 동봉\n> 특이사항: 엑스트라 베드 사전 요청 완료`}
                      className={`flex-1 w-full bg-[#16181D] border border-[#23262F] rounded-lg p-3 text-sm text-[#ECEEF2] placeholder-[#616773] focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2] leading-relaxed font-sans resize-none transition-all duration-300 ease-out custom-scrollbar overflow-y-auto ${isSlashOpen ? 'min-h-[480px]' : 'min-h-[220px]'}`}
                    />

                    {isSlashOpen && (
                      <SlashMentionDropdown
                        position={slashPosition}
                        currentCategory={slashCategory}
                        searchTerm={slashSearchTerm}
                        items={slashItems}
                        selectedIndex={slashSelectedIndex}
                        onSelectCategory={handleSlashSelectCategory}
                        onSelectItem={handleSlashSelectItem}
                        onClose={handleSlashClose}
                      />
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesModal
        isOpen={Boolean(pendingNav)}
        targetName={pendingNav?.name}
        onStay={() => setPendingNav(null)}
        onDiscard={handleConfirmDiscard}
        onSaveAndProceed={handleSaveAndProceed}
      />
    </div>
  );
}
