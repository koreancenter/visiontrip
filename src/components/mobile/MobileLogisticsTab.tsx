import { useState } from 'react';
import { Bed, Building2, Car, ChevronDown, Copy, LogIn, MessageCircle, Phone } from 'lucide-react';
import { Accommodation, Attendee, UserAccount, Vehicle, VisionTripProject } from '../../types';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';
import { EffectiveProjectAccess } from '../../utils/permissions';

interface MobileLogisticsTabProps {
  isAdminFieldView: boolean;
  currentUser: UserAccount | null;
  activeProject: VisionTripProject | null;
  linkedAttendee: Attendee | null;
  effectiveAccess?: EffectiveProjectAccess;
  mobileRoleBadge: string;
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  attendees: Attendee[];
  myAccommodation: Accommodation | null;
  roommates: Attendee[];
  myVehicle: Vehicle | null;
  coPassengers: Attendee[];
  logisticsTotals: {
    totalAccCapacity: number;
    totalAccAssigned: number;
    totalVehCapacity: number;
    totalVehAssigned: number;
  };
  onCopy: (text: string, label: string) => void;
  onOpenLogin: () => void;
}

export function MobileLogisticsTab({
  isAdminFieldView,
  currentUser,
  activeProject,
  linkedAttendee,
  effectiveAccess,
  mobileRoleBadge,
  accommodations,
  vehicles,
  attendees,
  myAccommodation,
  roommates,
  myVehicle,
  coPassengers,
  logisticsTotals,
  onCopy,
  onOpenLogin,
}: MobileLogisticsTabProps) {
  const { mask } = useSecurityCamouflage();
  const [adminLogisticsScope, setAdminLogisticsScope] = useState<'all' | 'mine'>('all');
  const [expandedAccId, setExpandedAccId] = useState<string | null>(null);
  const [expandedVehId, setExpandedVehId] = useState<string | null>(null);
  const [showAllRoommates, setShowAllRoommates] = useState(false);
  const [showAllCoPassengers, setShowAllCoPassengers] = useState(false);

  return (
    <div className="space-y-4">
      {/* Admin Scope Switcher + User ID Strip */}
      {isAdminFieldView && (
        <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl bg-surface border border-line">
          <button
            type="button"
            onClick={() => setAdminLogisticsScope('all')}
            className={`flex-1 py-2 px-3 rounded-lg text-[13px] font-bold transition cursor-pointer ${
              adminLogisticsScope === 'all'
                ? 'bg-accent text-accent-ink'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            전체 현장 배정 ({accommodations.length + vehicles.length})
          </button>
          <button
            type="button"
            onClick={() => setAdminLogisticsScope('mine')}
            className={`flex-1 py-2 px-3 rounded-lg text-[13px] font-bold transition cursor-pointer ${
              adminLogisticsScope === 'mine'
                ? 'bg-accent text-accent-ink'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            내 배정 보기
          </button>
        </div>
      )}

      {isAdminFieldView && adminLogisticsScope === 'all' ? (
        <div className="space-y-4">
          {/* Admin All-Logistics Totals */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-4 rounded-xl bg-surface border border-line space-y-1">
              <span className="text-[12.5px] font-extrabold text-ink-secondary flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-accent" />
                <span>숙소 배정 현황</span>
              </span>
              <p className="text-[20px] font-extrabold text-ink font-mono tabular-nums">
                {logisticsTotals.totalAccAssigned}
                <span className="text-[13px] font-semibold text-ink-muted">
                  /{logisticsTotals.totalAccCapacity}명
                </span>
              </p>
              <p className="text-[12px] text-ink-muted">총 {accommodations.length}개 숙소 운영</p>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-line space-y-1">
              <span className="text-[12.5px] font-extrabold text-ink-secondary flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-accent" />
                <span>차량 탑승 현황</span>
              </span>
              <p className="text-[20px] font-extrabold text-ink font-mono tabular-nums">
                {logisticsTotals.totalVehAssigned}
                <span className="text-[13px] font-semibold text-ink-muted">
                  /{logisticsTotals.totalVehCapacity}명
                </span>
              </p>
              <p className="text-[12px] text-ink-muted">총 {vehicles.length}대 차량 운행</p>
            </div>
          </div>

          {/* All Accommodations List */}
          <div className="space-y-2.5">
            <h2 className="text-[15px] font-extrabold text-ink flex items-center gap-1.5 px-0.5">
              <Bed className="w-4 h-4 text-accent" />
              <span>숙소별 배정 명단 ({accommodations.length}곳)</span>
            </h2>
            {accommodations.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface border border-line text-center text-[13.5px] text-ink-muted">
                등록된 숙소가 없습니다.
              </div>
            ) : (
              accommodations.map((acc) => {
                const assignedMembers = attendees.filter((a) =>
                  acc.assignedAttendeeIds?.includes(a.id)
                );
                const isExpanded = expandedAccId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="rounded-xl bg-surface border border-line p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[15.5px] font-extrabold text-ink truncate">
                            {mask(acc.name)}
                          </h3>
                          <span className="text-[12px] font-mono font-bold px-2 py-0.5 rounded bg-accent-soft text-accent border border-accent-soft-border">
                            {assignedMembers.length}/{acc.capacity}명
                          </span>
                        </div>
                        {acc.address && (
                          <p className="text-[13px] text-ink-secondary truncate mt-0.5">
                            {mask(acc.address)}
                          </p>
                        )}
                      </div>
                      {acc.address && (
                        <button
                          type="button"
                          onClick={() => onCopy(acc.address, '숙소 주소')}
                          className="w-10 h-10 rounded-xl bg-elevated border border-line-strong text-ink-secondary hover:text-ink flex items-center justify-center shrink-0 cursor-pointer"
                          title="숙소 주소 복사"
                          aria-label="숙소 주소 복사"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedAccId(isExpanded ? null : acc.id)}
                      className="w-full pt-2 border-t border-line flex items-center justify-between text-[13px] font-bold text-ink-secondary hover:text-ink cursor-pointer"
                    >
                      <span>배정 인원 {assignedMembers.length}명 보기</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    {isExpanded && (
                      <div className="space-y-1.5 pt-1">
                        {assignedMembers.length === 0 ? (
                          <p className="text-[12.5px] text-ink-muted">아직 배정된 인원이 없습니다.</p>
                        ) : (
                          assignedMembers.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between px-3 py-2 rounded-lg bg-elevated border border-line text-[13.5px]"
                            >
                              <div className="min-w-0">
                                <span className="font-bold text-ink">{m.name}</span>
                                {m.roomNumber && (
                                  <span className="ml-2 text-[11.5px] font-mono text-accent font-bold">
                                    {m.roomNumber}
                                  </span>
                                )}
                                <span className="ml-2 text-[12px] text-ink-muted">{mask(m.role)}</span>
                              </div>
                              {m.phone && (
                                <a
                                  href={`tel:${m.phone}`}
                                  className="w-9 h-9 rounded-lg bg-surface border border-line-strong text-accent flex items-center justify-center shrink-0"
                                  title={`${m.name} 전화`}
                                  aria-label={`${m.name} 전화`}
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* All Vehicles List */}
          <div className="space-y-2.5 pt-1">
            <h2 className="text-[15px] font-extrabold text-ink flex items-center gap-1.5 px-0.5">
              <Car className="w-4 h-4 text-accent" />
              <span>차량별 탑승·기사 연락망 ({vehicles.length}대)</span>
            </h2>
            {vehicles.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface border border-line text-center text-[13.5px] text-ink-muted">
                등록된 차량이 없습니다.
              </div>
            ) : (
              vehicles.map((veh) => {
                const passengers = attendees.filter((a) =>
                  veh.assignedAttendeeIds?.includes(a.id)
                );
                const isExpanded = expandedVehId === veh.id;
                return (
                  <div
                    key={veh.id}
                    className="rounded-xl bg-surface border border-line p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[15.5px] font-extrabold text-ink truncate">
                            {mask(veh.name)}
                          </h3>
                          <span className="text-[12px] font-mono font-bold px-2 py-0.5 rounded bg-accent-soft text-accent border border-accent-soft-border">
                            {passengers.length}/{veh.capacity}명
                          </span>
                        </div>
                        <p className="text-[13px] text-ink-secondary mt-0.5">
                          {veh.licensePlate ? `${veh.licensePlate} · ` : ''}
                          {veh.driverName ? `${veh.driverName} 기사` : mask(veh.model)}
                        </p>
                      </div>
                      {veh.driverContact && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={`https://wa.me/${veh.driverContact.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-10 h-10 rounded-xl bg-elevated border border-line-strong text-ink-secondary hover:text-accent flex items-center justify-center"
                            title="기사 WhatsApp"
                            aria-label="기사 WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <a
                            href={`tel:${veh.driverContact}`}
                            className="w-10 h-10 rounded-xl bg-accent text-accent-ink flex items-center justify-center"
                            title="기사 전화"
                            aria-label="기사 전화"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedVehId(isExpanded ? null : veh.id)}
                      className="w-full pt-2 border-t border-line flex items-center justify-between text-[13px] font-bold text-ink-secondary hover:text-ink cursor-pointer"
                    >
                      <span>탑승자 {passengers.length}명 보기</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    {isExpanded && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {passengers.length === 0 ? (
                          <p className="text-[12.5px] text-ink-muted">탑승 배정 인원이 없습니다.</p>
                        ) : (
                          passengers.map((p) => (
                            <span
                              key={p.id}
                              className="px-2.5 py-1 rounded-lg bg-elevated border border-line text-[12.5px] font-semibold text-ink"
                            >
                              {p.name}
                            </span>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Compact User ID Strip */}
          <div className="p-4 rounded-xl bg-surface border border-line flex items-center justify-between gap-2 shadow-xs dark:shadow-none">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-accent text-accent-ink font-extrabold text-[15px] flex items-center justify-center shrink-0">
                {(currentUser?.name || linkedAttendee?.name || '팀').slice(0, 1)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-[17px] font-extrabold text-ink truncate">
                    {currentUser?.name || linkedAttendee?.name || '방문자'}
                  </h2>
                  <span className="text-[12.5px] font-bold text-accent bg-accent-soft border border-accent-soft-border dark:bg-elevated dark:border-accent px-2 py-0.5 rounded-lg shrink-0">
                    {mask(effectiveAccess?.duty || linkedAttendee?.role || mobileRoleBadge)}
                  </span>
                </div>
                <p className="text-[13.5px] font-medium text-ink-secondary truncate mt-0.5">
                  {mask(linkedAttendee?.organization || activeProject?.name || '비전트립 선교팀')}
                </p>
              </div>
            </div>

            {!currentUser && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong transition flex items-center justify-center cursor-pointer shrink-0"
                title="팀원 로그인"
                aria-label="팀원 로그인"
              >
                <LogIn className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Top 2-Column Quick Summary Tiles (Zero-Scroll Room Number + Driver Direct Call) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-4 rounded-xl bg-surface border border-line flex flex-col justify-between gap-2.5 min-h-[116px] shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[13.5px] font-extrabold text-ink-secondary flex items-center gap-1.5">
                  <Bed className="w-3.5 h-3.5 text-accent" />
                  <span>내 숙소</span>
                </span>
                {linkedAttendee?.roomNumber && (
                  <span className="text-[12.5px] font-extrabold font-mono px-1.5 py-0.5 rounded-[4px] bg-accent text-accent-ink">
                    {linkedAttendee.roomNumber}
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between gap-1.5">
                <p className="text-[15px] font-extrabold text-ink leading-snug line-clamp-2">
                  {myAccommodation ? mask(myAccommodation.name) : '미배정'}
                </p>
                {myAccommodation?.address && (
                  <button
                    type="button"
                    onClick={() => onCopy(myAccommodation.address, '숙소 주소')}
                    className="w-11 h-11 rounded-xl bg-elevated hover:bg-surface-hover-strong border border-line-strong text-ink-secondary dark:text-ink flex items-center justify-center shrink-0 cursor-pointer transition"
                    title="숙소 주소 빠른 복사"
                    aria-label="숙소 주소 빠른 복사"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface border border-line flex flex-col justify-between gap-2.5 min-h-[116px] shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[13.5px] font-extrabold text-ink-secondary flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-accent" />
                  <span>탑승 차량</span>
                </span>
                {myVehicle?.licensePlate && (
                  <span className="text-[11.5px] font-mono font-bold px-1.5 py-0.5 rounded-[4px] bg-sub border border-line-strong text-ink-secondary dark:bg-elevated truncate max-w-[78px]">
                    {myVehicle.licensePlate}
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between gap-1.5">
                <div className="min-w-0">
                  <p className="text-[15px] font-extrabold text-ink leading-snug truncate">
                    {myVehicle ? mask(myVehicle.name) : '미배정'}
                  </p>
                  {myVehicle?.driverName && (
                    <p className="text-[13.5px] font-medium text-ink-secondary truncate">
                      {myVehicle.driverName} 기사
                    </p>
                  )}
                </div>
                {myVehicle?.driverContact && (
                  <a
                    href={`tel:${myVehicle.driverContact}`}
                    className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong flex items-center justify-center shrink-0 transition"
                    title="운전 기사님 바로 전화"
                    aria-label="운전 기사님 바로 전화"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Accommodation Card (With Collapsible Roommates Roster) */}
          <div className="rounded-xl bg-surface border border-line p-4 space-y-3 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-accent text-[13.5px] font-extrabold tracking-wide">
                <Bed className="w-4 h-4 text-accent" />
                <span>숙소 상세 및 룸메이트</span>
              </div>
              {linkedAttendee?.roomNumber && (
                <span className="text-[12.5px] font-extrabold text-accent-ink px-2 py-0.5 rounded-lg bg-accent font-mono">
                  {linkedAttendee.roomNumber}
                </span>
              )}
            </div>

            {myAccommodation ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[13.5px] text-ink-secondary">
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold text-ink truncate">
                      {mask(myAccommodation.name)}
                    </h3>
                    <p className="text-[13.5px] truncate font-medium text-ink-secondary mt-0.5">{myAccommodation.address}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCopy(myAccommodation.address, '숙소 주소')}
                    className="w-11 h-11 rounded-xl bg-elevated hover:bg-surface-hover-strong text-ink-secondary border border-line-strong dark:text-ink flex items-center justify-center shrink-0 cursor-pointer transition"
                    title="숙소 주소 복사"
                    aria-label="숙소 주소 복사"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                {/* Collapsible Roommates list */}
                <div className="pt-2.5 border-t border-line">
                  <button
                    type="button"
                    onClick={() => setShowAllRoommates((prev) => !prev)}
                    aria-expanded={showAllRoommates}
                    className="w-full min-h-[44px] flex items-center justify-between text-[14px] font-bold text-ink cursor-pointer"
                  >
                    <span>룸메이트 ({roommates.length}명)</span>
                    <ChevronDown
                      className={`w-4 h-4 text-ink-muted dark:text-ink-secondary transition-transform ${
                        showAllRoommates ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showAllRoommates && (
                    <div className="mt-2 space-y-2">
                      {roommates.length === 0 ? (
                        <p className="text-[13.5px] text-ink-muted dark:text-ink-secondary">배정된 룸메이트가 없습니다.</p>
                      ) : (
                        roommates.map((rm) => (
                          <div
                            key={rm.id}
                            className="flex items-center justify-between min-h-[52px] py-2 px-3 rounded-xl bg-elevated border border-line text-[15px]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-ink truncate">{rm.name}</span>
                              <span className="text-[13.5px] font-medium text-ink-secondary shrink-0">{mask(rm.role)}</span>
                            </div>
                            {rm.phone && (
                              <a
                                href={`tel:${rm.phone}`}
                                className="w-11 h-11 rounded-xl bg-surface border border-line-strong text-accent hover:bg-accent hover:text-accent-ink dark:bg-sub dark:text-ink flex items-center justify-center transition shrink-0"
                                title={`${rm.name} 통화`}
                                aria-label={`${rm.name} 통화`}
                              >
                                <Phone className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[15px] text-ink-muted dark:text-ink-secondary">배정된 숙소 정보가 없습니다.</p>
            )}
          </div>

          {/* Vehicle Card (With Collapsible Co-Passengers Roster) */}
          <div className="rounded-xl bg-surface border border-line p-4 space-y-3 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-accent text-[13.5px] font-extrabold tracking-wide">
                <Car className="w-4 h-4 text-accent" />
                <span>차량 상세 및 동승 팀원</span>
              </div>
              {myVehicle?.licensePlate && (
                <span className="text-[12.5px] font-mono font-bold text-ink-secondary bg-sub border border-line-strong dark:bg-elevated px-2 py-0.5 rounded-lg">
                  {myVehicle.licensePlate}
                </span>
              )}
            </div>

            {myVehicle ? (
              <div className="space-y-3">
                <div>
                  <h3 className="text-[16px] font-bold text-ink">
                    {mask(myVehicle.name)} ({mask(myVehicle.model)})
                  </h3>
                  <div className="text-[13.5px] text-ink-secondary font-medium mt-0.5">
                    <span>{mask(myVehicle.type)}</span>
                    <span aria-hidden="true" className="mx-1.5 text-line-strong">|</span>
                    <span className="font-mono tabular-nums font-bold text-ink">
                      정원 {myVehicle.capacity}인승
                    </span>
                  </div>
                </div>

                {/* Driver Contact & WhatsApp */}
                {myVehicle.driverName && (
                  <div className="flex items-center justify-between min-h-[56px] p-3 rounded-xl bg-elevated border border-line">
                    <div>
                      <span className="text-[13.5px] font-bold text-ink-secondary block">운전 기사</span>
                      <span className="text-[15px] font-extrabold text-ink">
                        {myVehicle.driverName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {myVehicle.driverContact && (
                        <>
                          <a
                            href={`https://wa.me/${myVehicle.driverContact.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-11 h-11 rounded-xl bg-surface text-ink-secondary border border-line-strong hover:border-accent hover:text-accent dark:bg-sub dark:text-ink flex items-center justify-center transition"
                            title="기사님 WhatsApp 메시지"
                            aria-label="기사님 WhatsApp 메시지"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <a
                            href={`tel:${myVehicle.driverContact}`}
                            className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong flex items-center justify-center transition"
                            title="기사님 직통 전화"
                            aria-label="기사님 직통 전화"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Collapsible Co-passengers list */}
                <div className="pt-2.5 border-t border-line">
                  <button
                    type="button"
                    onClick={() => setShowAllCoPassengers((prev) => !prev)}
                    aria-expanded={showAllCoPassengers}
                    className="w-full min-h-[44px] flex items-center justify-between text-[14px] font-bold text-ink cursor-pointer"
                  >
                    <span>동승 팀원 ({coPassengers.length}명)</span>
                    <ChevronDown
                      className={`w-4 h-4 text-ink-muted dark:text-ink-secondary transition-transform ${
                        showAllCoPassengers ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showAllCoPassengers && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {coPassengers.length === 0 ? (
                        <p className="text-[13.5px] text-ink-muted dark:text-ink-secondary">배정된 동승 팀원이 없습니다.</p>
                      ) : (
                        coPassengers.map((cp) => (
                          <span
                            key={cp.id}
                            className="text-[13.5px] px-3 py-1.5 rounded-lg bg-elevated text-ink border border-line font-semibold dark:border-line-strong"
                          >
                            {cp.name}
                          </span>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[15px] text-ink-muted dark:text-ink-secondary">배정된 차량 정보가 없습니다.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
