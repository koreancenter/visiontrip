import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import {
  Car,
  Plus,
  MapPin,
  Phone,
  Calendar,
  Users,
  Clock,
  Trash2,
  Search,
  Filter,
  Check,
  Save,
  AlertCircle,
  Building,
  DollarSign,
  ArrowLeft,
  UserCheck,
  Tag,
  X,
  Pencil,
  Sparkles,
  Printer,
  ChevronRight,
  Shield,
  Fuel,
  Compass,
} from 'lucide-react';
import { Vehicle, Attendee } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { MarkdownContentRenderer } from './markdown/MarkdownContentRenderer';
import { MarkdownToolbar } from './markdown/MarkdownToolbar';
import { SlashMentionDropdown } from './SlashMentionDropdown';
import { useSlashMention } from '../hooks/useSlashMention';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { formatCurrency } from '../utils/format';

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
  vehicles,
  attendees,
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  onDirtyChange,
}: VehiclesViewProps) {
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
    attendees,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Filtering
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const matchesSearch =
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.driverContact.includes(searchTerm) ||
        (v.departureLocation && v.departureLocation.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (v.destination && v.destination.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = typeFilter === '전체' || v.type === typeFilter;
      const matchesStatus = statusFilter === '전체' || v.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [vehicles, searchTerm, typeFilter, statusFilter]);

  // Selected item
  const selectedVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === selectedId) || null;
  }, [vehicles, selectedId]);

  // Assigned attendees for selected vehicle
  const assignedAttendees = useMemo(() => {
    if (!selectedVehicle) return [];
    return attendees.filter((att) =>
      selectedVehicle.assignedAttendeeIds?.includes(att.id)
    );
  }, [attendees, selectedVehicle]);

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

  // Status badge helper - Zero-Pill Editorial Typography
  const getStatusBadge = (status: Vehicle['status']) => {
    switch (status) {
      case '운행중':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            운행중
          </span>
        );
      case '배차완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            배차완료
          </span>
        );
      case '대기중':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            대기중
          </span>
        );
      case '정비중':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            정비중
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
            운행종료
          </span>
        );
    }
  };

  // Total summary statistics
  const totalVehiclesCount = vehicles.length;
  const totalCapacity = useMemo(() => vehicles.reduce((s, v) => s + (v.capacity || 0), 0), [vehicles]);
  const totalAssigned = useMemo(
    () => vehicles.reduce((s, v) => s + (v.assignedAttendeeIds?.length || 0), 0),
    [vehicles]
  );
  const totalCost = useMemo(() => vehicles.reduce((s, v) => s + (v.cost || 0), 0), [vehicles]);
  const activeVehiclesCount = useMemo(
    () => vehicles.filter((v) => v.status === '운행중' || v.status === '배차완료').length,
    [vehicles]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-4">
      {/* 1. View Header with Key KPIs and Icon-Only Actions */}
      <ViewHeader
        icon={Car}
        title="이동·수송 차량 관리"
        badge={`${totalVehiclesCount}대 운행`}
        subtitle="사역지 이동 밴, 선교 버스, 공항 픽업 및 사역 물품 수송 배차 총괄"
        stats={
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-500">
              배정 인원:{' '}
              <strong className="text-slate-800 font-semibold font-mono tabular-nums">
                {totalAssigned} / {totalCapacity}명
              </strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">
              가동 차량:{' '}
              <strong className="text-slate-900 font-semibold font-mono tabular-nums">{activeVehiclesCount}대</strong>
            </span>
            {totalCost > 0 && (
              <>
                <span className="text-slate-300 hidden md:inline">|</span>
                <span className="text-slate-500 hidden md:inline">
                  총 임차/유류비: <strong className="text-slate-800 font-semibold font-mono tabular-nums">₩{formatCurrency(totalCost)}</strong>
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
              className="p-1.5 rounded-md text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition cursor-pointer flex items-center justify-center"
              title="차량 운행 및 배차 목록 인쇄"
              aria-label="차량 운행 및 배차 목록 인쇄"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              id="btn-new-vehicle"
              onClick={handleStartNew}
              className="p-1.5 rounded-md text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition cursor-pointer flex items-center justify-center"
              title="신규 차량 등록"
              aria-label="신규 차량 등록"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* 2. Master-Detail 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Master List (lg:col-span-5 xl:col-span-4) */}
        <div
          className={`lg:col-span-5 xl:col-span-4 bg-white rounded-xl border border-slate-200/90 shadow-xs p-3.5 flex flex-col gap-3 ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              id="vehicle-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="차량명, 차종, 번호, 기사명 검색..."
              className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                title="검색어 지우기"
                aria-label="검색어 지우기"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type Filter Buttons */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            {['전체', '선교버스(45인승)', '중형버스(25인승)', '팀 전용밴(11~15인승)', '현지 렌트/픽업차량'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  typeFilter === type
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
                }`}
              >
                {type === '전체' ? '전체 차종' : type.split('(')[0]}
              </button>
            ))}
          </div>

          {/* Status Filter Dropdown & Counter */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-0.5">
            <span>
              총 <strong className="text-slate-800 font-semibold">{filteredVehicles.length}</strong>대
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2 py-0.5 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="전체">모든 운행상태</option>
              {VEHICLE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle Card List */}
          <div className="flex flex-col gap-2 max-h-[calc(100vh-290px)] overflow-y-auto pr-0.5">
            {filteredVehicles.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <Car className="w-8 h-8 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                등록된 차량이 없거나 검색 결과가 없습니다.
              </div>
            ) : (
              filteredVehicles.map((veh) => {
                const isSelected = !isNewMode && veh.id === selectedId;
                const assignedCount = veh.assignedAttendeeIds?.length || 0;
                const capacity = veh.capacity || 1;
                const ratio = Math.min(100, Math.round((assignedCount / capacity) * 100));
                const isFull = assignedCount >= capacity;

                return (
                  <div
                    key={veh.id}
                    id={`vehicle-card-${veh.id}`}
                    onClick={() => {
                      loadVehicle(veh);
                      setMobileShowDetail(true);
                    }}
                    className={`p-3 rounded-lg border text-left transition cursor-pointer relative ${
                      isSelected
                        ? 'bg-slate-50/90 border-l-2 border-slate-900 border-slate-200'
                        : 'bg-white hover:bg-slate-50/70 border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-xs font-semibold text-slate-900 truncate tracking-tight">
                            {veh.name}
                          </h3>
                          {getStatusBadge(veh.status)}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {veh.model} · <span className="font-mono tabular-nums">{veh.licensePlate || '번호 미등록'}</span>
                        </p>
                      </div>

                      <span className="text-[11px] font-mono tabular-nums text-slate-500 font-medium shrink-0">
                        {assignedCount}/{capacity}인
                      </span>
                    </div>

                    {/* Passenger Progress Bar */}
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2.5">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isFull ? 'bg-rose-500' : ratio > 60 ? 'bg-amber-500' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>

                    {/* Driver & Route Chips */}
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-100 gap-2">
                      <div className="flex items-center gap-1 truncate">
                        <Users className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{veh.driverName || '기사 미지정'}</span>
                      </div>
                      {(veh.departureLocation || veh.destination) && (
                        <div className="flex items-center gap-1 text-slate-400 truncate text-[10px]">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[120px]">
                            {veh.destination || veh.departureLocation}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Detail / Edit Card (lg:col-span-7 xl:col-span-8) */}
        <div
          className={`lg:col-span-7 xl:col-span-8 bg-white rounded-xl border border-slate-200/90 shadow-xs p-4 sm:p-5 flex flex-col gap-4 ${
            !mobileShowDetail && !selectedVehicle && !isNewMode ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Mobile Back Button */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileShowDetail(false)}
              className="p-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center"
              title="목록으로 돌아가기"
              aria-label="목록으로 돌아가기"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-slate-700">
              {isNewMode ? '새 차량 등록' : isEditing ? '차량 정보 수정' : '차량 상세 정보'}
            </span>
            <div className="w-6" />
          </div>

          {!selectedVehicle && !isNewMode ? (
            <div className="py-24 text-center text-slate-400 text-sm">
              <Car className="w-10 h-10 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
              좌측 목록에서 차량을 선택하거나 신규 차량을 등록하세요.
            </div>
          ) : (
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              {/* Header with Title and UniversalActionGroup (Icon-Only buttons!) */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 flex-wrap">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                    <Car className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
                      {isNewMode
                        ? formName || '새 차량 등록'
                        : selectedVehicle?.name || '차량 상세'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {isNewMode
                        ? '새로운 선교 이동 차량의 제원 및 기사 정보를 등록합니다.'
                        : `${formModel || '차종'} · ${formLicensePlate || '번호 미등록'}`}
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
                <div className="flex items-center gap-2 p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* ================= EDIT MODE ================= */}
              {isEditing || isNewMode ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* 차량명 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">차량 식별명 *</label>
                    <input
                      type="text"
                      id="input-vehicle-name"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="예: 1호차 (15인승 선교밴)"
                      required
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  </div>

                  {/* 차종 유형 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">차종 구분</label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as Vehicle['type'])}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {VEHICLE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 모델명 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">차량 모델 / 사양</label>
                    <input
                      type="text"
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      placeholder="예: 기아 카니발 하이리무진 (7인승)"
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 차량 번호 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">차량 등록 번호</label>
                    <input
                      type="text"
                      value={formLicensePlate}
                      onChange={(e) => setFormLicensePlate(e.target.value)}
                      placeholder="예: 서울 34가 8899"
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 승차 정원 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">승차 정원 (인원수) *</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={formCapacity}
                      onChange={(e) => setFormCapacity(Number(e.target.value))}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 운행 상태 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">운행 상태</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as Vehicle['status'])}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {VEHICLE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 운전자 성명 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">운전자(기사) 성명</label>
                    <input
                      type="text"
                      value={formDriverName}
                      onChange={(e) => setFormDriverName(e.target.value)}
                      placeholder="예: 강동원 기사"
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 운전자 연락처 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">기사 연락처</label>
                    <input
                      type="text"
                      value={formDriverContact}
                      onChange={(e) => setFormDriverContact(e.target.value)}
                      placeholder="예: 010-4499-1234"
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 렌트 / 운송업체 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">렌트 / 배차 운송업체</label>
                    <input
                      type="text"
                      value={formRentalCompany}
                      onChange={(e) => setFormRentalCompany(e.target.value)}
                      placeholder="예: (주)대한고속관광"
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 임차료 / 운행비 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">임차료 / 운행비 (원)</label>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={formCost}
                      onChange={(e) => setFormCost(Number(e.target.value))}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 운행 일자 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">운행 일자</label>
                    <input
                      type="date"
                      value={formOperationDate}
                      onChange={(e) => setFormOperationDate(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 출발 / 복귀 시간 */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">출발 시간</label>
                      <input
                        type="time"
                        value={formDepartureTime}
                        onChange={(e) => setFormDepartureTime(e.target.value)}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">복귀/종료 시간</label>
                      <input
                        type="time"
                        value={formReturnTime}
                        onChange={(e) => setFormReturnTime(e.target.value)}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* 출발지 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">출발지</label>
                    <input
                      type="text"
                      value={formDepartureLocation}
                      onChange={(e) => setFormDepartureLocation(e.target.value)}
                      placeholder="예: 인천공항 T1 입국장 1층 C게이트"
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 도착지 / 주요 행선지 */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">도착지 / 주요 행선지</label>
                    <input
                      type="text"
                      value={formDestination}
                      onChange={(e) => setFormDestination(e.target.value)}
                      placeholder="예: 코엑스 그랜드볼룸 / 파르나스 호텔"
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* 탑승객 다중 배정 섹션 (Full Width) */}
                  <div className="md:col-span-2 flex flex-col gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        탑승객 배정 ({formAssignedAttendeeIds.length}/{formCapacity}인)
                      </label>
                      <span className="text-[11px] text-slate-400">
                        참석자를 클릭하여 탑승 명단에 추가/해제할 수 있습니다.
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-40 overflow-y-auto p-2 bg-slate-50 rounded-lg border border-slate-200">
                      {attendees.map((att) => {
                        const isAssigned = formAssignedAttendeeIds.includes(att.id);
                        return (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() => handleTogglePassenger(att.id)}
                            className={`p-1.5 rounded-md text-left text-[11px] border transition cursor-pointer flex items-center justify-between gap-1 ${
                              isAssigned
                                ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{att.name}</span>
                            {isAssigned && <Check className="w-3 h-3 text-indigo-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 운행 지침 & 특이사항 메모 (마크다운 & 멘션 지원) (Full Width) */}
                  <div className="md:col-span-2 flex flex-col gap-1.5 pt-2 border-t border-slate-100">
                    <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-indigo-600" />
                      운행 지침 및 특이사항 메모 (마크다운 / 슬래시 멘션 지원)
                    </label>

                    {/* Markdown Toolbar */}
                    <MarkdownToolbar
                      textareaRef={textareaRef}
                      content={formNotes}
                      setContent={setFormNotes}
                      onSlashTrigger={handleSlashCheckTrigger}
                    />

                    {/* Relative Textarea Container with Organic Expansion */}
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
                        className={`w-full p-3 text-xs bg-slate-50/50 focus:bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono resize-none transition-all duration-300 ${
                          isSlashOpen ? 'min-h-[460px]' : 'min-h-[200px]'
                        }`}
                      />

                      {/* Slash Mention Dropdown */}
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
                <div className="flex flex-col gap-4">
                  {/* Top Stats Overview 4-Grid Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                      <span className="text-[11px] text-slate-400 block font-medium">차종 구분</span>
                      <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                        {selectedVehicle?.type}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                      <span className="text-[11px] text-slate-400 block font-medium">차량 번호</span>
                      <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                        {selectedVehicle?.licensePlate || '미등록'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                      <span className="text-[11px] text-slate-400 block font-medium">승차 인원</span>
                      <span className="text-xs font-bold text-indigo-700 mt-0.5 block">
                        {assignedAttendees.length} / {selectedVehicle?.capacity}인
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                      <span className="text-[11px] text-slate-400 block font-medium">운행 비용</span>
                      <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                        {selectedVehicle?.cost ? `₩${formatCurrency(selectedVehicle.cost)}` : '무료/자체운행'}
                      </span>
                    </div>
                  </div>

                  {/* Detailed Information 2-Column Split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Operation Schedule & Route */}
                    <div className="bg-white rounded-lg border border-slate-200/80 p-3.5 flex flex-col gap-2">
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                        <Compass className="w-3.5 h-3.5 text-indigo-600" />
                        운행 일정 및 경로
                      </h4>

                      <div className="flex flex-col gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-slate-500">운행 일자:</span>
                          <span className="font-semibold text-slate-800">
                            {selectedVehicle?.operationDate || '상시 운행'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-slate-500">운행 시간:</span>
                          <span className="font-semibold text-slate-800">
                            {selectedVehicle?.departureTime || '09:00'} ~ {selectedVehicle?.returnTime || '18:00'}
                          </span>
                        </div>

                        <div className="flex items-start gap-2 pt-1 border-t border-slate-100">
                          <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-[11px] text-slate-400 block">출발지</span>
                            <span className="font-semibold text-slate-800 text-xs">
                              {selectedVehicle?.departureLocation || '출발지 미지정'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-[11px] text-slate-400 block">도착지 / 행선지</span>
                            <span className="font-semibold text-slate-800 text-xs">
                              {selectedVehicle?.destination || '도착지 미지정'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Driver & Rental Agency */}
                    <div className="bg-white rounded-lg border border-slate-200/80 p-3.5 flex flex-col gap-2">
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        운전자 및 배차 업체 연락망
                      </h4>

                      <div className="flex flex-col gap-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">기사 성명:</span>
                          <strong className="text-slate-800 font-semibold">
                            {selectedVehicle?.driverName || '미지정'}
                          </strong>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">기사 연락처:</span>
                          {selectedVehicle?.driverContact ? (
                            <a
                              href={`tel:${selectedVehicle.driverContact}`}
                              className="text-indigo-600 hover:text-indigo-800 font-semibold underline flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3" />
                              {selectedVehicle.driverContact}
                            </a>
                          ) : (
                            <span className="text-slate-400">연락처 없음</span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                          <span className="text-slate-500">배차 운송업체:</span>
                          <span className="text-slate-800 font-medium">
                            {selectedVehicle?.rentalCompany || '자체 보유/임차'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">현재 상태:</span>
                          <div>{getStatusBadge(selectedVehicle?.status || '대기중')}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Assigned Passenger Attendees Section */}
                  <div className="bg-white rounded-lg border border-slate-200/80 p-3.5 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                        탑승 배정 명단 ({assignedAttendees.length}명)
                      </h4>
                      <span className="text-[11px] text-slate-500">
                        잔여 좌석:{' '}
                        <strong
                          className={
                            (selectedVehicle?.capacity || 0) - assignedAttendees.length <= 0
                              ? 'text-rose-600'
                              : 'text-indigo-600'
                          }
                        >
                          {Math.max(0, (selectedVehicle?.capacity || 0) - assignedAttendees.length)}석
                        </strong>
                      </span>
                    </div>

                    {assignedAttendees.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs bg-slate-50/60 rounded-lg">
                        현재 이 차량에 배정된 탑승객이 없습니다.
                        <br />
                        상단 [수정] 아이콘을 눌러 참석자를 탑승자로 배정할 수 있습니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                        {assignedAttendees.map((att) => (
                          <div
                            key={att.id}
                            className="p-2.5 rounded-lg border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {att.name}
                                </span>
                                <span className="text-[10px] text-indigo-700 bg-indigo-50 px-1 py-0.2 rounded border border-indigo-200/60 shrink-0">
                                  {att.role}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {att.organization} · {att.position}
                              </p>
                              {att.phone && (
                                <p className="text-[10px] text-slate-400 mt-0.5">{att.phone}</p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleTogglePassenger(att.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer shrink-0"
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
                    <div className="bg-white rounded-lg border border-slate-200/80 p-3.5 flex flex-col gap-2">
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                        <Tag className="w-3.5 h-3.5 text-indigo-600" />
                        운행 지침 및 특이사항
                      </h4>
                      <div className="prose prose-xs max-w-none text-slate-700">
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
