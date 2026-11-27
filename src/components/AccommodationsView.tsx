import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import {
  Bed,
  Plus,
  MapPin,
  Search,
  Filter,
  Check,
  AlertCircle,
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

  // Status Badge Helper - Modern Mission Workspace Typography
  const getStatusBadge = (status: Accommodation['status'], inverted = false) => {
    switch (status) {
      case '배정여유':
        return (
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${inverted ? 'text-[#1E3A8A] dark:text-[#93C5FD]' : 'text-[#15803D] dark:text-[#6EE7B7]'}`}>
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-[#1E3A8A] dark:bg-[#93C5FD]' : 'bg-[#15803D] dark:bg-[#6EE7B7]'}`} />
            배정여유
          </span>
        );
      case '배정완료':
        return (
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${inverted ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#1E3A8A] dark:text-[#93C5FD]'}`}>
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-[#1B4332] dark:bg-[#E2C38B]' : 'bg-[#1E3A8A] dark:bg-[#93C5FD]'}`} />
            배정완료
          </span>
        );
      case '예약대기':
        return (
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${inverted ? 'text-[#475569] dark:text-[#C7C1B5]' : 'text-[#B45309] dark:text-[#FCD34D]'}`}>
            <span className={`w-2 h-2 rounded-full ${inverted ? 'bg-[#475569] dark:bg-[#C7C1B5]' : 'bg-[#B45309] dark:bg-[#FCD34D]'}`} />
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
    <div className="space-y-8">
      {/* Unified Header */}
      <ViewHeader
        id="accommodations-view-header"
        icon={Bed}
        title="숙소 및 선교관 배정"
        badge={`총 ${totalRooms}개 호실`}
        stats={
          <div className="flex items-center gap-2 text-[14px] text-[#475569] dark:text-[#C7C1B5]">
            <span>정원 <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold font-mono tabular-nums">{totalCapacity}명</strong></span>
            <span className="text-[#CBD5E1] dark:text-[#948E82]">·</span>
            <span>배정 <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold font-mono tabular-nums">{totalAssignedAttendees}명</strong></span>
            <span className="text-[#CBD5E1] dark:text-[#948E82]">·</span>
            <span>잔여 <strong className="text-[#1B4332] dark:text-[#E2C38B] font-extrabold font-mono tabular-nums">{Math.max(0, totalCapacity - totalAssignedAttendees)}석</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-accommodation"
            onClick={handleNewClick}
            className="w-9 h-9 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center"
            title="신규 숙소 호실 등록"
            aria-label="신규 숙소 호실 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* LEFT PANEL: Master List */}
        <div
          className={`w-full lg:w-[360px] lg:shrink-0 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar: Search & Filter */}
          <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#948E82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="선교관, 호텔, 게스트하우스, 방 유형, 호수 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-[13px]">
              <div className="flex items-center gap-1.5 bg-white dark:bg-[#302422] px-2.5 py-2 border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] flex-1">
                <Filter className="w-3.5 h-3.5 text-[#64748B] dark:text-[#948E82] shrink-0" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">배정 상태: 전체</option>
                  <option value="배정여유" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">배정여유</option>
                  <option value="배정완료" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">배정완료</option>
                  <option value="예약대기" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">예약대기</option>
                </select>
              </div>

              <div className="text-[13px] font-bold text-[#64748B] dark:text-[#948E82] shrink-0 tabular-nums">
                {filteredAccommodations.length}개 객실
              </div>
            </div>
          </div>

          {/* Rooms Scrollable List */}
          <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/10 max-h-[calc(100vh-280px)] min-h-[440px] overflow-y-auto custom-scrollbar">
            {filteredAccommodations.length === 0 ? (
              <div className="p-10 text-center text-[#64748B] dark:text-[#948E82] space-y-3 flex flex-col items-center">
                <Bed className="w-8 h-8 mx-auto text-[#64748B] dark:text-[#948E82]" />
                <p className="text-[15px] font-medium text-[#475569] dark:text-[#C7C1B5]">검색된 객실이 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="w-9 h-9 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 객실 등록하기"
                  aria-label="새 객실 등록하기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              filteredAccommodations.map((acc) => {
                const isSelected = !isNewMode && selectedId === acc.id;

                return (
                  <div
                    key={acc.id}
                    onClick={() => handleCardClick(acc)}
                    className={`px-4 py-3.5 min-h-[54px] text-left transition cursor-pointer select-none flex items-center ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] font-bold ring-1 ring-inset ring-[#1B4332]/25 dark:ring-[#E2C38B]/30'
                        : 'bg-white dark:bg-[#261C1A] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 text-[#0F172A] dark:text-[#F7F4ED]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-extrabold text-[15px] truncate text-[#0F172A] dark:text-[#F7F4ED]">
                          {acc.name}
                        </span>
                        {acc.roomNumber && (
                          <span className="text-[13px] font-mono tabular-nums font-semibold shrink-0 text-[#64748B] dark:text-[#948E82]">
                            · {acc.roomNumber}호
                          </span>
                        )}
                      </div>

                      <div className="shrink-0">{getStatusBadge(acc.status)}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Detail View & Editor */}
        <div
          className={`flex-1 w-full bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] flex flex-col overflow-hidden min-h-[580px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedAcc && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-[#475569] dark:text-[#C7C1B5] space-y-4">
              <Bed className="w-12 h-12 text-[#64748B] dark:text-[#948E82]" />
              <p className="text-[20px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">선택된 객실이 없습니다.</p>
              <p className="text-[15px] text-[#64748B] dark:text-[#948E82] max-w-sm leading-relaxed">
                왼쪽 목록에서 객실을 클릭하여 마크다운 상세 정보를 확인하거나 신규 객실을 등록하세요.
              </p>
              <button
                type="button"
                onClick={handleStartNew}
                className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer flex items-center justify-center"
                title="신규 객실 등록"
                aria-label="신규 객실 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden p-6 gap-6">
              {/* Feedback Toast Banner */}
              {saveNotice && (
                <div className="shrink-0 px-4 py-3 bg-[#FFFBEB] border-[#FDE68A] text-[#0F172A] dark:bg-[#2B2519] border dark:border-[#E2C38B]/50 rounded-[4px] dark:text-[#F7F4ED] text-[14px] font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#B45309] dark:text-[#E2C38B] shrink-0" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {error && (
                <div className="shrink-0 px-4 py-3 bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C] dark:bg-[#2D1919] border dark:border-[#FCA5A5]/45 rounded-[4px] dark:text-[#FCA5A5] text-[14px] font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!isEditing && selectedAcc ? (
                /* PREVIEW MODE */
                <>
                  {/* Title & Preview Actions Header */}
                  <div className="shrink-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setMobileShowDetail(false)}
                        className="lg:hidden w-8 h-8 text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border dark:border-[#F7F4ED]/20 rounded-[4px] flex items-center justify-center transition cursor-pointer"
                        title="목록으로 돌아가기"
                        aria-label="목록으로 돌아가기"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <h2
                        id="accommodation-detail-title-preview"
                        className="text-[20px] sm:text-[24px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight leading-tight select-text truncate"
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

                  {/* Structured Metadata Grid */}
                  <div className="shrink-0 bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 space-y-4">
                    {/* Top Row: Room Type & Status */}
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 pb-3.5 flex-wrap gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-[#1B4332] dark:text-[#E2C38B] font-extrabold text-[15px]">{selectedAcc.roomType}</span>
                        {selectedAcc.roomNumber && (
                          <>
                            <span className="text-[#CBD5E1] dark:text-[#948E82]">·</span>
                            <span className="text-[#475569] dark:text-[#C7C1B5] font-mono tabular-nums font-semibold text-[15px]">{selectedAcc.roomNumber}호실</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5">
                        {getStatusBadge(selectedAcc.status)}
                      </div>
                    </div>

                    {/* 4-Column Metadata Matrix */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-[15px]">
                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">수용 정원 / 배정</span>
                        <span className="font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED] text-[15px] mt-1 inline-block font-extrabold">
                          {assignedAttendees.length} / {selectedAcc.capacity}명
                        </span>
                      </div>

                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">숙박 기간</span>
                        <span className="font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED] text-[15px] mt-1 inline-block font-semibold">
                          {selectedAcc.checkIn || '-'} ~ {selectedAcc.checkOut || '-'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">1박 비용</span>
                        <span className="font-mono tabular-nums text-[#1B4332] dark:text-[#E2C38B] text-[15px] mt-1 inline-block font-bold">
                          {selectedAcc.costPerNight ? `₩${selectedAcc.costPerNight.toLocaleString()}` : '무료/미정'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold tracking-wider">현지 연락처</span>
                        {selectedAcc.contact ? (
                          <a href={`tel:${selectedAcc.contact}`} className="font-mono tabular-nums text-[#0F172A] hover:text-[#1B4332] dark:text-[#F7F4ED] dark:hover:text-[#E2C38B] hover:underline font-bold text-[15px] mt-1 inline-block">
                            {selectedAcc.contact}
                          </a>
                        ) : (
                          <span className="text-[#64748B] dark:text-[#948E82] text-[15px] mt-1 inline-block">-</span>
                        )}
                      </div>
                    </div>

                    {/* Address Line (if present) */}
                    {selectedAcc.address && (
                      <div className="pt-3.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex items-center gap-2 text-[15px] text-[#475569] dark:text-[#C7C1B5]">
                        <MapPin className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />
                        <span className="truncate text-[#0F172A] dark:text-[#F7F4ED] font-medium">{selectedAcc.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Assigned Attendees Clean Bar */}
                  {assignedAttendees.length > 0 && (
                    <div className="shrink-0 flex items-center gap-2.5 flex-wrap text-[14px] bg-[#F8FAFC] dark:bg-[#302422] p-4 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px]">
                      <span className="text-[14px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5 shrink-0">
                        <UserCheck className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        배정 팀원:
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        {assignedAttendees.map((att) => (
                          <span
                            key={att.id}
                            className="bg-white text-[#0F172A] border-[#CBD5E1] dark:bg-[#211715] dark:text-[#F7F4ED] px-3 py-1 border dark:border-[#F7F4ED]/20 rounded-[4px] text-[13px] font-bold"
                          >
                            {att.name} <span className="text-[#64748B] dark:text-[#948E82] font-medium">({att.organization || att.role})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Document / Markdown Content Preview */}
                  <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 bg-[#F8FAFC] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[6px]">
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
                        className="lg:hidden w-8 h-8 text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border dark:border-[#F7F4ED]/20 rounded-[4px] flex items-center justify-center transition cursor-pointer"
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
                        className="flex-1 min-w-0 px-3.5 py-2 text-[20px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] focus:border-[#1B4332] dark:focus:border-[#E2C38B] focus:outline-hidden transition"
                      />
                      <input
                        type="text"
                        value={formRoomNumber}
                        onChange={(e) => setFormRoomNumber(e.target.value)}
                        placeholder="호수 (예: 702호)"
                        className="w-36 px-3 py-2 text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] focus:border-[#1B4332] dark:focus:border-[#E2C38B] focus:outline-hidden transition"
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
                            className="w-8 h-8 text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] hover:border-[#1B4332]/50 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border dark:border-[#F7F4ED]/20 dark:hover:border-[#E2C38B]/60 rounded-[4px] transition cursor-pointer flex items-center justify-center"
                            title="수정 취소"
                            aria-label="수정 취소"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        ) : null
                      }
                    />
                  </div>

                  {/* Structured Metadata Inputs Bar */}
                  <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#F8FAFC] dark:bg-[#211715] p-6 border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[6px] text-[15px]">
                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">객실 유형</label>
                      <input
                        type="text"
                        required
                        value={formRoomType}
                        onChange={(e) => setFormRoomType(e.target.value)}
                        placeholder="디럭스 트윈 / 스위트"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">수용 정원 (명)</label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={formCapacity}
                        onChange={(e) => setFormCapacity(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">배정 상태</label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as Accommodation['status'])}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                      >
                        <option value="배정여유" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">배정여유</option>
                        <option value="배정완료" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">배정완료</option>
                        <option value="예약대기" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">예약대기</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">1박 숙박 비용 (원)</label>
                      <input
                        type="number"
                        step={10000}
                        value={formCostPerNight}
                        onChange={(e) => setFormCostPerNight(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">체크인 날짜</label>
                      <input
                        type="date"
                        value={formCheckIn}
                        onChange={(e) => setFormCheckIn(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">체크아웃 날짜</label>
                      <input
                        type="date"
                        value={formCheckOut}
                        onChange={(e) => setFormCheckOut(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">프론트/담당 연락처</label>
                      <input
                        type="text"
                        value={formContact}
                        onChange={(e) => setFormContact(e.target.value)}
                        placeholder="02-123-4567"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">도로명 주소</label>
                      <input
                        type="text"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        placeholder="서울특별시 용산구 소월로"
                        className="w-full px-3 py-2 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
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
                      className={`flex-1 w-full bg-[#F8FAFC] dark:bg-[#211715] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[6px] p-5 text-[15px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] leading-relaxed font-sans resize-none transition-all duration-300 ease-out custom-scrollbar overflow-y-auto ${isSlashOpen ? 'min-h-[480px]' : 'min-h-[220px]'}`}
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
