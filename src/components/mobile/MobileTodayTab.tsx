import { useState } from 'react';
import { BookOpen, Copy, MapPin, Phone } from 'lucide-react';
import { Accommodation, Attendee, ScheduleEvent, Task, Vehicle } from '../../types';
import { EditorialCategoryBadge } from '../EditorialCategoryBadge';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

interface MobileTodayTabProps {
  isAdminFieldView: boolean;
  attendees: Attendee[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  tasks: Task[];
  pendingTaskCount: number;
  uniqueDates: string[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  spotlightEvent: ScheduleEvent | null;
  dayQtAndPrayer: { passage: string; prayer: string };
  dayEvents: ScheduleEvent[];
  onCopy: (text: string, label: string) => void;
  onSwitchTab: (tab: 'logistics' | 'tasks' | 'emergency') => void;
}

export function MobileTodayTab({
  isAdminFieldView,
  attendees,
  accommodations,
  vehicles,
  tasks,
  pendingTaskCount,
  uniqueDates,
  selectedDate,
  onSelectDate,
  spotlightEvent,
  dayQtAndPrayer,
  dayEvents,
  onCopy,
  onSwitchTab,
}: MobileTodayTabProps) {
  const { mask, terms } = useSecurityCamouflage();
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Admin Operational Snapshot Strip */}
      {isAdminFieldView && (
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onSwitchTab('emergency')}
            className="p-2.5 rounded-xl bg-surface border border-line hover:border-accent text-left transition cursor-pointer"
          >
            <span className="text-[11px] font-bold text-ink-muted block">확정 팀원</span>
            <span className="text-[16px] font-extrabold text-ink font-mono tabular-nums mt-0.5 block">
              {attendees.filter((a) => a.status === '참여확정').length}
              <span className="text-[12px] font-semibold text-ink-muted">/{attendees.length}명</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('logistics')}
            className="p-2.5 rounded-xl bg-surface border border-line hover:border-accent text-left transition cursor-pointer"
          >
            <span className="text-[11px] font-bold text-ink-muted block">숙소·차량</span>
            <span className="text-[16px] font-extrabold text-ink font-mono tabular-nums mt-0.5 block">
              {accommodations.length}
              <span className="text-[12px] font-semibold text-ink-muted">숙 · </span>
              {vehicles.length}
              <span className="text-[12px] font-semibold text-ink-muted">차</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('tasks')}
            className="p-2.5 rounded-xl bg-surface border border-line hover:border-accent text-left transition cursor-pointer"
          >
            <span className="text-[11px] font-bold text-ink-muted block">미완료 과제</span>
            <span className="text-[16px] font-extrabold text-accent font-mono tabular-nums mt-0.5 block">
              {pendingTaskCount}
              <span className="text-[12px] font-semibold text-ink-muted">/{tasks.length}건</span>
            </span>
          </button>
        </div>
      )}

      {/* Compact Horizontal Day Scroller Carousel */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {uniqueDates.map((dateStr, idx) => {
          const isSelected = selectedDate === dateStr;
          const d = new Date(dateStr);
          const monthDay = `${d.getMonth() + 1}.${d.getDate()}`;
          const dayName = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              className={`flex flex-col items-center justify-center min-w-[64px] min-h-[60px] py-1.5 px-2.5 rounded-xl border transition cursor-pointer ${
                isSelected
                  ? 'bg-accent-soft border-accent text-ink shadow-xs dark:shadow-none'
                  : 'bg-surface border-line text-ink-secondary hover:border-accent hover:text-ink dark:border-line-strong'
              }`}
              title={mask(`${dateStr} (${dayName}요일) 사역 일정 보기`)}
              aria-label={mask(`${dateStr} (${dayName}요일) 사역 일정 보기`)}
            >
              <span className={`text-[12px] font-bold ${isSelected ? 'text-accent' : 'text-ink-muted dark:text-ink-secondary'}`}>
                {idx + 1}일차
              </span>
              <span className="text-[15px] font-extrabold font-mono tabular-nums text-ink">{monthDay}</span>
              <span className={`text-[12px] font-semibold ${isSelected ? 'text-accent' : 'text-ink-muted dark:text-ink-secondary'}`}>
                {dayName}
              </span>
            </button>
          );
        })}
      </div>

      {/* NOW / NEXT 1-Second Spotlight Banner */}
      {spotlightEvent && (
        <div className="p-4 rounded-xl bg-accent-soft dark:bg-highlight-soft border border-accent-soft-border border-t-2 border-t-accent flex items-center justify-between gap-3 shadow-xs dark:shadow-none">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 text-[13.5px] font-extrabold text-ink font-mono tabular-nums">
              <span className="px-2 py-0.5 rounded-[4px] bg-accent text-accent-ink text-[11.5px] leading-none">
                {spotlightEvent.status === '진행중'
                  ? 'NOW'
                  : spotlightEvent.status === '완료'
                  ? 'DONE'
                  : 'NEXT'}
              </span>
              <span className="text-accent">
                {spotlightEvent.startTime || '00:00'}–{spotlightEvent.endTime || '00:00'}
              </span>
            </div>
            <p className="text-[15px] font-extrabold text-ink truncate">
              {mask(spotlightEvent.title)}
            </p>
            {spotlightEvent.location && (
              <p className="text-[13.5px] font-medium text-ink-secondary flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-accent" />
                <span className="truncate">{mask(spotlightEvent.location)}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {spotlightEvent.location && (
              <button
                type="button"
                onClick={() => onCopy(spotlightEvent.location, '장소')}
                className="w-11 h-11 rounded-xl bg-surface hover:bg-elevated border border-line-strong text-ink-secondary dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink flex items-center justify-center transition cursor-pointer"
                title="다음 일정 장소 복사"
                aria-label="다음 일정 장소 복사"
              >
                <Copy className="w-4 h-4" />
              </button>
            )}
            {spotlightEvent.contact && (
              <a
                href={`tel:${spotlightEvent.contact}`}
                className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong flex items-center justify-center transition"
                title="담당자 전화 걸기"
                aria-label="담당자 전화 걸기"
              >
                <Phone className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Compact QT / Prayer Topic Card */}
      {(dayQtAndPrayer.passage || dayQtAndPrayer.prayer) && (
        <div className="p-4 rounded-xl bg-surface border border-line space-y-2.5 shadow-xs dark:shadow-none">
          <div className="flex items-center gap-1.5 text-[13.5px] text-accent font-extrabold tracking-wide">
            <BookOpen className="w-4 h-4 text-status-blue" />
            <span>{mask('오늘의 말씀 & 중보기도')}</span>
          </div>
          {dayQtAndPrayer.passage && (
            <p className="text-[15px] text-ink font-serif leading-relaxed font-medium">
              {mask(dayQtAndPrayer.passage)}
            </p>
          )}
          {dayQtAndPrayer.prayer && (
            <div className="pt-2.5 border-t border-line text-[13.5px] text-ink-secondary leading-relaxed">
              <span className="text-highlight font-extrabold mr-1.5">{mask('중보:')}</span>
              {mask(dayQtAndPrayer.prayer)}
            </div>
          )}
        </div>
      )}

      {/* High-Density Timeline Events List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[14px] text-ink-secondary px-0.5 pb-1.5 border-b border-line">
          <span className="text-[18px] font-extrabold text-ink">{terms.scheduleTab}</span>
          <span className="font-mono tabular-nums text-[13.5px] font-bold text-accent">
            {dayEvents.length}건
          </span>
        </div>

        {dayEvents.length === 0 ? (
          <div className="py-10 text-center rounded-xl bg-surface border border-line text-ink-muted dark:text-ink-secondary text-[15px] font-medium p-4 shadow-xs dark:shadow-none">
            {mask('등록된 사역 일정이 없습니다.')}
          </div>
        ) : (
          dayEvents.map((evt) => {
            const isExpanded = expandedEventId === evt.id;
            const isDone = evt.status === '완료';

            return (
              <div
                key={evt.id}
                className={`rounded-xl border transition overflow-hidden shadow-xs dark:shadow-none ${
                  isDone
                    ? 'bg-elevated border-line dark:bg-sub dark:border-line-strong opacity-80'
                    : 'bg-surface border-line dark:border-line-strong'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left p-4 cursor-pointer min-h-[56px] flex items-start gap-3"
                >
                  {/* Left Compact Time Rail */}
                  <div className="w-[54px] shrink-0 font-mono tabular-nums pt-0.5">
                    <p className="text-[14px] font-extrabold text-accent leading-none">
                      {evt.startTime || '00:00'}
                    </p>
                    <p className="text-[12.5px] text-ink-muted dark:text-ink-secondary mt-1 leading-none">
                      {evt.endTime || '00:00'}
                    </p>
                  </div>

                  {/* Right Title, Badge & Metadata */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-extrabold text-ink leading-snug truncate">
                        {mask(evt.title)}
                      </h3>
                      <span
                        className={`text-[12.5px] font-bold shrink-0 ${
                          isDone ? 'text-status-emerald' : 'text-ink-secondary'
                        }`}
                      >
                        {evt.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-ink-secondary">
                      <EditorialCategoryBadge category={evt.category} />
                      {evt.location && (
                        <span className="flex items-center gap-1 truncate font-medium max-w-[190px]">
                          <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                          <span className="truncate">{mask(evt.location)}</span>
                        </span>
                      )}
                      {evt.assignedStaff && (
                        <span className="text-ink font-semibold truncate">
                          · {evt.assignedStaff}
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                {/* Expanded Memo Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-line bg-elevated space-y-3">
                    {evt.memo ? (
                      <div className="text-[14px] text-ink-secondary whitespace-pre-wrap leading-relaxed font-sans">
                        {mask(evt.memo)}
                      </div>
                    ) : (
                      <p className="text-[13.5px] text-ink-muted dark:text-ink-secondary">상세 메모가 없습니다.</p>
                    )}

                    {/* Quick Icon-Only Actions (44x44px hitboxes) */}
                    {(evt.location || evt.contact) && (
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                        {evt.location && (
                          <button
                            type="button"
                            onClick={() => onCopy(evt.location, '장소')}
                            className="w-11 h-11 rounded-xl bg-surface border border-line-strong text-ink-secondary hover:bg-sub dark:text-ink dark:hover:bg-surface-hover-strong transition flex items-center justify-center cursor-pointer"
                            title="장소 주소 복사"
                            aria-label="장소 주소 복사"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                        {evt.contact && (
                          <a
                            href={`tel:${evt.contact}`}
                            className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong transition flex items-center justify-center"
                            title={`담당자 전화 걸기: ${evt.contact}`}
                            aria-label={`담당자 전화 걸기: ${evt.contact}`}
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
