import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import { useFeedback } from '../context/FeedbackContext';
import {
  Car,
  Plus,
  MapPin,
  Phone,
  Calendar,
  Users,
  Clock,
  Search,
  Check,
  AlertCircle,
  ArrowLeft,
  UserCheck,
  Tag,
  X,
  Printer,
  Compass,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Save,
  Route,
} from 'lucide-react';
import { Vehicle, Attendee } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { MarkdownContentRenderer } from './markdown/MarkdownContentRenderer';
import { MarkdownToolbar } from './markdown/MarkdownToolbar';
import { SlashMentionDropdown } from './SlashMentionDropdown';
import { useSlashMention } from '../hooks/useSlashMention';
import { formatCurrency } from '../utils/format';
import { useSecurityCamouflage, CamouflageText } from '../context/SecurityCamouflageContext';
import { BaseModal } from './BaseModal';
import { ModalTabs, ModalTabPanel, ModalTabItem } from './ModalTabs';
import { ActionableEmptyState } from './ActionableEmptyState';
import { UnsavedChangesModal } from './UnsavedChangesModal';

type VehicleModalTab = 'spec' | 'route' | 'passengers';

interface VehiclesViewProps {
  vehicles: Vehicle[];
  attendees: Attendee[];
  onAddVehicle: (veh: Partial<Vehicle>) => Promise<Vehicle | void>;
  onUpdateVehicle: (id: string, veh: Partial<Vehicle>) => Promise<Vehicle | void>;
  onDeleteVehicle: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
  canEdit?: boolean;
}

const VEHICLE_TYPES: Vehicle['type'][] = [
  '선교버스(45인승)',
  '중형버스(25인승)',
  '팀 전용밴(11~15인승)',
  '현지 렌트/픽업차량',
  '화물/사역물품차량',
  '기타',
];

const VEHICLE_STATUSES: Vehicle['status'][] = ['운행중', '배차완료', '대기중', '정비중', '운행종료'];

