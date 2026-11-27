import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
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
  Shield,
  Compass,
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

interface VehiclesViewProps {
  vehicles: Vehicle[];
  attendees: Attendee[];
  onAddVehicle: (veh: Partial<Vehicle>) => Promise<Vehicle | void>;
  onUpdateVehicle: (id: string, veh: Partial<Vehicle>) => Promise<Vehicle | void>;
  onDeleteVehicle: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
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
}: VehiclesViewProps) {
  const { mask } = useSecurityCamouflage();
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const safeAttendees = Array.isArray(attendees) ? attendees : [];

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('전체');
  const [statusFilter, setStatusFilter] = useState<string>('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formLicensePlate, setFormLicensePlate] = useState('');
  const [formCapacity, setFormCapacity] = useState<number>(4);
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

  // Selected item
  const selectedVehicle = useMemo(() => {
    return safeVehicles.find((v) => v?.id === selectedId) || null;
  }, [safeVehicles, selectedId]);

  // Assigned attendees for selected vehicle
  const assignedAttendees = useMemo(() => {
    if (!selectedVehicle) return [];
    return safeAttendees.filter((att) =>
      att && selectedVehicle.assignedAttendeeIds?.includes(att.id)
    );
  }, [safeAttendees, selectedVehicle]);

  // Auto-select first item
  useEffect(() => {
    if (!isNewMode && filteredVehicles.length > 0) {
      if (!selectedId || !filteredVehicles.some((v) => v.id === selectedId)) {
        loadVehicle(filteredVehicles[0]);
      }
    } else if (!isNewMode && filteredVehicles.length === 0) {
      setSelectedId(null);
    }
  }, [filteredVehicles, isNewMode, selectedId]);

  const loadVehicle = (v: Vehicle) => {
    setIsNewMode(false);
    setIsEditing(false);
    setSelectedId(v.id);
    setFormName(v.name);
    setFormModel(v.model);
    setFormLicensePlate(v.licensePlate);
    setFormCapacity(v.capacity);
    setFormType(v.type);
    setFormDriverName(v.driverName);
    setFormDriverContact(v.driverContact);
    setFormRentalCompany(v.rentalCompany || '');
    setFormDepartureLocation(v.departureLocation || '');
    setFormDestination(v.destination || '');
    setFormOperationDate(v.operationDate || '2026-09-15');
    setFormDepartureTime(v.departureTime || '09:00');
    setFormReturnTime(v.returnTime || '18:00');
    setFormAssignedAttendeeIds(v.assignedAttendeeIds || []);
    setFormCost(v.cost || 0);
    setFormStatus(v.status);
    setFormNotes(v.notes || '');
    setError('');
  };

  const handleStartNew = () => {
    setIsNewMode(true);
    setIsEditing(true);
    setSelectedId(null);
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
    setMobileShowDetail(true);
  };

  // Check dirty state
  const isDirty = useMemo(() => {
    if (isNewMode) {
      return Boolean(formName.trim() || formLicensePlate.trim() || formDriverName.trim());
    }
    if (!selectedVehicle || !isEditing) return false;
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
    isNewMode,
    selectedVehicle,
    isEditing,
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

  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formName.trim()) {
      setError('차량명(식별명)을 입력해주세요.');
      return;
    }
    if (formCapacity < 1) {
      setError('승차 정원은 최소 1명 이상이어야 합니다.');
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
        setIsNewMode(false);
        setIsEditing(false);
      } else if (selectedId) {
        await onUpdateVehicle(selectedId, vehicleData);
        setIsEditing(false);
      }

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
    if (!confirm('이 차량 정보를 삭제하시겠습니까?')) return;
    try {
      await onDeleteVehicle(selectedId);
      setSelectedId(null);
      setIsEditing(false);
      setIsNewMode(false);
      setMobileShowDetail(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다.';
      setError(msg);
    }
  };

  const handleToggleCheckItem = (index: number) => {
    const lines = formNotes.split('\n');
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
    setFormNotes(newContent);
    if (selectedId && !isEditing && !isNewMode) {
      onUpdateVehicle(selectedId, { notes: newContent }).catch(console.error);
    }
  };

  const handleTogglePassenger = (attId: string) => {
    setFormAssignedAttendeeIds((prev) => {
      const exists = prev.includes(attId);
      const updated = exists ? prev.filter((id) => id !== attId) : [...prev, attId];
      if (selectedId && !isEditing && !isNewMode) {
        onUpdateVehicle(selectedId, { assignedAttendeeIds: updated }).catch(console.error);
      }
      return updated;
    });
  };

  // Status badge helper
  const getStatusBadge = (status: Vehicle['status']) => {
    switch (status) {
      case '운행중':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#15803D] dark:text-[#6EE7B7]">
            <span className="w-2 h-2 rounded-full bg-[#15803D] dark:bg-[#6EE7B7]" />
            운행중
          </span>
        );
      case '배차완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1E3A8A] dark:text-[#93C5FD]">
            <span className="w-2 h-2 rounded-full bg-[#1E3A8A] dark:bg-[#93C5FD]" />
            배차완료
          </span>
        );
      case '대기중':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#B45309] dark:text-[#FCD34D]">
            <span className="w-2 h-2 rounded-full bg-[#B45309] dark:bg-[#FCD34D]" />
            대기중
          </span>
        );
      case '정비중':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
            <span className="w-2 h-2 rounded-full bg-[#B91C1C] dark:bg-[#FCA5A5]" />
            정비중
          </span>
        );
      case '운행종료':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#64748B] dark:text-[#948E82]">
            <span className="w-2 h-2 rounded-full bg-[#64748B] dark:bg-[#948E82]" />
            운행종료
          </span>
        );
    }
  };

  // Total KPIs
  const totalVehiclesCount = vehicles.length;
  const activeVehiclesCount = vehicles.filter(
    (v) => v.status === '운행중' || v.status === '배차완료'
  ).length;
  const totalCapacity = vehicles.reduce((sum, v) => sum + (v.capacity || 0), 0);
  const totalAssigned = vehicles.reduce(
    (sum, v) => sum + (v.assignedAttendeeIds?.length || 0),
    0
  );
  const totalCost = vehicles.reduce((sum, v) => sum + (v.cost || 0), 0);

  return (
    <div className="space-y-8">
      {/* 1. View Header with Key KPIs and Icon-Only Actions */}
      <ViewHeader
        icon={Car}
        title="이동·수송 차량 관리"
        badge={`${totalVehiclesCount}대 운행`}
        subtitle={mask('사역지 이동 밴, 선교 버스, 공항 픽업 및 사역 물품 수송 배차 총괄')}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-[#475569] dark:text-[#C7C1B5]">
            <span>
              배정 인원:{' '}
              <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold font-mono tabular-nums">
                {totalAssigned} / {totalCapacity}명
              </strong>
            </span>
            <span className="text-[#94A3B8] dark:text-[#948E82]">·</span>
            <span>
              가동 차량:{' '}
              <strong className="text-[#1B4332] dark:text-[#E2C38B] font-extrabold font-mono tabular-nums">{activeVehiclesCount}대</strong>
            </span>
            {totalCost > 0 && (
              <>
                <span className="text-[#94A3B8] dark:text-[#948E82] hidden md:inline">·</span>
                <span className="hidden md:inline">
                  총 임차/유류비: <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold font-mono tabular-nums">₩{formatCurrency(totalCost)}</strong>
                </span>
              </>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              id="btn-print-vehicles"
              onClick={() => window.print()}
              className="w-9 h-9 rounded-[4px] text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332]/50 dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 dark:hover:border-[#E2C38B]/60 transition cursor-pointer flex items-center justify-center"
              title="차량 운행 및 배차 목록 인쇄"
              aria-label="차량 운행 및 배차 목록 인쇄"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              id="btn-new-vehicle"
              onClick={handleStartNew}
              className="w-9 h-9 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center"
              title="신규 차량 등록"
              aria-label="신규 차량 등록"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* 2. Master-Detail 2-Column Responsive Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Left Column: Master List */}
        <div
          className={`w-full lg:w-[360px] lg:shrink-0 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] space-y-3">
            {/* Search bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#948E82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                id="vehicle-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="차량명, 차종, 번호, 기사명 검색..."
                className="w-full pl-9 pr-8 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] transition"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] dark:text-[#948E82] dark:hover:text-[#F7F4ED] p-0.5 cursor-pointer"
                  title="검색어 지우기"
                  aria-label="검색어 지우기"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Type & Status Filter Dropdowns */}
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <div className="flex items-center bg-white dark:bg-[#302422] px-2.5 py-2 border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px]">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">모든 차종</option>
                  {VEHICLE_TYPES.map((t) => (
                    <option key={t} value={t} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask(t)}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center bg-white dark:bg-[#302422] px-2.5 py-2 border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px]">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-transparent border-0 text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden cursor-pointer"
                >
                  <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">모든 운행상태</option>
                  {VEHICLE_STATUSES.map((st) => (
                    <option key={st} value={st} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Counter */}
            <div className="flex items-center justify-between text-[13px] font-semibold text-[#64748B] dark:text-[#948E82] px-0.5">
              <span>
                총 <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold tabular-nums">{filteredVehicles.length}</strong>대
              </span>
              {isNewMode && (
                <span className="bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#E2C38B]/15 dark:text-[#E2C38B] dark:border-[#E2C38B]/40 px-2.5 py-0.5 text-[13px] font-bold border rounded-[4px]">
                  신규 차량 작성 중
                </span>
              )}
            </div>
          </div>

          {/* Vehicle Card List */}
          <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/10 max-h-[calc(100vh-290px)] min-h-[440px] overflow-y-auto custom-scrollbar">
            {filteredVehicles.length === 0 ? (
              <div className="py-12 text-center text-[#64748B] dark:text-[#948E82] text-[15px] space-y-2">
                <Car className="w-8 h-8 mx-auto text-[#64748B] dark:text-[#948E82]" />
                <p>등록된 차량이 없거나 검색 결과가 없습니다.</p>
              </div>
            ) : (
              filteredVehicles.map((veh) => {
                const isSelected = !isNewMode && veh.id === selectedId;
                const assignedCount = veh.assignedAttendeeIds?.length || 0;
                const capacity = veh.capacity || 1;

                return (
                  <div
                    key={veh.id}
                    id={`vehicle-card-${veh.id}`}
                    onClick={() => {
                      loadVehicle(veh);
                      setMobileShowDetail(true);
                    }}
                    className={`px-4 py-3.5 min-h-[54px] text-left transition cursor-pointer select-none flex items-center ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] font-bold ring-1 ring-inset ring-[#1B4332]/25 dark:ring-[#E2C38B]/30'
                        : 'bg-white dark:bg-[#261C1A] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 text-[#0F172A] dark:text-[#F7F4ED]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-extrabold truncate tracking-tight text-[#0F172A] dark:text-[#F7F4ED]">
                          <CamouflageText original={veh.name} />
                        </h3>
                      </div>
                      <span className={`text-[13px] font-mono tabular-nums font-bold shrink-0 ${isSelected ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#948E82]'}`}>
                        {assignedCount}/{capacity}인
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Detail / Edit Card */}
        <div
          className={`flex-1 w-full bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-6 flex flex-col gap-6 min-h-[580px] ${
            !mobileShowDetail && !selectedVehicle && !isNewMode ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Mobile Back Button */}
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileShowDetail(false)}
              className="w-8 h-8 text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 rounded-[4px] flex items-center justify-center transition cursor-pointer"
              title="목록으로 돌아가기"
              aria-label="목록으로 돌아가기"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">
              {isNewMode ? '새 차량 등록' : isEditing ? '차량 정보 수정' : '차량 상세 정보'}
            </span>
            <div className="w-8" />
          </div>

          {!selectedVehicle && !isNewMode ? (
            <div className="py-24 text-center text-[#64748B] dark:text-[#948E82] text-[15px] space-y-3">
              <Car className="w-12 h-12 mx-auto text-[#64748B] dark:text-[#948E82]" />
              <p className="text-[18px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">좌측 목록에서 차량을 선택하거나 신규 차량을 등록하세요.</p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="flex flex-col gap-6">
              {/* Header with Title and UniversalActionGroup (Icon-Only buttons!) */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex-wrap">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-[#ECFDF5] text-[#1B4332] border border-[#A7F3D0] dark:bg-[#302422] dark:text-[#E2C38B] flex items-center justify-center shrink-0 dark:border-[#F7F4ED]/20 rounded-[4px]">
                    <Car className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight truncate">
                      {isNewMode
                        ? formName || '새 차량 등록'
                        : mask(selectedVehicle?.name) || '차량 상세'}
                    </h2>
                    <p className="text-[13px] font-medium text-[#475569] dark:text-[#C7C1B5] truncate mt-0.5">
                      {isNewMode
                        ? mask('새로운 선교 이동 차량의 제원 및 기사 정보를 등록합니다.')
                        : `${mask(formModel) || '차종'} · ${formLicensePlate || '번호 미등록'}`}
                    </p>
                  </div>
                </div>

                {/* UniversalActionGroup: View / Edit mode toggle and Save / Delete (Icon-only) */}
                <UniversalActionGroup
                  mode={isEditing || isNewMode ? 'edit' : 'view'}
                  onToggleMode={() => {
                    if (isEditing) {
                      if (isNewMode) {
                        setIsNewMode(false);
                        if (vehicles.length > 0) loadVehicle(vehicles[0]);
                      } else if (selectedVehicle) {
                        loadVehicle(selectedVehicle);
                      }
                    } else {
                      setIsEditing(true);
                    }
                  }}
                  onSave={handleSave}
                  isSaving={isSaving}
                  saveFeedback={saveNotice}
                  onDelete={!isNewMode && selectedVehicle ? handleDelete : undefined}
                  deleteTitle="차량 삭제"
                />
              </div>

              {/* Error Alert */}
              {error && (
                <div className="flex items-center gap-2 p-3.5 text-[14px] font-bold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] dark:text-[#FCA5A5] dark:bg-[#2D1919] dark:border-[#FCA5A5]/45 rounded-[4px]">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C] dark:text-[#FCA5A5]" />
                  <span>{error}</span>
                </div>
              )}

              {/* ================= EDIT MODE ================= */}
              {isEditing || isNewMode ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[15px]">
                  {/* 차량명 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">차량 식별명 *</label>
                    <input
                      type="text"
                      id="input-vehicle-name"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder={mask('예: 1호차 (15인승 선교밴)')}
                      required
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 차종 유형 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">차종 구분</label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as Vehicle['type'])}
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                    >
                      {VEHICLE_TYPES.map((t) => (
                        <option key={t} value={t} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">
                          {mask(t)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 모델명 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">차량 모델 / 사양</label>
                    <input
                      type="text"
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      placeholder="예: 기아 카니발 하이리무진 (7인승)"
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 차량 번호 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">차량 등록 번호</label>
                    <input
                      type="text"
                      value={formLicensePlate}
                      onChange={(e) => setFormLicensePlate(e.target.value)}
                      placeholder="예: 서울 34가 8899"
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 승차 정원 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">승차 정원 (인원수) *</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={formCapacity}
                      onChange={(e) => setFormCapacity(Number(e.target.value))}
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 운행 상태 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">운행 상태</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as Vehicle['status'])}
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                    >
                      {VEHICLE_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 운전자 성명 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">운전자(기사) 성명</label>
                    <input
                      type="text"
                      value={formDriverName}
                      onChange={(e) => setFormDriverName(e.target.value)}
                      placeholder="예: 강동원 기사"
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 운전자 연락처 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">기사 연락처</label>
                    <input
                      type="text"
                      value={formDriverContact}
                      onChange={(e) => setFormDriverContact(e.target.value)}
                      placeholder="예: 010-4499-1234"
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 렌트 / 운송업체 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">렌트 / 배차 운송업체</label>
                    <input
                      type="text"
                      value={formRentalCompany}
                      onChange={(e) => setFormRentalCompany(e.target.value)}
                      placeholder="예: (주)대한고속관광"
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 임차료 / 운행비 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">임차료 / 운행비 (원)</label>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={formCost}
                      onChange={(e) => setFormCost(Number(e.target.value))}
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 운행 일자 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">운행 일자</label>
                    <input
                      type="date"
                      value={formOperationDate}
                      onChange={(e) => setFormOperationDate(e.target.value)}
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 출발 / 복귀 시간 */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex flex-col gap-1.5">
                      <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">출발 시간</label>
                      <input
                        type="time"
                        value={formDepartureTime}
                        onChange={(e) => setFormDepartureTime(e.target.value)}
                        className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-1.5">
                      <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">복귀/종료 시간</label>
                      <input
                        type="time"
                        value={formReturnTime}
                        onChange={(e) => setFormReturnTime(e.target.value)}
                        className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>
                  </div>

                  {/* 출발지 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">출발지</label>
                    <input
                      type="text"
                      value={formDepartureLocation}
                      onChange={(e) => setFormDepartureLocation(e.target.value)}
                      placeholder="예: 인천공항 T1 입국장 1층 C게이트"
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 도착지 / 주요 행선지 */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5]">도착지 / 주요 행선지</label>
                    <input
                      type="text"
                      value={formDestination}
                      onChange={(e) => setFormDestination(e.target.value)}
                      placeholder="예: 코엑스 그랜드볼룸 / 파르나스 호텔"
                      className="px-3.5 py-2.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] text-[15px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                    />
                  </div>

                  {/* 탑승객 다중 배정 섹션 */}
                  <div className="md:col-span-2 flex flex-col gap-3 pt-4 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                    <div className="flex items-center justify-between">
                      <label className="font-extrabold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        탑승객 배정 ({formAssignedAttendeeIds.length}/{formCapacity}인)
                      </label>
                      <span className="text-[13px] text-[#64748B] dark:text-[#948E82]">
                        참석자를 클릭하여 탑승 명단에 추가/해제할 수 있습니다.
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto p-4 bg-[#F8FAFC] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[6px] custom-scrollbar">
                      {attendees.map((att) => {
                        const isAssigned = formAssignedAttendeeIds.includes(att.id);
                        return (
                          <label
                            key={att.id}
                            className={`px-3 py-2.5 text-left text-[13px] border rounded-[4px] transition cursor-pointer flex items-center justify-between gap-1 select-none ${
                              isAssigned
                                ? 'bg-[#ECFDF5] border-[#1B4332]/40 text-[#1B4332] dark:bg-[#2B2519] dark:border-[#E2C38B]/60 dark:text-[#F7F4ED] font-bold'
                                : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#1B4332]/50 hover:text-[#0F172A] dark:bg-[#302422] dark:border-[#F7F4ED]/18 dark:text-[#C7C1B5] dark:hover:border-[#E2C38B]/50 dark:hover:text-[#F7F4ED]'
                            }`}
                          >
                            <span className="truncate">{att.name}</span>
                            <input
                              type="checkbox"
                              checked={isAssigned}
                              onChange={() => handleTogglePassenger(att.id)}
                              className="sr-only"
                            />
                            {isAssigned && <Check className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* 운행 지침 & 특이사항 메모 */}
                  <div className="md:col-span-2 flex flex-col gap-2.5 pt-4 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                    <label className="font-extrabold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                      운행 지침 및 특이사항 메모
                    </label>

                    <MarkdownToolbar
                      textareaRef={textareaRef}
                      content={formNotes}
                      setContent={setFormNotes}
                      onSlashTrigger={handleSlashCheckTrigger}
                    />

                    <div
                      className={`relative w-full flex flex-col transition-all duration-300 ease-out ${
                        isSlashOpen ? 'min-h-[460px]' : 'min-h-[200px]'
                      }`}
                    >
                      <textarea
                        ref={textareaRef}
                        value={formNotes}
                        onChange={(e) => {
                          setFormNotes(e.target.value);
                          handleSlashCheckTrigger();
                        }}
                        onKeyDown={handleSlashKeyDown}
                        rows={6}
                        placeholder="운행 루트, 비표 배부, 비상 연락망, 영접 수칙을 자유롭게 작성하세요. (문장 첫머리에 '/' 입력 시 참가자 멘션 가능)"
                        className={`w-full p-5 text-[15px] bg-white dark:bg-[#211715] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[6px] text-[#0F172A] dark:text-[#F7F4ED] placeholder-[#64748B] dark:placeholder-[#948E82] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono leading-relaxed resize-none transition-all duration-300 ${
                          isSlashOpen ? 'min-h-[460px]' : 'min-h-[200px]'
                        }`}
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
              ) : (
                /* ================= VIEW MODE ================= */
                <div className="flex flex-col gap-6">
                  {/* Top Stats Overview 4-Grid Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-5 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60 rounded-[6px]">
                      <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold">차종 구분</span>
                      <span className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5 block truncate">
                        {mask(selectedVehicle?.type)}
                      </span>
                    </div>

                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-5 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60 rounded-[6px]">
                      <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold">차량 번호</span>
                      <span className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5 block truncate font-mono">
                        {selectedVehicle?.licensePlate || '미등록'}
                      </span>
                    </div>

                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-5 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60 rounded-[6px]">
                      <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold">승차 인원</span>
                      <span className="text-[15px] font-extrabold text-[#1B4332] dark:text-[#E2C38B] mt-1.5 block font-mono tabular-nums">
                        {assignedAttendees.length} / {selectedVehicle?.capacity}인
                      </span>
                    </div>

                    <div className="bg-[#F8FAFC] dark:bg-[#302422] p-5 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/60 rounded-[6px]">
                      <span className="text-[13px] text-[#64748B] dark:text-[#948E82] block font-bold">운행 비용</span>
                      <span className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mt-1.5 block truncate font-mono tabular-nums">
                        {selectedVehicle?.cost ? `₩${formatCurrency(selectedVehicle.cost)}` : '무료/자체운행'}
                      </span>
                    </div>
                  </div>

                  {/* Detailed Information 2-Column Split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Operation Schedule & Route */}
                    <div className="bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 flex flex-col gap-3">
                      <h4 className="text-[16px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-2 pb-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                        <Compass className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        운행 일정 및 경로
                      </h4>

                      <div className="flex flex-col gap-3 text-[15px]">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#64748B] dark:text-[#948E82] shrink-0" />
                          <span className="text-[#64748B] dark:text-[#948E82] font-medium">운행 일자:</span>
                          <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                            {selectedVehicle?.operationDate || '상시 운행'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-[#64748B] dark:text-[#948E82] shrink-0" />
                          <span className="text-[#64748B] dark:text-[#948E82] font-medium">운행 시간:</span>
                          <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                            {selectedVehicle?.departureTime || '09:00'} ~ {selectedVehicle?.returnTime || '18:00'}
                          </span>
                        </div>

                        <div className="flex items-start gap-2 pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                          <MapPin className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0 mt-1" />
                          <div className="min-w-0">
                            <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-bold block">출발지</span>
                            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[15px]">
                              {mask(selectedVehicle?.departureLocation) || '출발지 미지정'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-[#15803D] dark:text-[#6EE7B7] shrink-0 mt-1" />
                          <div className="min-w-0">
                            <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-bold block">도착지 / 행선지</span>
                            <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[15px]">
                              {mask(selectedVehicle?.destination) || '도착지 미지정'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Driver & Rental Agency */}
                    <div className="bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 flex flex-col gap-3">
                      <h4 className="text-[16px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-2 pb-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                        <Phone className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        운전자 및 배차 업체 연락망
                      </h4>

                      <div className="flex flex-col gap-3 text-[15px]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#64748B] dark:text-[#948E82] font-medium">기사 성명:</span>
                          <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold">
                            {mask(selectedVehicle?.driverName) || '미지정'}
                          </strong>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#64748B] dark:text-[#948E82] font-medium">기사 연락처:</span>
                          {selectedVehicle?.driverContact ? (
                            <a
                              href={`tel:${selectedVehicle.driverContact}`}
                              className="text-[#0F172A] hover:text-[#1B4332] dark:text-[#F7F4ED] dark:hover:text-[#E2C38B] hover:underline font-bold flex items-center gap-1 font-mono tabular-nums"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" />
                              {selectedVehicle.driverContact}
                            </a>
                          ) : (
                            <span className="text-[#64748B] dark:text-[#948E82]">연락처 없음</span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                          <span className="text-[#64748B] dark:text-[#948E82] font-medium">배차 운송업체:</span>
                          <span className="text-[#0F172A] dark:text-[#F7F4ED] font-semibold">
                            {mask(selectedVehicle?.rentalCompany) || '자체 보유/임차'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#64748B] dark:text-[#948E82] font-medium">현재 상태:</span>
                          <div>{getStatusBadge(selectedVehicle?.status || '대기중')}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Assigned Passenger Attendees Section */}
                  <div className="bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[16px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        탑승 배정 명단 ({assignedAttendees.length}명)
                      </h4>
                      <span className="text-[13px] text-[#475569] dark:text-[#C7C1B5] font-semibold">
                        잔여 좌석:{' '}
                        <strong className="text-[#1B4332] dark:text-[#E2C38B] font-mono tabular-nums">
                          {Math.max(0, (selectedVehicle?.capacity || 0) - assignedAttendees.length)}석
                        </strong>
                      </span>
                    </div>

                    {assignedAttendees.length === 0 ? (
                      <div className="py-6 text-center text-[#64748B] dark:text-[#948E82] text-[15px] bg-white dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[4px]">
                        현재 이 차량에 배정된 탑승객이 없습니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {assignedAttendees.map((att) => (
                          <div
                            key={att.id}
                            className="p-3.5 min-h-[54px] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 bg-white dark:bg-[#211715] rounded-[4px] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                                  {att.name}
                                </span>
                                <CamouflageText
                                  original={att.role}
                                  className="text-[13px] text-[#1B4332] dark:text-[#E2C38B] font-medium shrink-0"
                                />
                              </div>
                              <p className="text-[13px] text-[#64748B] dark:text-[#948E82] truncate mt-0.5">
                                {mask(att.organization)} · {mask(att.position)}
                              </p>
                              {att.phone && (
                                <p className="text-[13px] text-[#475569] dark:text-[#C7C1B5] mt-0.5 font-mono tabular-nums">{att.phone}</p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleTogglePassenger(att.id)}
                              className="w-7 h-7 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] border border-transparent hover:border-[#FECACA] dark:text-[#948E82] dark:hover:text-[#FCA5A5] dark:hover:bg-[#2D1919] dark:hover:border-[#FCA5A5]/40 rounded-[4px] transition cursor-pointer shrink-0 flex items-center justify-center"
                              title="탑승자 명단에서 제외"
                              aria-label="탑승자 명단에서 제외"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Operation Notes / Markdown Section */}
                  {selectedVehicle?.notes && (
                    <div className="bg-[#F8FAFC] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[6px] p-6 flex flex-col gap-3">
                      <h4 className="text-[13px] font-extrabold text-[#64748B] dark:text-[#948E82] flex items-center gap-1.5 pb-2.5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 uppercase tracking-wider">
                        <Tag className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B]" />
                        운행 지침 및 특이사항
                      </h4>
                      <div className="text-[15px] text-[#0F172A] dark:text-[#F7F4ED]">
                        <MarkdownContentRenderer
                          content={selectedVehicle.notes}
                          onToggleCheckItem={handleToggleCheckItem}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
