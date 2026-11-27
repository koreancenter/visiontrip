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
import { useCamouflage } from '../context/CamouflageContext';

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
  const { mask } = useCamouflage();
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

  // Status Badge Helper
  const getStatusBadge = (status: Venue['status'], inverted = false) => {
    switch (status) {
      case '사역확정':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${
              inverted ? 'text-white dark:text-[#F7F4ED]' : 'text-[#15803D] dark:text-[#6EE7B7]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#15803D] dark:bg-[#6EE7B7]" />
            사역확정
          </span>
        );
      case '일정조율중':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
              inverted ? 'text-white dark:text-[#F7F4ED]' : 'text-[#1E3A8A] dark:text-[#93C5FD]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#1E3A8A] dark:bg-[#93C5FD]" />
            일정조율중
          </span>
        );
      case '답사예정':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
              inverted ? 'text-[#CBD5E1] dark:text-[#C7C1B5]' : 'text-[#B45309] dark:text-[#FCD34D]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#B45309] dark:bg-[#FCD34D]" />
            답사예정
          </span>
        );
    }
  };

  const totalVenues = venues.length;
  const confirmedVenues = venues.filter((v) => v.status === '사역확정').length;
  const totalRentalCost = venues.reduce((sum, v) => sum + (v.rentalFee || 0), 0);

  return (
    <div className="space-y-8">
      {/* ViewHeader */}
      <ViewHeader
        id="venues-view-header"
        icon={MapPin}
        title={mask('선교지 / 사역지 관리')}
        badge={`총 ${totalVenues}개소`}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-[#475569] dark:text-[#C7C1B5]">
            <span>
              {mask('사역확정')}{' '}
              <strong className="text-[#15803D] dark:text-[#6EE7B7] font-extrabold font-mono tabular-nums">
                {confirmedVenues}개소
              </strong>
            </span>
            <span className="text-[#94A3B8] dark:text-[#948E82]">|</span>
            <span>
              {mask('사역지원/후원금')}{' '}
              <strong className="text-[#1B4332] dark:text-[#E2C38B] font-extrabold font-mono tabular-nums">
                ₩{formatCurrency(totalRentalCost)}
              </strong>
            </span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-venue"
            onClick={handleNewClick}
            className="w-9 h-9 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center"
            title="신규 선교지 등록"
            aria-label="신규 선교지 등록"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* LEFT PANEL */}
        <div
          className={`w-full lg:w-[360px] lg:shrink-0 bg-white dark:bg-[#261C1A] rounded-[6px] border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 shadow-xs dark:shadow-none flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#948E82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={mask('사역지명, 구분, 주소, 담당 사역자 검색...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-[13px]">
              <div className="flex items-center gap-1.5 bg-white dark:bg-[#302422] px-2.5 py-2 rounded-[4px] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 flex-1">
                <Filter className="w-3.5 h-3.5 text-[#64748B] dark:text-[#948E82] shrink-0" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-medium text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역 상태')}: 전체</option>
                  <option value="사역확정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역확정')}</option>
                  <option value="일정조율중" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">일정조율중</option>
                  <option value="답사예정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">답사예정</option>
                </select>
              </div>

              <div className="text-[13px] font-bold text-[#64748B] dark:text-[#948E82] font-mono tabular-nums shrink-0 px-1">
                {filteredVenues.length}개 {mask('사역지')}
              </div>
            </div>
          </div>

          {/* Venues Scrollable List */}
          <div className="flex flex-col divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/10 max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredVenues.length === 0 ? (
              <div className="p-10 text-center text-[#64748B] dark:text-[#948E82] space-y-3 flex flex-col items-center">
                <Compass className="w-9 h-9 mx-auto text-[#64748B] dark:text-[#948E82]" />
                <p className="text-[15px] font-semibold text-[#475569] dark:text-[#C7C1B5]">검색된 사역지가 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="w-9 h-9 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 선교지 등록하기"
                  aria-label="새 선교지 등록하기"
                >
                  <Plus className="w-4 h-4 stroke-[2.25]" />
                </button>
              </div>
            ) : (
              filteredVenues.map((v) => {
                const isSelected = !isNewMode && selectedId === v.id;

                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleCardClick(v)}
                    className={`w-full min-h-[54px] px-4 py-3.5 text-left transition cursor-pointer select-none flex items-center ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] font-bold ring-1 ring-inset ring-[#1B4332]/25 dark:ring-[#E2C38B]/30'
                        : 'bg-white dark:bg-[#261C1A] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 text-[#0F172A] dark:text-[#F7F4ED]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2.5 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="font-bold text-[15px] truncate text-[#0F172A] dark:text-[#F7F4ED]"
                          title={mask(v.name)}
                        >
                          {mask(v.name)}
                        </span>
                        <span className="text-[13px] font-medium shrink-0 text-[#64748B] dark:text-[#948E82]">
                          · {mask(v.facilityType)}
                        </span>
                      </div>

                      <div className="shrink-0">{getStatusBadge(v.status)}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Details & Editor */}
        <div
          className={`flex-1 w-full bg-white dark:bg-[#261C1A] rounded-[6px] border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 shadow-xs dark:shadow-none flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedVenue && !isNewMode ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-[#64748B] dark:text-[#948E82] space-y-3">
              <MapPin className="w-12 h-12 text-[#64748B] dark:text-[#948E82]" />
              <p className="text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">선택된 사역지가 없습니다.</p>
              <button
                type="button"
                onClick={handleStartNew}
                className="w-10 h-10 bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] rounded-[4px] transition cursor-pointer flex items-center justify-center"
                title="신규 선교지 등록"
                aria-label="신규 선교지 등록"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden p-6 gap-6">
              {saveNotice && (
                <div className="shrink-0 px-4 py-3 bg-[#ECFDF5] border border-[#A7F3D0] text-[#1B4332] dark:bg-[#2B2519] dark:border-[#E2C38B]/50 dark:text-[#F7F4ED] text-[14px] font-bold rounded-[4px] flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0 stroke-[2.5]" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {error && (
                <div className="shrink-0 px-4 py-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] dark:bg-[#2D1919] dark:border-[#FCA5A5]/45 dark:text-[#FCA5A5] text-[14px] font-semibold rounded-[4px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* View / Edit Header */}
              <div className="shrink-0 flex items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden p-2 rounded-[4px] text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 transition cursor-pointer"
                    title="목록으로 돌아가기"
                    aria-label="목록으로 돌아가기"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-3 truncate">
                    <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight truncate">
                      {isNewMode ? mask('신규 선교지/사역지 등록') : mask(selectedVenue?.name)}
                    </h2>
                    {!isNewMode && selectedVenue && (
                      <div className="shrink-0">{getStatusBadge(selectedVenue.status)}</div>
                    )}
                  </div>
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
                <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-y-auto custom-scrollbar gap-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6 bg-[#F8FAFC] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[6px] text-[15px]">
                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">
                        {mask('사역지/선교지명')} <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder={mask('예: 발리 케이웨이브 미션 선교센터')}
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('시설/사역지 형태')}</label>
                      <select
                        value={formFacilityType}
                        onChange={(e) => setFormFacilityType(e.target.value as Venue['facilityType'])}
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                      >
                        <option value="현지협력교회" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('현지협력교회')}</option>
                        <option value="선교센터" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('선교센터')}</option>
                        <option value="현지학교/교육원" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">현지학교/교육원</option>
                        <option value="마을/사역현장" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('마을/사역현장')}</option>
                        <option value="게스트하우스/수양관" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('게스트하우스/수양관')}</option>
                        <option value="기타" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">기타</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('사역 상태')}</label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as Venue['status'])}
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                      >
                        <option value="사역확정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역확정')}</option>
                        <option value="일정조율중" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">일정조율중</option>
                        <option value="답사예정" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">답사예정</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">수용 인원</label>
                      <input
                        type="number"
                        value={formCapacity}
                        onChange={(e) => setFormCapacity(Number(e.target.value))}
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">사역지 후원금 / 감사헌금 (원)</label>
                      <input
                        type="number"
                        value={formRentalFee}
                        onChange={(e) => setFormRentalFee(Number(e.target.value))}
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">현지 담당 사역자 성명</label>
                      <input
                        type="text"
                        value={formManagerName}
                        onChange={(e) => setFormManagerName(e.target.value)}
                        placeholder="박정우 선교사 / 쏨차이 목사"
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">현지 연락처 (WhatsApp)</label>
                      <input
                        type="text"
                        value={formManagerContact}
                        onChange={(e) => setFormManagerContact(e.target.value)}
                        placeholder="+66-81-234-5678"
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">현지 도로명 / 지역 주소</label>
                      <input
                        type="text"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        placeholder="인도네시아 발리 쿠타/짐바란 사역지 주소"
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">사용 가능 음향/기자재 목록 (쉼표 구분)</label>
                      <input
                        type="text"
                        value={formEquipment}
                        onChange={(e) => setFormEquipment(e.target.value)}
                        placeholder="예: 음향 앰프, 무선 마이크 2기, 빔프로젝터, 전자피아노"
                        className="w-full px-3 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col min-h-[260px] border border-[#E2E8F0] dark:border-[#F7F4ED]/18 rounded-[6px] overflow-hidden bg-white dark:bg-[#211715]">
                    <UniversalRichEditor
                      content={formNotes}
                      onChange={setFormNotes}
                      placeholder={mask(`# 사역 계획 및 현지 문화적 유의사항\n- 현지 방문 전 신발 벗는 예절 준수\n- 어린이 VBS 레크리에이션 공간 확보 확인\n\n### 사역 체크리스트\n- [ ] 마이크 및 스피커 사전 테스트\n- [ ] 선물 증정용 테이블 세팅\n- [ ] 현지인 사역자 감사 헌금 봉투 전달`)}
                      attendees={attendees}
                      accommodations={accommodations}
                      venues={venues}
                      minHeight="260px"
                    />
                  </div>
                </form>
              ) : (
                /* PREVIEW */
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6">
                  {/* Summary Bar - Crisp Architectural Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[15px]">
                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60">
                      <span className="text-[#64748B] dark:text-[#948E82] block text-[13px] font-bold mb-1.5">시설 구분</span>
                      <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                        <Building className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        {mask(selectedVenue?.facilityType)}
                      </span>
                    </div>

                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60">
                      <span className="text-[#64748B] dark:text-[#948E82] block text-[13px] font-bold mb-1.5">수용 인원</span>
                      <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        <span className="font-mono tabular-nums">{selectedVenue?.capacity}명</span>
                      </span>
                    </div>

                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60">
                      <span className="text-[#64748B] dark:text-[#948E82] block text-[13px] font-bold mb-1.5">{mask('담당 사역자')}</span>
                      <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                        <User className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        {mask(selectedVenue?.managerName || '미지정')}
                      </span>
                    </div>

                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60">
                      <span className="text-[#64748B] dark:text-[#948E82] block text-[13px] font-bold mb-1.5">{mask('사역 지원비')}</span>
                      <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5 font-mono tabular-nums">
                        <DollarSign className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        {selectedVenue?.rentalFee ? `₩${formatCurrency(selectedVenue.rentalFee)}` : '무료/지원'}
                      </span>
                    </div>
                  </div>

                  {selectedVenue?.address && (
                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 text-[15px] flex items-center gap-2 text-[#0F172A] dark:text-[#F7F4ED] flex-wrap leading-relaxed">
                      <MapPin className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />
                      <span className="font-semibold">{selectedVenue.address}</span>
                      {selectedVenue.managerContact && (
                        <span className="text-[#475569] dark:text-[#C7C1B5] font-mono tabular-nums text-[14px]">
                          (연락처: {selectedVenue.managerContact})
                        </span>
                      )}
                    </div>
                  )}

                  {selectedVenue?.equipment && (
                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-6 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 text-[15px]">
                      <div className="flex items-center gap-1.5 text-[#0F172A] dark:text-[#F7F4ED] font-bold mb-3 text-[14px]">
                        <Wrench className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        <span>현지 사용 가능 장비 / 기자재</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(Array.isArray(selectedVenue.equipment)
                          ? selectedVenue.equipment
                          : String(selectedVenue.equipment || '').split(',')
                        )
                          .map((e) => e.trim())
                          .filter(Boolean)
                          .map((item, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-white dark:bg-[#211715] text-[#0F172A] dark:text-[#F7F4ED] border border-[#CBD5E1] dark:border-[#F7F4ED]/16 rounded-[4px] text-[13px] font-semibold"
                            >
                              {item}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Notes Markdown Viewer */}
                  <div className="p-6 bg-[#F8FAFC] dark:bg-[#211715] rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60 min-h-[200px]">
                    <h3 className="text-[14px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mb-4 uppercase tracking-wider pb-2 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                      {mask('사역 계획 및 세부 메모')}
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
                      <p className="text-[15px] text-[#64748B] dark:text-[#948E82] italic">등록된 사역 계획 메모가 없습니다.</p>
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
