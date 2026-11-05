import { useState, useMemo, useEffect, FormEvent } from 'react';
import {
  MapPin,
  Plus,
  Users,
  User,
  Search,
  Filter,
  AlertCircle,
  Building,
  DollarSign,
  ArrowLeft,
  Compass,
  Wrench,
  Check,
} from 'lucide-react';
import { Venue, ScheduleEvent, Attendee, Accommodation } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { formatCurrency } from '../utils/format';
import { UniversalRichEditor } from './UniversalRichEditor';
import { UnsavedChangesModal } from './UnsavedChangesModal';

interface VenuesViewProps {
  venues: Venue[];
  events: ScheduleEvent[];
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  onAddVenue: (venue: Partial<Venue>) => Promise<void>;
  onUpdateVenue: (id: string, venue: Partial<Venue>) => Promise<void>;
  onDeleteVenue: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
}

export function VenuesView({
  venues = [],
  events: _events,
  attendees = [],
  accommodations = [],
  onAddVenue,
  onUpdateVenue,
  onDeleteVenue,
  onDirtyChange,
}: VenuesViewProps) {
  const safeVenues = Array.isArray(venues) ? venues : [];

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formFacilityType, setFormFacilityType] = useState<Venue['facilityType']>('현지협력교회');
  const [formCapacity, setFormCapacity] = useState<number>(100);
  const [formAddress, setFormAddress] = useState('');
  const [formManagerName, setFormManagerName] = useState('');
  const [formManagerContact, setFormManagerContact] = useState('');
  const [formEquipment, setFormEquipment] = useState('');
  const [formRentalFee, setFormRentalFee] = useState<number>(0);
  const [formStatus, setFormStatus] = useState<Venue['status']>('사역확정');
  const [formNotes, setFormNotes] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Filtering
  const filteredVenues = useMemo(() => {
    return safeVenues.filter((v) => {
      if (!v) return false;
      const equipStr = Array.isArray(v.equipment) ? v.equipment.join(' ') : String(v.equipment || '');
      const matchesSearch =
        (v.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.facilityType || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.address || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.managerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.managerContact || '').includes(searchTerm) ||
        equipStr.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === '전체' || v.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [safeVenues, searchTerm, statusFilter]);

  // Selected venue
  const selectedVenue = useMemo(() => {
    return safeVenues.find((v) => v?.id === selectedId) || null;
  }, [safeVenues, selectedId]);

  // Initial load selection
  useEffect(() => {
    if (!isNewMode && filteredVenues.length > 0 && !selectedId) {
      setSelectedId(filteredVenues[0].id);
      loadVenue(filteredVenues[0]);
    }
  }, [filteredVenues, isNewMode, selectedId]);

  function loadVenue(v: Venue) {
    setSelectedId(v.id);
    setIsNewMode(false);
    setIsEditing(false);
    setFormName(v.name);
    setFormFacilityType(v.facilityType);
    setFormCapacity(v.capacity);
    setFormAddress(v.address);
    setFormManagerName(v.managerName);
    setFormManagerContact(v.managerContact);
    setFormEquipment(Array.isArray(v.equipment) ? v.equipment.join(', ') : String(v.equipment || ''));
    setFormRentalFee(v.rentalFee || 0);
    setFormStatus(v.status);
    setFormNotes(v.notes || '');
    setError('');
  }

  const handleStartNew = () => {
    setIsNewMode(true);
    setIsEditing(true);
    setSelectedId(null);
    setFormName('');
    setFormFacilityType('현지협력교회');
    setFormCapacity(80);
    setFormAddress('');
    setFormManagerName('');
    setFormManagerContact('');
    setFormEquipment('');
    setFormRentalFee(100000);
    setFormStatus('사역확정');
    setFormNotes('');
    setError('');
    setMobileShowDetail(true);
  };

  const handleSelectVenue = (v: Venue) => {
    loadVenue(v);
    setMobileShowDetail(true);
  };

  // Check unsaved changes
  const isDirty = useMemo(() => {
    if (isNewMode) {
      return Boolean(formName.trim() || formAddress.trim() || formNotes.trim());
    }
    if (!isEditing || !selectedVenue) return false;
    const equipStr = Array.isArray(selectedVenue.equipment)
      ? selectedVenue.equipment.join(', ')
      : String(selectedVenue.equipment || '');
    return (
      formName !== selectedVenue.name ||
      formFacilityType !== selectedVenue.facilityType ||
      formCapacity !== selectedVenue.capacity ||
      formAddress !== selectedVenue.address ||
      formManagerName !== selectedVenue.managerName ||
      formManagerContact !== selectedVenue.managerContact ||
      formEquipment !== equipStr ||
      formRentalFee !== (selectedVenue.rentalFee || 0) ||
      formStatus !== selectedVenue.status ||
      formNotes !== (selectedVenue.notes || '')
    );
  }, [
    isNewMode,
    isEditing,
    selectedVenue,
    formName,
    formFacilityType,
    formCapacity,
    formAddress,
    formManagerName,
    formManagerContact,
    formEquipment,
    formRentalFee,
    formStatus,
    formNotes,
  ]);

  // Sync isDirty
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  const [pendingNav, setPendingNav] = useState<{
    type: 'select' | 'new';
    venue?: Venue;
    name: string;
  } | null>(null);

  const handleCardClick = (v: Venue) => {
    if (!isNewMode && v.id === selectedId) {
      setMobileShowDetail(true);
      return;
    }
    if (isDirty) {
      setPendingNav({
        type: 'select',
        venue: v,
        name: `'${v.name}' 사역지`,
      });
    } else {
      handleSelectVenue(v);
    }
  };

  const handleNewClick = () => {
    if (isNewMode) return;
    if (isDirty) {
      setPendingNav({
        type: 'new',
        name: '신규 선교지 등록',
      });
    } else {
      handleStartNew();
    }
  };

  const handleConfirmDiscard = () => {
    if (!pendingNav) return;
    if (pendingNav.type === 'select' && pendingNav.venue) {
      handleSelectVenue(pendingNav.venue);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const handleSaveAndProceed = async () => {
    if (!pendingNav) return;
    await handleSave();
    if (pendingNav.type === 'select' && pendingNav.venue) {
      handleSelectVenue(pendingNav.venue);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setError('선교지/사역지명을 입력해주세요.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      const equipArr = formEquipment
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload: Partial<Venue> = {
        name: formName.trim(),
        facilityType: formFacilityType,
        capacity: Number(formCapacity) || 0,
        address: formAddress.trim(),
        managerName: formManagerName.trim(),
        managerContact: formManagerContact.trim(),
        equipment: equipArr,
        rentalFee: Number(formRentalFee) || 0,
        status: formStatus,
        notes: formNotes.trim(),
      };

      if (isNewMode) {
        await onAddVenue(payload);
        showNotification(`'${formName}' 선교지가 등록되었습니다.`);
        setIsNewMode(false);
        setIsEditing(false);
      } else if (selectedId) {
        await onUpdateVenue(selectedId, payload);
        showNotification(`'${formName}' 선교지 정보가 수정되었습니다.`);
        setIsEditing(false);
      }
    } catch (err: any) {
      setError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedVenue) return;
    if (window.confirm(`'${selectedVenue.name}' 선교지를 삭제하시겠습니까?`)) {
      await onDeleteVenue(selectedVenue.id);
      showNotification(`'${selectedVenue.name}' 선교지가 삭제되었습니다.`);
      setSelectedId(null);
      setMobileShowDetail(false);
    }
  };

  // Status Badge Helper - Zero-Pill Minimalist Typography
  const getStatusBadge = (status: Venue['status']) => {
    switch (status) {
      case '사역확정':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ECEEF2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ECEEF2]" />
            사역확정
          </span>
        );
      case '일정조율중':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AE]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9BA1AE]" />
            일정조율중
          </span>
        );
      case '답사예정':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#616773]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#353A47]" />
            답사예정
          </span>
        );
    }
  };

  const totalVenues = venues.length;
  const confirmedVenues = venues.filter((v) => v.status === '사역확정').length;
  const totalRentalCost = venues.reduce((sum, v) => sum + (v.rentalFee || 0), 0);

  return (
    <div className="space-y-4">
      {/* ViewHeader */}
      <ViewHeader
        id="venues-view-header"
        icon={MapPin}
        title="선교지 / 사역지 관리"
        badge={`총 ${totalVenues}개소`}
        stats={
          <div className="flex items-center gap-2 text-xs text-[#9BA1AE]">
            <span>사역확정 <strong className="text-[#ECEEF2] font-mono tabular-nums">{confirmedVenues}개소</strong></span>
            <span className="text-[#353A47]">·</span>
            <span>사역지원/후원금 <strong className="text-[#ECEEF2] font-mono tabular-nums">₩{formatCurrency(totalRentalCost)}</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-venue"
            onClick={handleNewClick}
            className="p-1.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] bg-[#1C1E24] hover:bg-[#23262F] border border-[#23262F] transition cursor-pointer flex items-center justify-center"
            title="신규 선교지 등록"
            aria-label="신규 선교지 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-4">
        {/* LEFT PANEL */}
        <div
          className={`w-full lg:w-[420px] lg:shrink-0 bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-[#23262F] bg-[#111215] space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#616773] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="사역지명, 구분, 주소, 담당 사역자 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#1C1E24] text-[#ECEEF2] placeholder-[#616773] border border-[#23262F] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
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
                  <option value="전체">사역 상태: 전체</option>
                  <option value="사역확정">사역확정</option>
                  <option value="일정조율중">일정조율중</option>
                  <option value="답사예정">답사예정</option>
                </select>
              </div>

              <div className="text-[11px] text-[#9BA1AE] shrink-0">
                {filteredVenues.length}개 사역지
              </div>
            </div>
          </div>

          {/* Venues Scrollable List */}
          <div className="divide-y divide-[#23262F] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredVenues.length === 0 ? (
              <div className="p-8 text-center text-[#616773] space-y-3 flex flex-col items-center">
                <Compass className="w-8 h-8 mx-auto text-[#353A47]" />
                <p className="text-xs font-medium text-[#9BA1AE]">검색된 사역지가 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="p-2 rounded-md text-[#111215] bg-[#ECEEF2] hover:bg-[#252831] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 선교지 등록하기"
                  aria-label="새 선교지 등록하기"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              filteredVenues.map((v) => {
                const isSelected = !isNewMode && selectedId === v.id;

                return (
                  <div
                    key={v.id}
                    onClick={() => handleCardClick(v)}
                    className={`p-3 transition cursor-pointer select-none relative ${
                      isSelected
                        ? 'bg-[#1C1E24] border-l-2 border-[#ECEEF2]'
                        : 'hover:bg-[#1C1E24]/60 border-l-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm text-[#ECEEF2]">{v.name}</span>
                          <span className="text-xs text-[#9BA1AE] font-medium">
                            · {v.facilityType}
                          </span>
                        </div>
                        <div className="text-xs text-[#9BA1AE] mt-0.5 line-clamp-1">{v.address}</div>
                      </div>

                      <div className="shrink-0">{getStatusBadge(v.status)}</div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#9BA1AE]">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 text-[#616773]" />
                        <span>{v.managerName || '사역자 미지정'}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#ECEEF2] font-medium">
                        <Users className="w-3 h-3 text-[#616773]" />
                        <span className="font-mono tabular-nums">{v.capacity}명 수용</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Details & Editor */}
        <div
          className={`flex-1 w-full bg-[#16181D] rounded-xl border border-[#23262F] flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedVenue && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#616773] space-y-3">
              <MapPin className="w-12 h-12 text-[#353A47]" />
              <p className="text-sm font-medium text-[#ECEEF2]">선택된 사역지가 없습니다.</p>
              <button
                type="button"
                onClick={handleStartNew}
                className="p-2 text-xs font-semibold bg-[#252831] hover:bg-[#2F3442] border border-[#3A404F] text-[#ECEEF2] rounded-lg transition cursor-pointer flex items-center justify-center"
                title="신규 선교지 등록"
                aria-label="신규 선교지 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden p-4 sm:p-5 gap-3">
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

              {/* View / Edit Header */}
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
                  <h2 className="text-xl sm:text-2xl font-bold text-[#ECEEF2] tracking-tight truncate">
                    {isNewMode ? '신규 선교지/사역지 등록' : selectedVenue?.name}
                  </h2>
                </div>

                <UniversalActionGroup
                  mode={isEditing ? 'edit' : 'view'}
                  onToggleMode={() => setIsEditing((prev) => !prev)}
                  editModeLabel="수정"
                  onSave={handleSave}
                  isSaving={isSaving}
                  saveLabel="저장"
                  onDelete={!isNewMode && selectedVenue ? handleDelete : undefined}
                  deleteLabel="삭제"
                  deleteTitle="사역지 삭제"
                />
              </div>

              {isEditing || isNewMode ? (
                /* EDIT FORM */
                <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-y-auto custom-scrollbar gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3 bg-[#111215] border border-[#23262F] rounded-lg text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사역지/선교지명 *</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="예: 발리 케이웨이브 미션 선교센터"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">시설/사역지 형태</label>
                      <select
                        value={formFacilityType}
                        onChange={(e) => setFormFacilityType(e.target.value as Venue['facilityType'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="현지협력교회">현지협력교회</option>
                        <option value="선교센터">선교센터</option>
                        <option value="현지학교/교육원">현지학교/교육원</option>
                        <option value="마을/사역현장">마을/사역현장</option>
                        <option value="게스트하우스/수양관">게스트하우스/수양관</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사역 상태</label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as Venue['status'])}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2] cursor-pointer [&>option]:bg-[#16181D] [&>option]:text-[#ECEEF2]"
                      >
                        <option value="사역확정">사역확정</option>
                        <option value="일정조율중">일정조율중</option>
                        <option value="답사예정">답사예정</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">수용 인원</label>
                      <input
                        type="number"
                        value={formCapacity}
                        onChange={(e) => setFormCapacity(Number(e.target.value))}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사역지 후원금 / 감사헌금 (원)</label>
                      <input
                        type="number"
                        value={formRentalFee}
                        onChange={(e) => setFormRentalFee(Number(e.target.value))}
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">현지 담당 사역자 성명</label>
                      <input
                        type="text"
                        value={formManagerName}
                        onChange={(e) => setFormManagerName(e.target.value)}
                        placeholder="박정우 선교사 / 쏨차이 목사"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">현지 연락처 (WhatsApp)</label>
                      <input
                        type="text"
                        value={formManagerContact}
                        onChange={(e) => setFormManagerContact(e.target.value)}
                        placeholder="+66-81-234-5678"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">현지 도로명 / 지역 주소</label>
                      <input
                        type="text"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        placeholder="인도네시아 발리 쿠타/짐바란 사역지 주소"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-[#9BA1AE] mb-0.5">사용 가능 음향/기자재 목록 (쉼표 구분)</label>
                      <input
                        type="text"
                        value={formEquipment}
                        onChange={(e) => setFormEquipment(e.target.value)}
                        placeholder="예: 음향 앰프, 무선 마이크 2기, 빔프로젝터, 전자피아노"
                        className="w-full px-2 py-1 bg-[#1C1E24] border border-[#23262F] rounded text-[#ECEEF2] placeholder-[#616773] text-xs focus:ring-1 focus:ring-[#ECEEF2] focus:border-[#ECEEF2]"
                      />
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col min-h-[260px] border border-[#23262F] rounded-lg overflow-hidden bg-[#16181D]">
                    <UniversalRichEditor
                      content={formNotes}
                      onChange={setFormNotes}
                      placeholder={`# 사역 계획 및 현지 문화적 유의사항\n- 현지 방문 전 신발 벗는 예절 준수\n- 어린이 VBS 레크리에이션 공간 확보 확인\n\n### 사역 체크리스트\n- [ ] 마이크 및 스피커 사전 테스트\n- [ ] 선물 증정용 테이블 세팅\n- [ ] 현지인 사역자 감사 헌금 봉투 전달`}
                      attendees={attendees}
                      accommodations={accommodations}
                      venues={venues}
                      minHeight="260px"
                    />
                  </div>
                </form>
              ) : (
                /* PREVIEW */
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                  {/* Summary Bar - Clean Hairline Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">시설 구분</span>
                      <span className="font-bold text-[#ECEEF2] flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-[#616773]" />
                        {selectedVenue?.facilityType}
                      </span>
                    </div>

                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">수용 인원</span>
                      <span className="font-bold text-[#ECEEF2] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#616773]" />
                        <span className="font-mono tabular-nums">{selectedVenue?.capacity}명</span>
                      </span>
                    </div>

                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">담당 사역자</span>
                      <span className="font-bold text-[#ECEEF2] flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#616773]" />
                        {selectedVenue?.managerName || '미지정'}
                      </span>
                    </div>

                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F]">
                      <span className="text-[#616773] block text-[11px] mb-0.5">사역 지원비</span>
                      <span className="font-bold text-[#ECEEF2] flex items-center gap-1.5 font-mono tabular-nums">
                        <DollarSign className="w-3.5 h-3.5 text-[#616773]" />
                        {selectedVenue?.rentalFee ? `₩${formatCurrency(selectedVenue.rentalFee)}` : '무료/지원'}
                      </span>
                    </div>
                  </div>

                  {selectedVenue?.address && (
                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F] text-xs flex items-center gap-1.5 text-[#ECEEF2]">
                      <MapPin className="w-3.5 h-3.5 text-[#616773] shrink-0" />
                      <span className="font-medium">{selectedVenue.address}</span>
                      {selectedVenue.managerContact && (
                        <span className="text-[#9BA1AE] ml-2 font-mono tabular-nums">
                          (연락처: {selectedVenue.managerContact})
                        </span>
                      )}
                    </div>
                  )}

                  {selectedVenue?.equipment && (
                    <div className="bg-[#1C1E24] p-2.5 rounded-lg border border-[#23262F] text-xs">
                      <div className="flex items-center gap-1.5 text-[#9BA1AE] font-semibold mb-1.5">
                        <Wrench className="w-3.5 h-3.5 text-[#616773]" />
                        <span>현지 사용 가능 장비 / 기자재</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(Array.isArray(selectedVenue.equipment)
                          ? selectedVenue.equipment
                          : String(selectedVenue.equipment || '').split(',')
                        )
                          .map((e) => e.trim())
                          .filter(Boolean)
                          .map((item, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-[#111215] text-[#ECEEF2] border border-[#23262F] rounded text-[11px] font-medium"
                            >
                              {item}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Notes Markdown Viewer */}
                  <div className="p-4 bg-[#111215] rounded-lg border border-[#23262F] min-h-[200px]">
                    <h3 className="text-xs font-bold text-[#9BA1AE] mb-2 uppercase tracking-wider">
                      사역 계획 및 세부 메모
                    </h3>
                    {selectedVenue?.notes ? (
                      <UniversalRichEditor
                        content={selectedVenue.notes}
                        editable={false}
                        attendees={attendees}
                        accommodations={accommodations}
                        venues={venues}
                      />
                    ) : (
                      <p className="text-xs text-[#616773] italic">등록된 사역 계획 메모가 없습니다.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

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