export function VehiclesView({
  vehicles = [],
  attendees = [],
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  onDirtyChange,
  canEdit = true,
}: VehiclesViewProps) {
  const { confirm: confirmDialog } = useFeedback();
  const { mask } = useSecurityCamouflage();
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const safeAttendees = Array.isArray(attendees) ? attendees : [];

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('전체');
  const [statusFilter, setStatusFilter] = useState<string>('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Modal & Tabbed Progressive Disclosure State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isNewMode, setIsNewMode] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<VehicleModalTab>('spec');
  const [showModalCloseConfirm, setShowModalCloseConfirm] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formLicensePlate, setFormLicensePlate] = useState('');
  const [formCapacity, setFormCapacity] = useState<number>(11);
  const [formType, setFormType] = useState<Vehicle['type']>('팀 전용밴(11~15인승)');
  const [formDriverName, setFormDriverName] = useState('');
  const [formDriverContact, setFormDriverContact] = useState('');
  const [formRentalCompany, setFormRentalCompany] = useState('');
  const [formDepartureLocation, setFormDepartureLocation] = useState('');
  const [formDestination, setFormDestination] = useState('');
  const [formOperationDate, setFormOperationDate] = useState('2026-09-15');
  const [formDepartureTime, setFormDepartureTime] = useState('09:00');
  const [formReturnTime, setFormReturnTime] = useState('18:00');
  const [formAssignedAttendeeIds, setFormAssignedAttendeeIds] = useState<string[]>([]);
  const [formCost, setFormCost] = useState<number>(0);
  const [formStatus, setFormStatus] = useState<Vehicle['status']>('대기중');
  const [formNotes, setFormNotes] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Filtering
  const filteredVehicles = useMemo(() => {
    return safeVehicles.filter((v) => {
      if (!v) return false;
      const matchesSearch =
        (v.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.model || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.licensePlate || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.driverName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.driverContact || '').includes(searchTerm) ||
        (v.departureLocation && v.departureLocation.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (v.destination && v.destination.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = typeFilter === '전체' || v.type === typeFilter;
      const matchesStatus = statusFilter === '전체' || v.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [safeVehicles, searchTerm, typeFilter, statusFilter]);

  const selectedVehicle = useMemo(() => {
    return safeVehicles.find((v) => v?.id === selectedId) || null;
  }, [safeVehicles, selectedId]);

  const assignedAttendees = useMemo(() => {
    if (!selectedVehicle) return [];
    return safeAttendees.filter((att) =>
      att && selectedVehicle.assignedAttendeeIds?.includes(att.id)
    );
  }, [safeAttendees, selectedVehicle]);

  useEffect(() => {
    if (filteredVehicles.length > 0) {
      if (!selectedId || !filteredVehicles.some((v) => v.id === selectedId)) {
        setSelectedId(filteredVehicles[0].id);
      }
    } else {
      setSelectedId(null);
    }
  }, [filteredVehicles, selectedId]);

  const populateFormFromVehicle = (v: Vehicle) => {
    setFormName(v.name || '');
    setFormModel(v.model || '');
    setFormLicensePlate(v.licensePlate || '');
    setFormCapacity(v.capacity || 11);
    setFormType(v.type || '팀 전용밴(11~15인승)');
    setFormDriverName(v.driverName || '');
    setFormDriverContact(v.driverContact || '');
    setFormRentalCompany(v.rentalCompany || '');
    setFormDepartureLocation(v.departureLocation || '');
    setFormDestination(v.destination || '');
    setFormOperationDate(v.operationDate || '2026-09-15');
    setFormDepartureTime(v.departureTime || '09:00');
    setFormReturnTime(v.returnTime || '18:00');
    setFormAssignedAttendeeIds(v.assignedAttendeeIds || []);
    setFormCost(v.cost || 0);
    setFormStatus(v.status || '대기중');
    setFormNotes(v.notes || '');
    setError('');
  };

  const handleOpenCreateModal = () => {
    if (!canEdit) return;
    setIsNewMode(true);
    setActiveModalTab('spec');
    setFormName('');
    setFormModel('');
    setFormLicensePlate('');
    setFormCapacity(11);
    setFormType('팀 전용밴(11~15인승)');
    setFormDriverName('');
    setFormDriverContact('');
    setFormRentalCompany('');
    setFormDepartureLocation('');
    setFormDestination('');
    setFormOperationDate('2026-09-15');
    setFormDepartureTime('09:00');
    setFormReturnTime('18:00');
    setFormAssignedAttendeeIds([]);
    setFormCost(0);
    setFormStatus('대기중');
    setFormNotes('### 운행 및 배차 메모\n- [ ] 탑승자 명단 확인\n- [ ] 차량 사전 점검 및 유류 상태 확인\n- [ ] 기사 연락망 사전 통화 완료');
    setError('');
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (v: Vehicle) => {
    setIsNewMode(false);
    setActiveModalTab('spec');
    populateFormFromVehicle(v);
    setIsFormModalOpen(true);
  };

  // Dirty check while modal is open
  const isDirty = useMemo(() => {
    if (!isFormModalOpen) return false;
    if (isNewMode) {
      return Boolean(formName.trim() || formLicensePlate.trim() || formDriverName.trim());
    }
    if (!selectedVehicle) return false;
    return (
      formName !== selectedVehicle.name ||
      formModel !== selectedVehicle.model ||
      formLicensePlate !== selectedVehicle.licensePlate ||
      formCapacity !== selectedVehicle.capacity ||
      formType !== selectedVehicle.type ||
      formDriverName !== selectedVehicle.driverName ||
      formDriverContact !== selectedVehicle.driverContact ||
      formRentalCompany !== (selectedVehicle.rentalCompany || '') ||
      formDepartureLocation !== (selectedVehicle.departureLocation || '') ||
      formDestination !== (selectedVehicle.destination || '') ||
      formOperationDate !== (selectedVehicle.operationDate || '') ||
      formDepartureTime !== (selectedVehicle.departureTime || '') ||
      formReturnTime !== (selectedVehicle.returnTime || '') ||
      formCost !== (selectedVehicle.cost || 0) ||
      formStatus !== selectedVehicle.status ||
      formNotes !== (selectedVehicle.notes || '') ||
      JSON.stringify(formAssignedAttendeeIds) !== JSON.stringify(selectedVehicle.assignedAttendeeIds || [])
    );
  }, [
    isFormModalOpen,
    isNewMode,
    selectedVehicle,
    formName,
    formModel,
    formLicensePlate,
    formCapacity,
    formType,
    formDriverName,
    formDriverContact,
    formRentalCompany,
    formDepartureLocation,
    formDestination,
    formOperationDate,
    formDepartureTime,
    formReturnTime,
    formCost,
    formStatus,
    formNotes,
    formAssignedAttendeeIds,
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

  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setError('차량명(식별명)을 입력해주세요. (1단계 차량 기본·제원)');
      setActiveModalTab('spec');
      return;
    }
    if (formCapacity < 1) {
      setError('승차 정원은 최소 1명 이상이어야 합니다.');
      setActiveModalTab('spec');
      return;
    }

    try {
      setIsSaving(true);
      setError('');

      const vehicleData: Partial<Vehicle> = {
        name: formName.trim(),
        model: formModel.trim() || '일반 승합/수송차',
        licensePlate: formLicensePlate.trim(),
        capacity: Number(formCapacity),
        type: formType,
        driverName: formDriverName.trim(),
        driverContact: formDriverContact.trim(),
        rentalCompany: formRentalCompany.trim(),
        departureLocation: formDepartureLocation.trim(),
        destination: formDestination.trim(),
        operationDate: formOperationDate,
        departureTime: formDepartureTime,
        returnTime: formReturnTime,
        assignedAttendeeIds: formAssignedAttendeeIds,
        cost: Number(formCost) || 0,
        status: formStatus,
        notes: formNotes,
      };

      if (isNewMode) {
        await onAddVehicle(vehicleData);
      } else if (selectedId) {
        await onUpdateVehicle(selectedId, vehicleData);
      }

      setIsFormModalOpen(false);
      setIsNewMode(false);
      setSaveNotice('차량 정보가 성공적으로 저장되었습니다.');
      setTimeout(() => setSaveNotice(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.';
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    const ok = await confirmDialog({
      title: '수송 차량 삭제',
      message: '이 차량 정보를 삭제하시겠습니까?',
      confirmLabel: '삭제',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await onDeleteVehicle(selectedId);
      setSelectedId(null);
      setMobileShowDetail(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다.';
      setError(msg);
    }
  };

  const handleToggleCheckItem = (index: number) => {
    if (!selectedVehicle) return;
    const lines = (selectedVehicle.notes || '').split('\n');
    let taskCount = 0;
    const newLines = lines.map((line) => {
      const checkMatch = line.match(/^(\s*[-*]\s*)\[([ xX])\](\s+.*)$/);
      if (checkMatch) {
        if (taskCount === index) {
          const isChecked = checkMatch[2].toLowerCase() === 'x';
          taskCount++;
          return `${checkMatch[1]}[${isChecked ? ' ' : 'x'}]${checkMatch[3]}`;
        }
        taskCount++;
      }
      return line;
    });

    const newContent = newLines.join('\n');
    onUpdateVehicle(selectedVehicle.id, { notes: newContent }).catch(console.error);
  };

  const handleTogglePassengerInModal = (attId: string) => {
    setFormAssignedAttendeeIds((prev) =>
      prev.includes(attId) ? prev.filter((id) => id !== attId) : [...prev, attId]
    );
  };

  const handleRemovePassengerFromPreview = (attId: string) => {
    if (!selectedVehicle) return;
    const updated = (selectedVehicle.assignedAttendeeIds || []).filter((id) => id !== attId);
    onUpdateVehicle(selectedVehicle.id, { assignedAttendeeIds: updated }).catch(console.error);
  };

  const getStatusBadge = (status: Vehicle['status']) => {
    switch (status) {
      case '운행중':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-status-emerald">
            <span className="w-2 h-2 rounded-full bg-status-emerald" />
            운행중
          </span>
        );
      case '배차완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-status-blue">
            <span className="w-2 h-2 rounded-full bg-status-blue" />
            배차완료
          </span>
        );
      case '대기중':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-status-amber">
            <span className="w-2 h-2 rounded-full bg-status-amber" />
            대기중
          </span>
        );
      case '정비중':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-status-coral">
            <span className="w-2 h-2 rounded-full bg-status-coral" />
            정비중
          </span>
        );
      case '운행종료':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted">
            <span className="w-2 h-2 rounded-full bg-ink-muted" />
            운행종료
          </span>
        );
    }
  };

  // Total KPIs
  const totalVehiclesCount = safeVehicles.length;
  const activeVehiclesCount = safeVehicles.filter(
    (v) => v.status === '운행중' || v.status === '배차완료'
  ).length;
  const totalCapacity = safeVehicles.reduce((sum, v) => sum + (v.capacity || 0), 0);
  const totalAssigned = safeVehicles.reduce(
    (sum, v) => sum + (v.assignedAttendeeIds?.length || 0),
    0
  );
  const totalCost = safeVehicles.reduce((sum, v) => sum + (v.cost || 0), 0);

  const modalTabs: ModalTabItem<VehicleModalTab>[] = [
    {
      id: 'spec',
      label: '1. 차량 기본·제원',
      icon: <Car className="w-3.5 h-3.5" />,
    },
    {
      id: 'route',
      label: '2. 운행·기사·노선',
      icon: <Route className="w-3.5 h-3.5" />,
    },
    {
      id: 'passengers',
      label: '3. 탑승객·운행 메모',
      icon: <Users className="w-3.5 h-3.5" />,
      badge: `${formAssignedAttendeeIds.length}/${formCapacity}`,
    },
  ];

  const isTrueEmpty = safeVehicles.length === 0;

  return (
    <div className="space-y-8">
      {/* 1. View Header with Key KPIs and Icon-Only Actions */}
      <ViewHeader
        icon={Car}
        title="이동·수송 차량 관리"
        badge={`${totalVehiclesCount}대 운행`}
        subtitle={mask('사역지 이동 밴, 선교 버스, 공항 픽업 및 사역 물품 수송 배차 총괄')}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-ink-secondary">
            <span>
              배정 인원:{' '}
              <strong className="text-ink font-extrabold font-mono tabular-nums">
                {totalAssigned} / {totalCapacity}명
              </strong>
            </span>
            <span className="text-ink-muted">·</span>
            <span>
              가동 차량:{' '}
              <strong className="text-accent font-extrabold font-mono tabular-nums">{activeVehiclesCount}대</strong>
            </span>
            {totalCost > 0 && (
              <>
                <span className="text-ink-muted hidden md:inline">·</span>
                <span className="hidden md:inline">
                  총 임차/유류비: <strong className="text-ink font-extrabold font-mono tabular-nums">₩{formatCurrency(totalCost)}</strong>
                </span>
              </>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            {!canEdit && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-elevated border border-line text-[12px] font-bold text-ink-secondary mr-1">
                열람 전용
              </span>
            )}
            <button
              type="button"
              id="btn-print-vehicles"
              onClick={() => window.print()}
              className="w-9 h-9 rounded-[4px] text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border border-line-strong hover:border-accent dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
              title="차량 운행 및 배차 목록 인쇄"
              aria-label="차량 운행 및 배차 목록 인쇄"
            >
              <Printer className="w-4 h-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                id="btn-new-vehicle"
                onClick={handleOpenCreateModal}
                className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
                title="신규 차량 등록"
                aria-label="신규 차량 등록"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        }
      />

      {saveNotice && (
        <div className="px-4 py-3 bg-accent-soft border border-accent-soft-border text-accent dark:bg-highlight-soft dark:border-accent dark:text-ink text-[14px] font-bold rounded-[6px] flex items-center gap-2">
          <Check className="w-4 h-4 text-status-emerald dark:text-accent shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {isTrueEmpty ? (
        <div className="bg-surface border border-line border-t-2 border-t-accent rounded-[6px] shadow-xs dark:shadow-none">
          <ActionableEmptyState
            icon={<Car className="w-7 h-7" />}
            title="아직 등록된 이동·수송 차량이 없습니다"
            description="공항 픽업 밴, 사역지 이동 버스, 물품 수송 차량의 차량번호·기사 연락처·노선 및 팀원 탑승 배정 명단을 체계적으로 관리해 보세요."
            primaryAction={
              canEdit
                ? {
                    label: '+ 첫 차량 등록하기',
                    icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                    onClick: handleOpenCreateModal,
                  }
                : undefined
            }
          />
        </div>
      ) : (
        /* 2. Master-Detail 2-Column Responsive Layout */
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Left Column: Master List */}
          <div
            className={`w-full lg:w-[360px] lg:shrink-0 bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] flex flex-col overflow-hidden ${
              mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="p-4 border-b border-line bg-elevated space-y-3">
              {/* Search bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  id="vehicle-search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="차량명, 차종, 번호, 기사명 검색..."
                  className="w-full pl-9 pr-8 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent transition"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink dark:text-ink-muted dark:hover:text-ink p-0.5 cursor-pointer"
                    title="검색어 지우기"
                    aria-label="검색어 지우기"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Type & Status Filter Dropdowns */}
              <div className="grid grid-cols-2 gap-2 text-[13px]">
                <div className="flex items-center bg-surface dark:bg-elevated px-2.5 py-2 border border-line-strong rounded-[4px]">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full bg-transparent border-0 text-[13px] font-semibold text-ink focus:outline-hidden cursor-pointer"
                  >
                    <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">모든 차종</option>
                    {VEHICLE_TYPES.map((t) => (
                      <option key={t} value={t} className="bg-white text-ink dark:bg-surface dark:text-ink">{mask(t)}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center bg-surface dark:bg-elevated px-2.5 py-2 border border-line-strong rounded-[4px]">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-transparent border-0 text-[13px] font-semibold text-ink focus:outline-hidden cursor-pointer"
                  >
                    <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">모든 운행상태</option>
                    {VEHICLE_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-white text-ink dark:bg-surface dark:text-ink">{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between text-[13px] font-semibold text-ink-muted px-0.5">
                <span>
                  총 <strong className="text-ink font-extrabold tabular-nums">{filteredVehicles.length}</strong>대
                </span>
              </div>
            </div>

            {/* Vehicle Card List */}
            <div className="divide-y divide-line max-h-[calc(100vh-290px)] min-h-[440px] overflow-y-auto custom-scrollbar">
              {filteredVehicles.length === 0 ? (
                <ActionableEmptyState
                  compact
                  icon={<Search className="w-5 h-5" />}
                  title="검색된 차량이 없습니다"
                  description="필터를 초기화하거나 새 차량을 등록하세요."
                  primaryAction={{
                    label: '필터 초기화',
                    icon: <RotateCcw className="w-3.5 h-3.5" />,
                    onClick: () => {
                      setSearchTerm('');
                      setTypeFilter('전체');
                      setStatusFilter('전체');
                    },
                  }}
                  secondaryAction={
                    canEdit
                      ? {
                          label: '+ 차량 등록',
                          icon: <Plus className="w-3.5 h-3.5" />,
                          onClick: handleOpenCreateModal,
                        }
                      : undefined
                  }
                />
              ) : (
                filteredVehicles.map((veh) => {
                  const isSelected = veh.id === selectedId;
                  const assignedCount = veh.assignedAttendeeIds?.length || 0;
                  const capacity = veh.capacity || 1;

                  return (
                    <div
                      key={veh.id}
                      id={`vehicle-card-${veh.id}`}
                      onClick={() => {
                        setSelectedId(veh.id);
                        setMobileShowDetail(true);
                      }}
                      className={`px-4 py-3.5 min-h-[54px] text-left transition cursor-pointer select-none flex items-center ${
                        isSelected
                          ? 'bg-accent-soft dark:bg-elevated text-ink font-bold ring-1 ring-inset ring-accent/25 dark:ring-accent/30'
                          : 'bg-surface hover:bg-surface-hover text-ink'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-extrabold truncate tracking-tight text-ink">
                            <CamouflageText original={veh.name} />
                          </h3>
                        </div>
                        <span className={`text-[13px] font-mono tabular-nums font-bold shrink-0 ${isSelected ? 'text-accent' : 'text-ink-muted'}`}>
                          {assignedCount}/{capacity}인
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Detail Preview */}
          <div
            className={`flex-1 w-full bg-surface border-t-2 border-t-accent border-x border-b border-line shadow-xs dark:shadow-none rounded-[6px] p-6 flex flex-col gap-6 min-h-[580px] ${
              !mobileShowDetail && !selectedVehicle ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Mobile Back Button */}
            <div className="flex items-center justify-between pb-3 border-b border-line lg:hidden">
              <button
                type="button"
                onClick={() => setMobileShowDetail(false)}
                className="w-8 h-8 text-ink-secondary hover:text-ink bg-surface hover:bg-surface-hover-strong border border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong rounded-[4px] flex items-center justify-center transition cursor-pointer"
                title="목록으로 돌아가기"
                aria-label="목록으로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[15px] font-extrabold text-ink">
                차량 상세 정보
              </span>
              <div className="w-8" />
            </div>

            {!selectedVehicle ? (
              <ActionableEmptyState
                className="flex-1"
                icon={<Car className="w-7 h-7" />}
                title="선택된 차량이 없습니다"
                description="좌측 목록에서 차량을 선택하여 운행 경로와 탑승객 명단을 확인하거나, 신규 차량을 등록하세요."
                primaryAction={
                  canEdit
                    ? {
                        label: '+ 신규 차량 등록',
                        icon: <Plus className="w-4 h-4" />,
                        onClick: handleOpenCreateModal,
                      }
                    : undefined
                }
              />
            ) : (
              <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-line flex-wrap">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-accent-soft text-accent border border-accent-soft-border dark:bg-elevated dark:text-accent flex items-center justify-center shrink-0 dark:border-line-strong rounded-[4px]">
                      <Car className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[20px] sm:text-[24px] font-extrabold text-ink tracking-tight truncate">
                        {mask(selectedVehicle.name) || '차량 상세'}
                      </h2>
                      <p className="text-[13px] font-medium text-ink-secondary truncate mt-0.5">
                        {`${mask(selectedVehicle.model) || '차종'} · ${selectedVehicle.licensePlate || '번호 미등록'}`}
                      </p>
                    </div>
                  </div>

                  {canEdit && (
                    <UniversalActionGroup
                      mode="view"
                      onToggleMode={() => handleOpenEditModal(selectedVehicle)}
                      editModeLabel="수정"
                      onDelete={handleDelete}
                      deleteTitle="차량 삭제"
                    />
                  )}
                </div>

                {/* Top Stats Overview 4-Grid Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-elevated p-5 border border-line border-t-2 border-t-accent rounded-[6px]">
                    <span className="text-[13px] text-ink-muted block font-bold">차종 구분</span>
                    <span className="text-[15px] font-extrabold text-ink mt-1.5 block truncate">
                      {mask(selectedVehicle.type)}
                    </span>
                  </div>

                  <div className="bg-elevated p-5 border border-line border-t-2 border-t-accent rounded-[6px]">
                    <span className="text-[13px] text-ink-muted block font-bold">차량 번호</span>
                    <span className="text-[15px] font-extrabold text-ink mt-1.5 block truncate font-mono">
                      {selectedVehicle.licensePlate || '미등록'}
                    </span>
                  </div>

                  <div className="bg-elevated p-5 border border-line border-t-2 border-t-accent rounded-[6px]">
                    <span className="text-[13px] text-ink-muted block font-bold">승차 인원</span>
                    <span className="text-[15px] font-extrabold text-accent mt-1.5 block font-mono tabular-nums">
                      {assignedAttendees.length} / {selectedVehicle.capacity}인
                    </span>
                  </div>

                  <div className="bg-elevated p-5 border border-line border-t-2 border-t-accent rounded-[6px]">
                    <span className="text-[13px] text-ink-muted block font-bold">운행 비용</span>
                    <span className="text-[15px] font-extrabold text-ink mt-1.5 block truncate font-mono tabular-nums">
                      {selectedVehicle.cost ? `₩${formatCurrency(selectedVehicle.cost)}` : '무료/자체운행'}
                    </span>
                  </div>
                </div>

                {/* Detailed Information 2-Column Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Operation Schedule & Route */}
                  <div className="bg-elevated border border-line rounded-[6px] p-6 flex flex-col gap-3">
                    <h4 className="text-[16px] font-extrabold text-ink flex items-center gap-2 pb-3 border-b border-line">
                      <Compass className="w-4 h-4 text-accent" />
                      운행 일정 및 경로
                    </h4>

                    <div className="flex flex-col gap-3 text-[15px]">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-ink-muted shrink-0" />
                        <span className="text-ink-muted font-medium">운행 일자:</span>
                        <span className="font-bold text-ink font-mono tabular-nums">
                          {selectedVehicle.operationDate || '상시 운행'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-ink-muted shrink-0" />
                        <span className="text-ink-muted font-medium">운행 시간:</span>
                        <span className="font-bold text-ink font-mono tabular-nums">
                          {selectedVehicle.departureTime || '09:00'} ~ {selectedVehicle.returnTime || '18:00'}
                        </span>
                      </div>

                      <div className="flex items-start gap-2 pt-2.5 border-t border-line">
                        <MapPin className="w-4 h-4 text-accent shrink-0 mt-1" />
                        <div className="min-w-0">
                          <span className="text-[13px] text-ink-muted font-bold block">출발지</span>
                          <span className="font-bold text-ink text-[15px]">
                            {mask(selectedVehicle.departureLocation) || '출발지 미지정'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-status-emerald shrink-0 mt-1" />
                        <div className="min-w-0">
                          <span className="text-[13px] text-ink-muted font-bold block">도착지 / 행선지</span>
                          <span className="font-bold text-ink text-[15px]">
                            {mask(selectedVehicle.destination) || '도착지 미지정'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Driver & Rental Agency */}
                  <div className="bg-elevated border border-line rounded-[6px] p-6 flex flex-col gap-3">
                    <h4 className="text-[16px] font-extrabold text-ink flex items-center gap-2 pb-3 border-b border-line">
                      <Phone className="w-4 h-4 text-accent" />
                      운전자 및 배차 업체 연락망
                    </h4>

                    <div className="flex flex-col gap-3 text-[15px]">
                      <div className="flex items-center justify-between">
                        <span className="text-ink-muted font-medium">기사 성명:</span>
                        <strong className="text-ink font-extrabold">
                          {mask(selectedVehicle.driverName) || '미지정'}
                        </strong>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-ink-muted font-medium">기사 연락처:</span>
                        {selectedVehicle.driverContact ? (
                          <a
                            href={`tel:${selectedVehicle.driverContact}`}
                            className="text-ink hover:text-accent dark:text-ink dark:hover:text-accent hover:underline font-bold flex items-center gap-1 font-mono tabular-nums"
                          >
                            <Phone className="w-3.5 h-3.5 text-accent" />
                            {selectedVehicle.driverContact}
                          </a>
                        ) : (
                          <span className="text-ink-muted">연락처 없음</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-line">
                        <span className="text-ink-muted font-medium">배차 운송업체:</span>
                        <span className="text-ink font-semibold">
                          {mask(selectedVehicle.rentalCompany) || '자체 보유/임차'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-ink-muted font-medium">현재 상태:</span>
                        <div>{getStatusBadge(selectedVehicle.status || '대기중')}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Assigned Passenger Attendees Section */}
                <div className="bg-elevated border border-line rounded-[6px] p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[16px] font-extrabold text-ink flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-accent" />
                      탑승 배정 명단 ({assignedAttendees.length}명)
                    </h4>
                    <span className="text-[13px] text-ink-secondary font-semibold">
                      잔여 좌석:{' '}
                      <strong className="text-accent font-mono tabular-nums">
                        {Math.max(0, (selectedVehicle.capacity || 0) - assignedAttendees.length)}석
                      </strong>
                    </span>
                  </div>

                  {assignedAttendees.length === 0 ? (
                    <div className="py-6 text-center text-ink-muted text-[15px] bg-surface dark:bg-sub border border-line rounded-[4px]">
                      현재 이 차량에 배정된 탑승객이 없습니다.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {assignedAttendees.map((att) => (
                        <div
                          key={att.id}
                          className="p-3.5 min-h-[54px] border border-line bg-surface dark:bg-sub rounded-[4px] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[15px] font-extrabold text-ink truncate">
                                {att.name}
                              </span>
                              <CamouflageText
                                original={att.role}
                                className="text-[13px] text-accent font-medium shrink-0"
                              />
                            </div>
                            <p className="text-[13px] text-ink-muted truncate mt-0.5">
                              {mask(att.organization)} · {mask(att.position)}
                            </p>
                            {att.phone && (
                              <p className="text-[13px] text-ink-secondary mt-0.5 font-mono tabular-nums">{att.phone}</p>
                            )}
                          </div>

                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => handleRemovePassengerFromPreview(att.id)}
                              className="w-7 h-7 text-ink-muted hover:text-status-coral hover:bg-status-coral-soft border border-transparent hover:border-status-coral-border dark:text-ink-muted dark:hover:text-status-coral dark:hover:bg-status-coral-soft dark:hover:border-status-coral-border rounded-[4px] transition cursor-pointer shrink-0 flex items-center justify-center"
                              title="탑승자 명단에서 제외"
                              aria-label="탑승자 명단에서 제외"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Operation Notes / Markdown Section */}
                {selectedVehicle.notes && (
                  <div className="bg-elevated border border-line rounded-[6px] p-6 flex flex-col gap-3">
                    <h4 className="text-[13px] font-extrabold text-ink-muted flex items-center gap-1.5 pb-2.5 border-b border-line uppercase tracking-wider">
                      <Tag className="w-3.5 h-3.5 text-accent" />
                      운행 지침 및 특이사항
                    </h4>
                    <div className="text-[15px] text-ink">
                      <MarkdownContentRenderer
                        content={selectedVehicle.notes}
                        onToggleCheckItem={canEdit ? handleToggleCheckItem : undefined}
                        showEditHint={canEdit}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3-Step Progressive Disclosure Vehicle Create/Edit Modal */}
      <BaseModal
        isOpen={isFormModalOpen}
        onClose={handleRequestCloseModal}
        size="lg"
        fixedBodyHeight="h-[min(470px,62dvh)]"
        preventClose={isSaving}
        icon={<Car className="w-4 h-4" />}
        title={isNewMode ? '신규 이동·수송 차량 등록' : `'${formName || selectedVehicle?.name}' 차량 정보 수정`}
        subtitle="1단계 차량 식별 정보만 입력해 바로 저장하고, 기사·노선 및 탑승객 배정은 추후 보완할 수 있습니다."
        onSubmit={handleSave}
        noValidate
        subHeader={
          <ModalTabs
            tabs={modalTabs}
            activeTab={activeModalTab}
            onChange={(tabId) => setActiveModalTab(tabId as VehicleModalTab)}
            variant="underline"
            idPrefix="vehicle-form"
            rightSlot={
              <span className="text-[11px] font-mono font-bold text-ink-muted tabular-nums hidden sm:inline">
                {activeModalTab === 'spec' ? 'STEP 1/3' : activeModalTab === 'route' ? 'STEP 2/3' : 'STEP 3/3'}
              </span>
            }
          />
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <div className="flex items-center gap-1.5">
              {activeModalTab !== 'spec' && (
                <button
                  type="button"
                  onClick={() => setActiveModalTab(activeModalTab === 'passengers' ? 'route' : 'spec')}
                  className="px-3 py-2 rounded-[6px] bg-surface hover:bg-surface-hover-strong text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>이전 단계</span>
                </button>
              )}
              {activeModalTab !== 'passengers' && (
                <button
                  type="button"
                  onClick={() => setActiveModalTab(activeModalTab === 'spec' ? 'route' : 'passengers')}
                  className="px-3 py-2 rounded-[6px] bg-surface hover:bg-surface-hover-strong text-accent border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-accent dark:border-line-strong text-[13px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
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
                className="w-9 h-9 rounded-[6px] bg-surface hover:bg-surface-hover-strong text-ink-secondary border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink-secondary dark:border-line-strong transition cursor-pointer inline-flex items-center justify-center disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="submit"
                disabled={isSaving}
                title={isSaving ? '저장 중...' : isNewMode ? '차량 등록 저장' : '변경사항 저장'}
                aria-label={isSaving ? '저장 중...' : isNewMode ? '차량 등록 저장' : '변경사항 저장'}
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
            <div className="flex items-center gap-2 p-3 text-[13.5px] font-bold text-status-coral bg-status-coral-soft border border-status-coral-border dark:text-status-coral dark:bg-status-coral-soft dark:border-status-coral-border rounded-[6px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: Vehicle Spec */}
          <ModalTabPanel tabId="spec" activeTab={activeModalTab} idPrefix="vehicle-form" keepMounted>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14.5px]">
              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  차량 식별명 <span className="text-status-coral">*</span>
                </label>
                <input
                  type="text"
                  id="input-vehicle-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={mask('예: 1호차 (15인승 선교밴)')}
                  required
                  className="w-full px-3.5 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">차종 구분</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as Vehicle['type'])}
                  className="w-full px-3.5 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-hidden focus:border-accent cursor-pointer"
                >
                  {VEHICLE_TYPES.map((t) => (
                    <option key={t} value={t} className="bg-white text-ink dark:bg-surface dark:text-ink">
                      {mask(t)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">차량 모델 / 사양</label>
                <input
                  type="text"
                  value={formModel}
                  onChange={(e) => setFormModel(e.target.value)}
                  placeholder="예: 기아 카니발 하이리무진 (7인승)"
                  className="w-full px-3.5 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">차량 등록 번호</label>
                <input
                  type="text"
                  value={formLicensePlate}
                  onChange={(e) => setFormLicensePlate(e.target.value)}
                  placeholder="예: 서울 34가 8899"
                  className="w-full px-3.5 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  승차 정원 (인원수) <span className="text-status-coral">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formCapacity}
                  onChange={(e) => setFormCapacity(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">운행 상태</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as Vehicle['status'])}
                  className="w-full px-3.5 py-2.5 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink focus:outline-hidden focus:border-accent cursor-pointer"
                >
                  {VEHICLE_STATUSES.map((st) => (
                    <option key={st} value={st} className="bg-white text-ink dark:bg-surface dark:text-ink">
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </ModalTabPanel>

          {/* TAB 2: Driver, Schedule & Route */}
          <ModalTabPanel tabId="route" activeTab={activeModalTab} idPrefix="vehicle-form" keepMounted>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14.5px]">
              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">운전자(기사) 성명</label>
                <input
                  type="text"
                  value={formDriverName}
                  onChange={(e) => setFormDriverName(e.target.value)}
                  placeholder="예: 강동원 기사"
                  className="w-full px-3.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">기사 연락처 (WhatsApp)</label>
                <input
                  type="text"
                  value={formDriverContact}
                  onChange={(e) => setFormDriverContact(e.target.value)}
                  placeholder="예: 010-4499-1234"
                  className="w-full px-3.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted font-mono tabular-nums focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">렌트 / 배차 운송업체</label>
                <input
                  type="text"
                  value={formRentalCompany}
                  onChange={(e) => setFormRentalCompany(e.target.value)}
                  placeholder="예: 발리 현지 투어밴"
                  className="w-full px-3.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">임차료 / 운행비 (원)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={formCost}
                  onChange={(e) => setFormCost(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">운행 일자</label>
                <input
                  type="date"
                  value={formOperationDate}
                  onChange={(e) => setFormOperationDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-hidden focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">출발 시간</label>
                  <input
                    type="time"
                    value={formDepartureTime}
                    onChange={(e) => setFormDepartureTime(e.target.value)}
                    className="w-full px-2.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-hidden focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">복귀 시간</label>
                  <input
                    type="time"
                    value={formReturnTime}
                    onChange={(e) => setFormReturnTime(e.target.value)}
                    className="w-full px-2.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink font-mono tabular-nums focus:outline-hidden focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">출발지</label>
                <input
                  type="text"
                  value={formDepartureLocation}
                  onChange={(e) => setFormDepartureLocation(e.target.value)}
                  placeholder="예: 응우라라이 공항 입국장"
                  className="w-full px-3.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">도착지 / 주요 행선지</label>
                <input
                  type="text"
                  value={formDestination}
                  onChange={(e) => setFormDestination(e.target.value)}
                  placeholder="예: 발리 케이웨이브 선교센터"
                  className="w-full px-3.5 py-2 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden focus:border-accent"
                />
              </div>
            </div>
          </ModalTabPanel>

          {/* TAB 3: Passenger Assignment & Notes */}
          <ModalTabPanel tabId="passengers" activeTab={activeModalTab} idPrefix="vehicle-form" keepMounted>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-extrabold text-[13.5px] text-ink flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-accent" />
                    탑승객 배정 ({formAssignedAttendeeIds.length}/{formCapacity}인)
                  </label>
                  <span className="text-[12px] text-ink-muted">
                    팀원을 클릭해 배정/해제
                  </span>
                </div>

                {safeAttendees.length === 0 ? (
                  <p className="text-[13px] text-ink-muted p-3 bg-elevated rounded-[4px] border border-line">
                    등록된 선교 팀원이 없습니다. 팀원을 먼저 등록한 뒤 배정할 수 있습니다.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-3 bg-elevated border border-line rounded-[6px] custom-scrollbar">
                    {safeAttendees.map((att) => {
                      const isAssigned = formAssignedAttendeeIds.includes(att.id);
                      return (
                        <label
                          key={att.id}
                          className={`px-2.5 py-2 text-left text-[13px] border rounded-[4px] transition cursor-pointer flex items-center justify-between gap-1 select-none ${
                            isAssigned
                              ? 'bg-accent-soft border-accent text-accent dark:bg-highlight-soft dark:border-accent dark:text-ink font-bold'
                              : 'bg-white border-line-strong text-ink-secondary hover:border-accent dark:bg-elevated dark:border-line-strong dark:text-ink-secondary'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={isAssigned}
                              onChange={() => handleTogglePassengerInModal(att.id)}
                              className="w-3.5 h-3.5 accent-accent cursor-pointer shrink-0"
                            />
                            <span className="truncate">{att.name}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                  운행 지침 및 특이사항 (마크다운)
                </label>
                <div className="border border-line-strong rounded-[6px] overflow-hidden bg-surface dark:bg-sub">
                  <MarkdownToolbar
                    textareaRef={textareaRef}
                    content={formNotes}
                    setContent={setFormNotes}
                  />
                  <div className="relative">
                    <textarea
                      ref={textareaRef}
                      rows={4}
                      value={formNotes}
                      onChange={(e) => {
                        setFormNotes(e.target.value);
                        handleSlashCheckTrigger();
                      }}
                      onKeyDown={handleSlashKeyDown}
                      placeholder="운행 루트, 차량 비표, 비상 연락망 등을 입력하세요."
                      className="w-full p-3.5 text-[14px] bg-surface dark:bg-sub text-ink placeholder-ink-muted dark:placeholder-ink-muted focus:outline-hidden font-mono leading-relaxed resize-none"
                    />
                    {isSlashOpen && (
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
                    )}
                  </div>
                </div>
              </div>
            </div>
          </ModalTabPanel>
        </div>
      </BaseModal>

      <UnsavedChangesModal
        isOpen={showModalCloseConfirm}
        targetName="차량 정보 입력 창 닫기"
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
