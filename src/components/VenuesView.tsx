import { useState, useMemo, useEffect, FormEvent } from 'react';
import { useFeedback } from '../context/FeedbackContext';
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
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Save,
  ClipboardList,
  X,
} from 'lucide-react';
import { Venue, ScheduleEvent, Attendee, Accommodation } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { formatCurrency } from '../utils/format';
import { UniversalRichEditor } from './UniversalRichEditor';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { useCamouflage } from '../context/CamouflageContext';
import { BaseModal } from './BaseModal';
import { ModalTabs, ModalTabPanel, ModalTabItem } from './ModalTabs';
import { ActionableEmptyState } from './ActionableEmptyState';

type VenueModalTab = 'basic' | 'ops' | 'notes';

interface VenuesViewProps {
  venues: Venue[];
  events: ScheduleEvent[];
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  onAddVenue: (venue: Partial<Venue>) => Promise<void>;
  onUpdateVenue: (id: string, venue: Partial<Venue>) => Promise<void>;
  onDeleteVenue: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
  canEdit?: boolean;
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
  canEdit = true,
}: VenuesViewProps) {
  const { confirm: confirmDialog } = useFeedback();
  const { mask } = useCamouflage();
  const safeVenues = Array.isArray(venues) ? venues : [];

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Modal & Tabbed Progressive Disclosure State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isNewMode, setIsNewMode] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<VenueModalTab>('basic');
  const [showModalCloseConfirm, setShowModalCloseConfirm] = useState(false);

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

  const selectedVenue = useMemo(() => {
    return safeVenues.find((v) => v?.id === selectedId) || null;
  }, [safeVenues, selectedId]);

  useEffect(() => {
    if (filteredVenues.length > 0) {
      if (!selectedId || !filteredVenues.some((v) => v.id === selectedId)) {
        setSelectedId(filteredVenues[0].id);
      }
    } else {
      setSelectedId(null);
    }
  }, [filteredVenues, selectedId]);

  function populateFormFromVenue(v: Venue) {
    setFormName(v.name || '');
    setFormFacilityType(v.facilityType || '현지협력교회');
    setFormCapacity(v.capacity ?? 80);
    setFormAddress(v.address || '');
    setFormManagerName(v.managerName || '');
    setFormManagerContact(v.managerContact || '');
    setFormEquipment(Array.isArray(v.equipment) ? v.equipment.join(', ') : String(v.equipment || ''));
    setFormRentalFee(v.rentalFee || 0);
    setFormStatus(v.status || '사역확정');
    setFormNotes(v.notes || '');
    setError('');
  }

  const handleOpenCreateModal = () => {
    if (!canEdit) return;
    setIsNewMode(true);
    setActiveModalTab('basic');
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
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (v: Venue) => {
    setIsNewMode(false);
    setActiveModalTab('basic');
    populateFormFromVenue(v);
    setIsFormModalOpen(true);
  };

  // Dirty check while modal is open
  const isDirty = useMemo(() => {
    if (!isFormModalOpen) return false;
    if (isNewMode) {
      return Boolean(formName.trim() || formAddress.trim() || formManagerName.trim() || formNotes.trim());
    }
    if (!selectedVenue) return false;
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
    isFormModalOpen,
    isNewMode,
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

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setError('선교지/사역지명을 입력해주세요. (1단계 기본 사역지 정보)');
      setActiveModalTab('basic');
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
      } else if (selectedId) {
        await onUpdateVenue(selectedId, payload);
        showNotification(`'${formName}' 선교지 정보가 수정되었습니다.`);
      }
      setIsFormModalOpen(false);
      setIsNewMode(false);
    } catch (err: any) {
      setError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedVenue) return;
    const ok = await confirmDialog({
      title: '선교지 삭제',
      message: `'${selectedVenue.name}' 선교지를 삭제하시겠습니까?`,
      confirmLabel: '삭제',
      tone: 'danger',
    });
    if (ok) {
      await onDeleteVenue(selectedVenue.id);
      showNotification(`'${selectedVenue.name}' 선교지가 삭제되었습니다.`);
      setSelectedId(null);
      setMobileShowDetail(false);
    }
  };

  const getStatusBadge = (status: Venue['status'], inverted = false) => {
    switch (status) {
      case '사역확정':
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${
              inverted ? 'text-white dark:text-ink' : 'text-[#15803D] dark:text-[#6EE7B7]'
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
              inverted ? 'text-white dark:text-ink' : 'text-[#1E3A8A] dark:text-[#93C5FD]'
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
              inverted ? 'text-ink-secondary' : 'text-status-amber'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-status-amber" />
            답사예정
          </span>
        );
    }
  };

  const totalVenues = safeVenues.length;
  const confirmedVenues = safeVenues.filter((v) => v.status === '사역확정').length;
  const totalRentalCost = safeVenues.reduce((sum, v) => sum + (v.rentalFee || 0), 0);

  const modalTabs: ModalTabItem<VenueModalTab>[] = [
    {
      id: 'basic',
      label: '1. 기본 사역지 정보',
      icon: <Building className="w-3.5 h-3.5" />,
    },
    {
      id: 'ops',
      label: '2. 담당자·지원금·장비',
      icon: <Wrench className="w-3.5 h-3.5" />,
    },
    {
      id: 'notes',
      label: '3. 사역 계획·메모',
      icon: <ClipboardList className="w-3.5 h-3.5" />,
    },
  ];

  const isTrueEmpty = safeVenues.length === 0;

  return (
    <div className="space-y-8">
      {/* ViewHeader */}
      <ViewHeader
        id="venues-view-header"
        icon={MapPin}
        title={mask('선교지 / 사역지 관리')}
        badge={`총 ${totalVenues}개소`}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-ink-secondary">
            <span>
              {mask('사역확정')}{' '}
              <strong className="text-[#15803D] dark:text-[#6EE7B7] font-extrabold font-mono tabular-nums">
                {confirmedVenues}개소
              </strong>
            </span>
            <span className="text-ink-muted">|</span>
            <span>
              {mask('사역지원/후원금')}{' '}
              <strong className="text-accent font-extrabold font-mono tabular-nums">
                ₩{formatCurrency(totalRentalCost)}
              </strong>
            </span>
          </div>
        }
        actions={
          canEdit ? (
            <button
              type="button"
              id="btn-new-venue"
              onClick={handleOpenCreateModal}
              className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
              title="신규 선교지 등록"
              aria-label="신규 선교지 등록"
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-elevated border border-line text-[12px] font-bold text-ink-secondary">
              열람 전용
            </span>
          )
        }
      />

      {saveNotice && (
        <div className="px-4 py-3 bg-accent-soft border border-accent-soft-border text-accent dark:bg-highlight-soft dark:border-accent dark:text-ink text-[14px] font-bold rounded-[6px] flex items-center gap-2">
          <Check className="w-4 h-4 text-accent shrink-0 stroke-[2.5]" />
          <span>{saveNotice}</span>
        </div>
      )}

      {isTrueEmpty ? (
        <div className="bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none">
          <ActionableEmptyState
            icon={<Compass className="w-7 h-7" />}
            title="아직 등록된 선교지 / 사역지가 없습니다"
            description="현지 협력교회, 선교센터, 학교 및 아웃리치 현장의 위치, 수용 인원, 현지 담당자 연락망과 사용 가능 음향·기자재를 등록해 두세요."
            primaryAction={
              canEdit
                ? {
                    label: '+ 첫 사역지 등록하기',
                    icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                    onClick: handleOpenCreateModal,
                  }
                : undefined
            }
          />
        </div>
      ) : (
        /* Master-Detail Split Layout */
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* LEFT PANEL */}
          <div
            className={`w-full lg:w-[360px] lg:shrink-0 bg-surface rounded-[6px] border-x border-b border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden ${
              mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="p-4 border-b border-line bg-elevated space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={mask('사역지명, 구분, 주소, 담당 사역자 검색...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-surface dark:bg-elevated text-ink placeholder-ink-muted dark:placeholder-ink-muted border border-line-strong rounded-[4px] focus:outline-hidden focus:border-accent"
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-[13px]">
                <div className="flex items-center gap-1.5 bg-surface dark:bg-elevated px-2.5 py-2 rounded-[4px] border border-line-strong flex-1">
                  <Filter className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-transparent border-0 text-[13px] font-medium text-ink focus:outline-hidden cursor-pointer"
                  >
                    <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역 상태')}: 전체</option>
                    <option value="사역확정" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역확정')}</option>
                    <option value="일정조율중" className="bg-white text-ink dark:bg-surface dark:text-ink">일정조율중</option>
                    <option value="답사예정" className="bg-white text-ink dark:bg-surface dark:text-ink">답사예정</option>
                  </select>
                </div>

                <div className="text-[13px] font-bold text-ink-muted font-mono tabular-nums shrink-0 px-1">
                  {filteredVenues.length}개 {mask('사역지')}
                </div>
              </div>
            </div>

            {/* Venues Scrollable List */}
            <div className="flex flex-col divide-y divide-line max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
              {filteredVenues.length === 0 ? (
                <ActionableEmptyState
                  compact
                  icon={<Search className="w-5 h-5" />}
                  title="검색된 사역지가 없습니다"
                  description="필터를 초기화하거나 새 선교지를 등록하세요."
                  primaryAction={{
                    label: '필터 초기화',
                    icon: <RotateCcw className="w-3.5 h-3.5" />,
                    onClick: () => {
                      setSearchTerm('');
                      setStatusFilter('전체');
                    },
                  }}
                  secondaryAction={
                    canEdit
                      ? {
                          label: '+ 사역지 등록',
                          icon: <Plus className="w-3.5 h-3.5" />,
                          onClick: handleOpenCreateModal,
                        }
                      : undefined
                  }
                />
              ) : (
                filteredVenues.map((v) => {
                  const isSelected = selectedId === v.id;

                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(v.id);
                        setMobileShowDetail(true);
                      }}
                      className={`w-full min-h-[54px] px-4 py-3.5 text-left transition cursor-pointer select-none flex items-center ${
                        isSelected
                          ? 'bg-accent-soft dark:bg-elevated text-ink font-bold ring-1 ring-inset ring-accent/25 dark:ring-accent/30'
                          : 'bg-surface hover:bg-surface-hover text-ink'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2.5 w-full">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="font-bold text-[15px] truncate text-ink"
                            title={mask(v.name)}
                          >
                            {mask(v.name)}
                          </span>
                          <span className="text-[13px] font-medium shrink-0 text-ink-muted">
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

          {/* RIGHT PANEL: Details Preview */}
          <div
            className={`flex-1 w-full bg-surface rounded-[6px] border-x border-b border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden min-h-[550px] ${
              !mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {!selectedVenue ? (
              <ActionableEmptyState
                className="flex-1"
                icon={<MapPin className="w-7 h-7" />}
                title="선택된 사역지가 없습니다"
                description="좌측 목록에서 사역지를 선택하여 상세 정보 및 기자재·유의사항을 확인하거나, 새 사역지를 등록해 보세요."
                primaryAction={
                  canEdit
                    ? {
                        label: '+ 신규 선교지 등록',
                        icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                        onClick: handleOpenCreateModal,
                      }
                    : undefined
                }
              />
            ) : (
              <div className="flex-1 flex flex-col h-full overflow-hidden p-6 gap-6">
                {/* View Header */}
                <div className="shrink-0 flex items-center justify-between gap-3 pb-4 border-b border-line">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="lg:hidden p-2 rounded-[4px] text-ink-secondary hover:text-ink bg-white hover:bg-[#F1F5F9] border border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong transition cursor-pointer"
                      title="목록으로 돌아가기"
                      aria-label="목록으로 돌아가기"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-3 truncate">
                      <h2 className="text-[20px] sm:text-[24px] font-extrabold text-ink tracking-tight truncate">
                        {mask(selectedVenue.name)}
                      </h2>
                      <div className="shrink-0">{getStatusBadge(selectedVenue.status)}</div>
                    </div>
                  </div>

                  {canEdit && (
                    <UniversalActionGroup
                      mode="view"
                      onToggleMode={() => handleOpenEditModal(selectedVenue)}
                      editModeLabel="수정"
                      onDelete={handleDelete}
                      deleteLabel="삭제"
                      deleteTitle="사역지 삭제"
                    />
                  )}
                </div>

                {/* PREVIEW */}
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6">
                  {/* Summary Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[15px]">
                    <div className="bg-elevated p-4 rounded-[6px] border border-line border-t-2 border-t-accent">
                      <span className="text-ink-muted block text-[13px] font-bold mb-1.5">시설 구분</span>
                      <span className="font-extrabold text-ink flex items-center gap-1.5">
                        <Building className="w-4 h-4 text-accent" />
                        {mask(selectedVenue.facilityType)}
                      </span>
                    </div>

                    <div className="bg-elevated p-4 rounded-[6px] border border-line border-t-2 border-t-accent">
                      <span className="text-ink-muted block text-[13px] font-bold mb-1.5">수용 인원</span>
                      <span className="font-extrabold text-ink flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-accent" />
                        <span className="font-mono tabular-nums">{selectedVenue.capacity}명</span>
                      </span>
                    </div>

                    <div className="bg-elevated p-4 rounded-[6px] border border-line border-t-2 border-t-accent">
                      <span className="text-ink-muted block text-[13px] font-bold mb-1.5">{mask('담당 사역자')}</span>
                      <span className="font-extrabold text-ink flex items-center gap-1.5">
                        <User className="w-4 h-4 text-accent" />
                        {mask(selectedVenue.managerName || '미지정')}
                      </span>
                    </div>

                    <div className="bg-elevated p-4 rounded-[6px] border border-line border-t-2 border-t-accent">
                      <span className="text-ink-muted block text-[13px] font-bold mb-1.5">{mask('사역 지원비')}</span>
                      <span className="font-extrabold text-ink flex items-center gap-1.5 font-mono tabular-nums">
                        <DollarSign className="w-4 h-4 text-accent" />
                        {selectedVenue.rentalFee ? `₩${formatCurrency(selectedVenue.rentalFee)}` : '무료/지원'}
                      </span>
                    </div>
                  </div>

                  {selectedVenue.address && (
                    <div className="bg-elevated p-4 rounded-[6px] border border-line text-[15px] flex items-center gap-2 text-ink flex-wrap leading-relaxed">
                      <MapPin className="w-4 h-4 text-accent shrink-0" />
                      <span className="font-semibold">{selectedVenue.address}</span>
                      {selectedVenue.managerContact && (
                        <span className="text-ink-secondary font-mono tabular-nums text-[14px]">
                          (연락처: {selectedVenue.managerContact})
                        </span>
                      )}
                    </div>
                  )}

                  {selectedVenue.equipment && (
                    <div className="bg-elevated p-6 rounded-[6px] border border-line text-[15px]">
                      <div className="flex items-center gap-1.5 text-ink font-bold mb-3 text-[14px]">
                        <Wrench className="w-4 h-4 text-accent" />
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
                              className="px-3 py-1 bg-white dark:bg-sub text-ink border border-line-strong rounded-[4px] text-[13px] font-semibold"
                            >
                              {item}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Notes Markdown Viewer */}
                  <div className="p-6 bg-elevated rounded-[6px] border border-line border-t-2 border-t-accent min-h-[200px]">
                    <h3 className="text-[14px] font-extrabold text-ink mb-4 uppercase tracking-wider pb-2 border-b border-line">
                      {mask('사역 계획 및 세부 메모')}
                    </h3>
                    {selectedVenue.notes ? (
                      <UniversalRichEditor
                        content={selectedVenue.notes}
                        editable={false}
                        attendees={attendees}
                        accommodations={accommodations}
                        venues={venues}
                      />
                    ) : (
                      <p className="text-[15px] text-ink-muted italic">등록된 사역 계획 메모가 없습니다.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3-Step Progressive Disclosure Venue Create/Edit Modal */}
      <BaseModal
        isOpen={isFormModalOpen}
        onClose={handleRequestCloseModal}
        size="lg"
        fixedBodyHeight="h-[min(450px,60dvh)]"
        preventClose={isSaving}
        icon={<MapPin className="w-4 h-4" />}
        title={isNewMode ? mask('신규 선교지/사역지 등록') : `'${formName || selectedVenue?.name}' 사역지 수정`}
        subtitle="1단계 기본 정보 입력 후 바로 저장하거나, 현지 담당자·장비·사역 메모를 이어서 입력할 수 있습니다."
        onSubmit={handleSave}
        noValidate
        subHeader={
          <ModalTabs
            tabs={modalTabs}
            activeTab={activeModalTab}
            onChange={(tabId) => setActiveModalTab(tabId as VenueModalTab)}
            variant="underline"
            idPrefix="venue-form"
            rightSlot={
              <span className="text-[11px] font-mono font-bold text-ink-muted tabular-nums hidden sm:inline">
                {activeModalTab === 'basic' ? 'STEP 1/3' : activeModalTab === 'ops' ? 'STEP 2/3' : 'STEP 3/3'}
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
                  onClick={() => setActiveModalTab(activeModalTab === 'notes' ? 'ops' : 'basic')}
                  className="px-3 py-2 rounded-[6px] bg-white hover:bg-[#F1F5F9] text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>이전 단계</span>
                </button>
              )}
              {activeModalTab !== 'notes' && (
                <button
                  type="button"
                  onClick={() => setActiveModalTab(activeModalTab === 'basic' ? 'ops' : 'notes')}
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
                title={isSaving ? '저장 중...' : isNewMode ? '사역지 등록 저장' : '변경사항 저장'}
                aria-label={isSaving ? '저장 중...' : isNewMode ? '사역지 등록 저장' : '변경사항 저장'}
                className="w-9 h-9 rounded-[6px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer inline-flex items-center justify-center shadow-xs disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {error && (
            <div className="px-4 py-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] dark:bg-status-coral-soft dark:border-[#FCA5A5]/45 dark:text-[#FCA5A5] text-[13.5px] font-semibold rounded-[6px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: Basic Site Info */}
          <ModalTabPanel tabId="basic" activeTab={activeModalTab} idPrefix="venue-form" keepMounted>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14.5px]">
              <div className="sm:col-span-2">
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  {mask('사역지/선교지명')} <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={mask('예: 발리 케이웨이브 미션 선교센터')}
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  {mask('시설/사역지 형태')}
                </label>
                <select
                  value={formFacilityType}
                  onChange={(e) => setFormFacilityType(e.target.value as Venue['facilityType'])}
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-hidden focus:border-accent cursor-pointer"
                >
                  <option value="현지협력교회" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('현지협력교회')}</option>
                  <option value="선교센터" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('선교센터')}</option>
                  <option value="현지학교/교육원" className="bg-white text-ink dark:bg-surface dark:text-ink">현지학교/교육원</option>
                  <option value="마을/사역현장" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('마을/사역현장')}</option>
                  <option value="게스트하우스/수양관" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('게스트하우스/수양관')}</option>
                  <option value="기타" className="bg-white text-ink dark:bg-surface dark:text-ink">기타</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  {mask('사역 상태')}
                </label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as Venue['status'])}
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-hidden focus:border-accent cursor-pointer"
                >
                  <option value="사역확정" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역확정')}</option>
                  <option value="일정조율중" className="bg-white text-ink dark:bg-surface dark:text-ink">일정조율중</option>
                  <option value="답사예정" className="bg-white text-ink dark:bg-surface dark:text-ink">답사예정</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">수용 인원 (명)</label>
                <input
                  type="number"
                  min={0}
                  value={formCapacity}
                  onChange={(e) => setFormCapacity(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">현지 도로명 / 지역 주소</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="인도네시아 발리 쿠타/짐바란 사역지 주소"
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>
            </div>
          </ModalTabPanel>

          {/* TAB 2: Contact, Budget & Equipment */}
          <ModalTabPanel tabId="ops" activeTab={activeModalTab} idPrefix="venue-form" keepMounted>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14.5px]">
              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">현지 담당 사역자 성명</label>
                <input
                  type="text"
                  value={formManagerName}
                  onChange={(e) => setFormManagerName(e.target.value)}
                  placeholder="박정우 선교사 / 쏨차이 목사"
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">현지 연락처 (WhatsApp)</label>
                <input
                  type="text"
                  value={formManagerContact}
                  onChange={(e) => setFormManagerContact(e.target.value)}
                  placeholder="+66-81-234-5678"
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted font-mono tabular-nums focus:outline-hidden focus:border-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">사역지 후원금 / 감사헌금 (원)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={formRentalFee}
                  onChange={(e) => setFormRentalFee(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-hidden focus:border-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">사용 가능 음향/기자재 목록 (쉼표 구분)</label>
                <input
                  type="text"
                  value={formEquipment}
                  onChange={(e) => setFormEquipment(e.target.value)}
                  placeholder="예: 음향 앰프, 무선 마이크 2기, 빔프로젝터, 전자피아노"
                  className="w-full px-3 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>
            </div>
          </ModalTabPanel>

          {/* TAB 3: Rich Notes & Checklist */}
          <ModalTabPanel tabId="notes" activeTab={activeModalTab} idPrefix="venue-form" keepMounted>
            <div className="border border-line rounded-[6px] overflow-hidden bg-white dark:bg-sub">
              <UniversalRichEditor
                content={formNotes}
                onChange={setFormNotes}
                placeholder={mask(`# 사역 계획 및 현지 문화적 유의사항\n- 현지 방문 전 신발 벗는 예절 준수\n- 어린이 VBS 레크리에이션 공간 확보 확인\n\n### 사역 체크리스트\n- [ ] 마이크 및 스피커 사전 테스트\n- [ ] 선물 증정용 테이블 세팅`)}
                attendees={attendees}
                accommodations={accommodations}
                venues={venues}
                minHeight="250px"
              />
            </div>
          </ModalTabPanel>
        </div>
      </BaseModal>

      <UnsavedChangesModal
        isOpen={showModalCloseConfirm}
        targetName="사역지 입력 창 닫기"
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
    </div>
  );
}
