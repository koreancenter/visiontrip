import { useState } from 'react';
import {
  User,
  Calendar,
  CheckSquare,
  Bed,
  Car,
  Phone,
  Mail,
  HeartPulse,
  Pencil,
  LogOut,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  BookOpen,
  X,
  Save,
} from 'lucide-react';
import {
  UserAccount,
  ScheduleEvent,
  Task,
  Accommodation,
  Vehicle,
  Attendee,
} from '../types';
import { ViewHeader } from './ViewHeader';

interface MyPageViewProps {
  currentUser: UserAccount;
  linkedAttendee?: Attendee | null;
  events: ScheduleEvent[];
  tasks: Task[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  attendees: Attendee[];
  onToggleTask: (taskId: string) => Promise<void>;
  onUpdateProfile: (updates: Partial<UserAccount>) => Promise<void>;
  onLogout: () => void;
  onRefresh: () => Promise<void>;
  onOpenPermissionsManage?: () => void;
}

export function MyPageView({
  currentUser,
  linkedAttendee = null,
  events = [],
  tasks = [],
  accommodations = [],
  vehicles = [],
  attendees = [],
  onToggleTask,
  onUpdateProfile,
  onLogout,
  onRefresh,
  onOpenPermissionsManage,
}: MyPageViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editPhone, setEditPhone] = useState(currentUser.phone || linkedAttendee?.phone || '');
  const [editPassword, setEditPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'schedule' | 'tasks' | 'lodging' | 'vehicle'>('all');

  // Filter events assigned to current user
  const myEvents = (events || []).filter((e) => {
    if (!e?.assignedStaff) return false;
    return (
      e.assignedStaff.includes(currentUser.name) ||
      (linkedAttendee && e.assignedStaff.includes(linkedAttendee.name))
    );
  });

  // Filter tasks assigned to current user
  const myTasks = (tasks || []).filter((t) => {
    if (!t?.assignee) return false;
    return (
      t.assignee === currentUser.name ||
      t.assignee.includes(currentUser.name) ||
      (linkedAttendee && t.assignee.includes(linkedAttendee.name))
    );
  });

  // Find user's assigned accommodation
  const myAccommodation = (accommodations || []).find((acc) => {
    if (!acc) return false;
    if (linkedAttendee && linkedAttendee.accommodationId === acc.id) return true;
    if (linkedAttendee && acc.assignedAttendeeIds?.includes(linkedAttendee.id)) return true;
    return false;
  });

  // Find roommates
  const roommates = myAccommodation
    ? (attendees || []).filter(
        (a) =>
          a &&
          myAccommodation.assignedAttendeeIds?.includes(a.id) &&
          a.id !== linkedAttendee?.id
      )
    : [];

  // Find user's assigned vehicle
  const myVehicle = (vehicles || []).find((v) => {
    if (!v) return false;
    if (linkedAttendee && v.assignedAttendeeIds?.includes(linkedAttendee.id)) return true;
    return false;
  });

  // Find fellow passengers
  const fellowPassengers = myVehicle
    ? (attendees || []).filter(
        (a) =>
          a &&
          myVehicle.assignedAttendeeIds?.includes(a.id) &&
          a.id !== linkedAttendee?.id
      )
    : [];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await onUpdateProfile({
        phone: editPhone.trim(),
        password: editPassword.trim() || undefined,
      });
      setIsEditing(false);
      setEditPassword('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 text-[#F5F3ED]">
      {/* View Header */}
      <ViewHeader
        id="mypage-view-header"
        icon={User}
        title={`${currentUser.name} 팀원의 마이페이지`}
        badge={
          currentUser.role === 'SUPER_ADMIN'
            ? '최고 관리자'
            : currentUser.role === 'PROJECT_ADMIN'
            ? '사역팀장'
            : currentUser.role === 'FINANCE_ADMIN'
            ? '회계담당'
            : currentUser.role === 'LOGISTICS_ADMIN'
            ? '총무/물류'
            : '선교 팀원'
        }
        subtitle={`${currentUser.organization} · 개인 배정 사역 및 과제 현황`}
        stats={
          <div className="flex items-center gap-3 text-xs text-[#A29E94]">
            <span>
              배정 사역: <strong className="text-[#F5F3ED]">{myEvents.length}건</strong>
            </span>
            <span className="text-[#26262C]">|</span>
            <span>
              담당 과제: <strong className="text-[#F5F3ED]">{myTasks.length}건</strong>
            </span>
            {myAccommodation && (
              <>
                <span className="text-[#26262C]">|</span>
                <span>
                  숙소: <strong className="text-[#F5F3ED]">{myAccommodation.name} ({myAccommodation.roomNumber})</strong>
                </span>
              </>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            {currentUser.isSuperAdmin && onOpenPermissionsManage && (
              <button
                type="button"
                onClick={onOpenPermissionsManage}
                className="p-1.5 rounded-md text-[#A29E94] hover:text-[#F5F3ED] bg-[#18181D] hover:bg-[#26262C] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
                title="팀원 권한 부여 관리"
                aria-label="팀원 권한 부여 관리"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="p-1.5 rounded-md text-[#A29E94] hover:text-[#F5F3ED] bg-[#18181D] hover:bg-[#26262C] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
              title="개인 프로필 및 비상연락처 수정"
              aria-label="개인 프로필 및 비상연락처 수정"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onRefresh}
              className="p-1.5 rounded-md text-[#A29E94] hover:text-[#F5F3ED] bg-[#18181D] hover:bg-[#26262C] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
              title="마이페이지 새로고침"
              aria-label="마이페이지 새로고침"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="p-1.5 rounded-md text-[#A29E94] hover:text-[#F5F3ED] bg-[#18181D] hover:bg-[#26262C] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
              title="로그아웃"
              aria-label="로그아웃"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      />

      {/* Main Profile Info Card */}
      <div className="bg-[#121215] rounded-xl border border-[#26262C] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-[#18181D] border border-[#26262C] text-[#F5F3ED] font-bold text-xl flex items-center justify-center">
              {currentUser.name.slice(0, 1)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-[#F5F3ED]">{currentUser.name}</h3>
                <span className="text-[#383842]" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A29E94]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F5F3ED]" />
                  {currentUser.role === 'SUPER_ADMIN'
                    ? '최고 관리자'
                    : currentUser.role === 'PROJECT_ADMIN'
                    ? '사역팀장'
                    : currentUser.role === 'FINANCE_ADMIN'
                    ? '회계/재정'
                    : currentUser.role === 'LOGISTICS_ADMIN'
                    ? '총무/물류'
                    : '일반팀원'}
                </span>
                {linkedAttendee?.trainingStatus && (
                  <>
                    <span className="text-[#383842]" aria-hidden="true">·</span>
                    <span className="text-xs text-[#A29E94] font-medium border border-[#26262C] px-1.5 py-0.5 rounded">
                      {linkedAttendee.trainingStatus}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-[#6E6A62] mt-0.5">{currentUser.organization}</p>
            </div>
          </div>

          {/* Quick Edit Icon-Only Button */}
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-2 rounded-lg text-[#A29E94] hover:text-[#F5F3ED] bg-[#18181D] hover:bg-[#26262C] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
            title="프로필 수정"
            aria-label="프로필 수정"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>

        {/* Detailed Profile Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 pt-4 border-t border-[#26262C] text-xs">
          <div className="p-2.5 rounded-lg bg-[#0E0E11] border border-[#26262C]">
            <span className="text-[11px] text-[#6E6A62] flex items-center gap-1">
              <Phone className="w-3 h-3 text-[#A29E94]" /> 연락처
            </span>
            <span className="font-semibold text-[#F5F3ED] mt-1 block">
              {currentUser.phone || linkedAttendee?.phone || '미등록'}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#0E0E11] border border-[#26262C]">
            <span className="text-[11px] text-[#6E6A62] flex items-center gap-1">
              <Mail className="w-3 h-3 text-[#A29E94]" /> 이메일
            </span>
            <span className="font-semibold text-[#F5F3ED] mt-1 block truncate">
              {currentUser.email}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#0E0E11] border border-[#26262C]">
            <span className="text-[11px] text-[#6E6A62] flex items-center gap-1">
              <HeartPulse className="w-3 h-3 text-[#A29E94]" /> 국내 비상연락망
            </span>
            <span className="font-semibold text-[#F5F3ED] mt-1 block truncate">
              {linkedAttendee?.emergencyContact || '미등록'}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#0E0E11] border border-[#26262C]">
            <span className="text-[11px] text-[#6E6A62] block">식단 / 특이사항</span>
            <span className="font-semibold text-[#F5F3ED] mt-1 block truncate">
              {linkedAttendee?.dietaryReq || '특이사항 없음'}
            </span>
          </div>
        </div>

        {linkedAttendee?.notes && (
          <div className="mt-3 p-2.5 rounded-lg bg-[#0E0E11] border border-[#26262C] text-xs text-[#A29E94]">
            <div>
              <strong className="font-semibold text-[#F5F3ED] mr-1.5">개인 사역 및 기도제목:</strong>
              <span>{linkedAttendee.notes}</span>
            </div>
          </div>
        )}
      </div>

      {/* Tab Navigation Filter for My Details */}
      <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`p-2 rounded-lg font-medium transition cursor-pointer flex items-center justify-center ${
            activeTab === 'all'
              ? 'bg-[#F5F3ED] text-[#0A0A0B]'
              : 'bg-[#121215] text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-[#26262C]'
          }`}
          title="전체 보기"
          aria-label="전체 보기"
        >
          <BookOpen className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`p-2 rounded-lg font-medium transition cursor-pointer flex items-center justify-center ${
            activeTab === 'schedule'
              ? 'bg-[#F5F3ED] text-[#0A0A0B]'
              : 'bg-[#121215] text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-[#26262C]'
          }`}
          title="나의 사역 일정 필터"
          aria-label="나의 사역 일정 필터"
        >
          <Calendar className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`p-2 rounded-lg font-medium transition cursor-pointer flex items-center justify-center ${
            activeTab === 'tasks'
              ? 'bg-[#F5F3ED] text-[#0A0A0B]'
              : 'bg-[#121215] text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-[#26262C]'
          }`}
          title="나의 과제 필터"
          aria-label="나의 과제 필터"
        >
          <CheckSquare className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('lodging')}
          className={`p-2 rounded-lg font-medium transition cursor-pointer flex items-center justify-center ${
            activeTab === 'lodging'
              ? 'bg-[#F5F3ED] text-[#0A0A0B]'
              : 'bg-[#121215] text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-[#26262C]'
          }`}
          title="숙소 정보 필터"
          aria-label="숙소 정보 필터"
        >
          <Bed className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vehicle')}
          className={`p-2 rounded-lg font-medium transition cursor-pointer flex items-center justify-center ${
            activeTab === 'vehicle'
              ? 'bg-[#F5F3ED] text-[#0A0A0B]'
              : 'bg-[#121215] text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-[#26262C]'
          }`}
          title="수송 차량 필터"
          aria-label="수송 차량 필터"
        >
          <Car className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid: Assigned Schedules & Tasks */}
      {(activeTab === 'all' || activeTab === 'schedule' || activeTab === 'tasks') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* My Assigned Schedules */}
          {(activeTab === 'all' || activeTab === 'schedule') && (
            <div className="bg-[#121215] rounded-xl border border-[#26262C] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#26262C] mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#F5F3ED]" />
                    <h4 className="font-bold text-sm text-[#F5F3ED]">나의 배정 사역 일정</h4>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#A29E94]">
                    {myEvents.length}건
                  </span>
                </div>

                {myEvents.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6E6A62]">
                    본인이 담당자로 지정된 사역 일정이 없습니다.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {myEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-3 rounded-lg border border-[#26262C] bg-[#18181D]/60 hover:bg-[#18181D] transition"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#F5F3ED]">
                            {evt.date} ({evt.startTime} ~ {evt.endTime})
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A29E94]">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                evt.status === '완료' ? 'bg-[#6E6A62]' : 'bg-[#F5F3ED]'
                              }`}
                            />
                            {evt.status}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-[#F5F3ED] mt-1">{evt.title}</h5>
                        <div className="flex items-center gap-1 text-xs text-[#A29E94] mt-1">
                          <MapPin className="w-3 h-3 text-[#6E6A62] shrink-0" />
                          <span>{evt.location}</span>
                        </div>
                        {evt.qtPassage && (
                          <div className="mt-2 text-[11px] text-[#A29E94] bg-[#0E0E11] px-2 py-1 rounded border border-[#26262C]">
                            묵상 본문: {evt.qtPassage}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* My Assigned Tasks */}
          {(activeTab === 'all' || activeTab === 'tasks') && (
            <div className="bg-[#121215] rounded-xl border border-[#26262C] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#26262C] mb-3">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-[#F5F3ED]" />
                    <h4 className="font-bold text-sm text-[#F5F3ED]">나의 담당 준비 과제</h4>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#A29E94]">
                    {myTasks.length}건
                  </span>
                </div>

                {myTasks.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6E6A62]">
                    본인에게 할당된 준비 과제가 없습니다.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {myTasks.map((t) => (
                      <div
                        key={t.id}
                        className={`p-2.5 rounded-lg border transition-all flex items-start gap-2.5 text-xs ${
                          t.status === '완료'
                            ? 'bg-[#18181D]/40 border-[#26262C] opacity-60'
                            : 'bg-[#18181D]/80 border-[#26262C]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleTask(t.id)}
                          className="mt-0.5 text-[#6E6A62] hover:text-[#F5F3ED] transition cursor-pointer shrink-0"
                          title={t.status === '완료' ? '미완료로 변경' : '완료로 표시'}
                          aria-label={t.status === '완료' ? '미완료로 변경' : '완료로 표시'}
                        >
                          <CheckCircle2
                            className={`w-4 h-4 ${t.status === '완료' ? 'text-[#F5F3ED]' : 'text-[#6E6A62]'}`}
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`font-semibold ${
                                t.status === '완료' ? 'line-through text-[#6E6A62]' : 'text-[#F5F3ED]'
                              }`}
                            >
                              {t.title}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-mono text-[#A29E94] border border-[#26262C] bg-[#0E0E11]">
                              {t.priority}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-[#6E6A62] mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              마감: {t.dueDate}
                            </span>
                            <span>·</span>
                            <span>{t.category}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Lodging & Vehicle Assignments */}
      {(activeTab === 'all' || activeTab === 'lodging' || activeTab === 'vehicle') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Accommodation & Roommates */}
          {(activeTab === 'all' || activeTab === 'lodging') && (
            <div className="bg-[#121215] rounded-xl border border-[#26262C] p-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#26262C] mb-3">
                <div className="flex items-center gap-2">
                  <Bed className="w-4 h-4 text-[#F5F3ED]" />
                  <h4 className="font-bold text-sm text-[#F5F3ED]">배정 숙소 및 룸메이트</h4>
                </div>
              </div>

              {myAccommodation ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-[#18181D] border border-[#26262C] rounded-lg">
                    <div className="font-bold text-[#F5F3ED] text-sm">{myAccommodation.name}</div>
                    <div className="flex items-center gap-2 text-[#A29E94] mt-1">
                      <span>호실: <strong className="text-[#F5F3ED]">{myAccommodation.roomNumber}</strong></span>
                      <span>·</span>
                      <span>유형: <strong className="text-[#F5F3ED]">{myAccommodation.roomType}</strong></span>
                    </div>
                    <p className="text-[11px] text-[#6E6A62] mt-1">
                      {myAccommodation.address}
                    </p>
                  </div>

                  <div>
                    <span className="font-semibold text-[#A29E94] block mb-1.5">
                      같은 방 룸메이트 ({roommates.length}명)
                    </span>
                    {roommates.length === 0 ? (
                      <span className="text-[#6E6A62] text-xs">혼자 사용하는 호실입니다.</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {roommates.map((r) => (
                          <span
                            key={r.id}
                            className="px-2 py-1 rounded bg-[#18181D] text-[#F5F3ED] font-medium text-xs border border-[#26262C]"
                          >
                            {r.name} ({r.role})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-[#6E6A62]">
                  배정된 숙소 호실이 없습니다.
                </div>
              )}
            </div>
          )}

          {/* Vehicle & Passengers */}
          {(activeTab === 'all' || activeTab === 'vehicle') && (
            <div className="bg-[#121215] rounded-xl border border-[#26262C] p-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#26262C] mb-3">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-[#F5F3ED]" />
                  <h4 className="font-bold text-sm text-[#F5F3ED]">배정 이동 차량</h4>
                </div>
              </div>

              {myVehicle ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-[#18181D] border border-[#26262C] rounded-lg">
                    <div className="font-bold text-[#F5F3ED] text-sm">{myVehicle.name}</div>
                    <div className="flex items-center gap-2 text-[#A29E94] mt-1">
                      <span>차종: <strong className="text-[#F5F3ED]">{myVehicle.model}</strong></span>
                      <span>·</span>
                      <span>차량번호: <strong className="text-[#F5F3ED]">{myVehicle.licensePlate}</strong></span>
                    </div>
                    <div className="text-[11px] text-[#A29E94] mt-1 flex items-center gap-2">
                      <span>운전자: {myVehicle.driverName} ({myVehicle.driverContact})</span>
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-[#A29E94] block mb-1.5">
                      함께 탑승하는 팀원 ({fellowPassengers.length}명)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {fellowPassengers.map((p) => (
                        <span
                          key={p.id}
                          className="px-2 py-1 rounded bg-[#18181D] text-[#F5F3ED] font-medium text-xs border border-[#26262C]"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-[#6E6A62]">
                  배정된 수송 차량이 없습니다.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Profile Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-[#0A0A0B]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#121215] rounded-xl shadow-2xl border border-[#26262C] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-[#F5F3ED]">
            <div className="px-5 py-3.5 bg-[#18181D] border-b border-[#26262C] flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#F5F3ED]">개인 정보 및 비밀번호 수정</h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1 rounded-md text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#26262C] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#A29E94] mb-1">연락처</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#0E0E11] border border-[#26262C] rounded text-[#F5F3ED] placeholder-[#6E6A62] focus:outline-none focus:border-[#F5F3ED]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#A29E94] mb-1">
                  새 비밀번호 / PIN 변경
                </label>
                <input
                  type="password"
                  placeholder="변경할 비밀번호 (미변경 시 비워둠)"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#0E0E11] border border-[#26262C] rounded text-[#F5F3ED] placeholder-[#6E6A62] focus:outline-none focus:border-[#F5F3ED]"
                />
              </div>

              <div className="pt-3 border-t border-[#26262C] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  disabled={isSubmitting}
                  className="p-2 rounded-lg text-[#A29E94] hover:text-[#F5F3ED] bg-[#18181D] hover:bg-[#26262C] border border-[#26262C] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                  title="취소"
                  aria-label="취소"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="p-2 rounded-lg text-[#0A0A0B] bg-[#F5F3ED] hover:bg-[#E2DFD7] transition cursor-pointer flex items-center justify-center disabled:opacity-50"
                  title="저장"
                  aria-label="저장"
                >
                  <Save className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
