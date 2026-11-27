import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Calendar, Clock, Plus } from 'lucide-react';
import { ScheduleEvent, Attendee, Accommodation, Venue, Vendor, Task } from '../types';
import { useDocumentParser, eventToDocumentText } from '../hooks/useDocumentParser';
import { UniversalActionGroup } from './UniversalActionGroup';
import { UniversalRichEditor } from './UniversalRichEditor';
import { useCamouflage } from '../context/CamouflageContext';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';

interface EventDocumentEditorProps {
  selectedEvent: ScheduleEvent | null;
  selectedDate: string;
  onSaveEvent: (data: Partial<ScheduleEvent>, isNew?: boolean) => void;
  onDeleteEvent?: (id: string) => void;
  onSelectNewEvent?: () => void;
  onDirtyChange?: (isDirty: boolean, saveFn?: () => void) => void;
  focusTrigger?: number;
  previewTrigger?: number;
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  venues?: Venue[];
  vendors?: Vendor[];
  tasks?: Task[];
}

export const EventDocumentEditor: React.FC<EventDocumentEditorProps> = ({
  selectedEvent,
  selectedDate,
  onSaveEvent,
  onDeleteEvent,
  onSelectNewEvent,
  onDirtyChange,
  focusTrigger,
  previewTrigger,
  attendees = [],
  accommodations = [],
  venues = [],
  vendors = [],
  tasks = [],
}) => {
  const { mask } = useCamouflage();
  const containerRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(!selectedEvent);

  const initialValues = React.useMemo(() => {
    if (selectedEvent) {
      return eventToDocumentText(selectedEvent);
    }
    const defaultTemplate = `일시: ${selectedDate} 09:00 ~ 12:00\n장소: @발리 케이웨이브 미션 선교센터\n카테고리: #문화사역/공연\n담당: 이진우 목사, 김하은 청년회장\n\n### 사역 진행 내용\n- [ ] 개회 찬양 및 팀원 파송 기도\n- [ ] K-Wave 문화교실(한국어 강좌 & K-Pop 가스펠 워크숍)\n- [ ] 복음 팔찌 공과활동 및 선물 나눔\n\n> 큐티 본문: 마가복음 16:15\n> 중보기도: 발리 청소년과 어린이들의 마음에 복음의 씨앗이 심겨지도록`;
    return {
      title: '',
      content: mask(defaultTemplate),
    };
  }, [selectedEvent, selectedDate, mask]);

  const {
    title,
    setTitle,
    content,
    setContent,
    parsedData,
  } = useDocumentParser({
    initialTitle: initialValues.title,
    initialContent: initialValues.content,
    fallbackDate: selectedDate,
  });

  // When selectedEvent changes (card clicked), default to preview mode for existing event
  useEffect(() => {
    if (selectedEvent) {
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  }, [selectedEvent?.id]);

  // When clicking the card in schedule view or preview trigger fires
  useEffect(() => {
    if (previewTrigger && previewTrigger > 0) {
      setIsEditing(false);
      if (containerRef.current) {
        containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [previewTrigger]);

  // When focusTrigger fires, enter edit mode and focus title input
  useEffect(() => {
    if (focusTrigger && focusTrigger > 0) {
      setIsEditing(true);
      const timer = setTimeout(() => {
        if (titleInputRef.current) {
          titleInputRef.current.focus();
          titleInputRef.current.select();
        }
        if (containerRef.current) {
          containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [focusTrigger]);

  useEffect(() => {
    if (!selectedEvent && isEditing && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [selectedEvent, isEditing]);

  const handleManualSave = () => {
    const payload: Partial<ScheduleEvent> = {
      title: (title || parsedData.title || '제목 없는 행사').trim(),
      date: parsedData.date || selectedDate,
      startTime: parsedData.startTime || '10:00',
      endTime: parsedData.endTime || '11:00',
      location: parsedData.location,
      assignedStaff: parsedData.assignedStaff,
      category: parsedData.category,
      status: parsedData.status,
      memo: parsedData.memo,
      contact: parsedData.contact,
      documentContent: content,
    };

    if (selectedEvent?.id) {
      payload.id = selectedEvent.id;
      payload.venueId = selectedEvent.venueId;
      payload.vendorId = selectedEvent.vendorId;
      payload.order = selectedEvent.order;
      payload.isArchived = selectedEvent.isArchived;
      onSaveEvent(payload, false);
      setSaveFeedback('저장되었습니다.');
    } else {
      onSaveEvent(payload, true);
      setSaveFeedback('일정이 등록되었습니다.');
    }

    setIsEditing(false);

    setTimeout(() => {
      setSaveFeedback(null);
    }, 2000);
  };

  const isDirty = React.useMemo(() => {
    if (!isEditing) return false;
    if (!selectedEvent) {
      return Boolean(title.trim()) || content !== initialValues.content;
    }
    return title !== initialValues.title || content !== initialValues.content;
  }, [isEditing, selectedEvent, title, content, initialValues]);

  const handleManualSaveRef = useRef(handleManualSave);
  handleManualSaveRef.current = handleManualSave;

  const stableSaveFn = useCallback(() => {
    handleManualSaveRef.current();
  }, []);

  useEffect(() => {
    onDirtyChange?.(isDirty, stableSaveFn);
  }, [isDirty, onDirtyChange, stableSaveFn]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  const handleDateChange = (newDate: string) => {
    if (!newDate) return;
    const dateRegex = /(?:날짜|일자|일시|date)?[:\s]*(\b20\d{2}[-./](?:0?[1-9]|1[0-2])[-./](?:0?[1-9]|[12]\d|3[01])\b)/i;
    let newContent = content;
    if (dateRegex.test(newContent)) {
      newContent = newContent.replace(dateRegex, (match, p1) => match.replace(p1, newDate));
    } else {
      newContent = `일시: ${newDate} ${parsedData.startTime || '10:00'} ~ ${parsedData.endTime || '11:00'}\n${newContent}`;
    }
    setContent(newContent);
  };

  const handleTimeChange = (newStart: string, newEnd: string) => {
    if (!newStart) return;
    const effectiveEnd = newEnd || parsedData.endTime || newStart;
    const timeRangeRegex = /(?:시간|일시|time)?[:\s]*(\d{1,2}:\d{2})\s*(?:~|-|to)\s*(\d{1,2}:\d{2})/i;
    let newContent = content;
    if (timeRangeRegex.test(newContent)) {
      newContent = newContent.replace(timeRangeRegex, (match, p1, p2) => match.replace(p1, newStart).replace(p2, effectiveEnd));
    } else {
      newContent = `시간: ${newStart} ~ ${effectiveEnd}\n${newContent}`;
    }
    setContent(newContent);
  };

  return (
    <div
      ref={containerRef}
      id="event-document-editor-container"
      className="flex flex-col h-full bg-white dark:bg-[#261C1A] text-[#0F172A] dark:text-[#F7F4ED] overflow-hidden"
    >
      <div className="flex-1 p-6 overflow-hidden flex flex-col space-y-5 min-h-0">
        {isEditing ? (
          /* ================= EDIT MODE ================= */
          <>
            {/* Title Input & Edit Actions Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
              <input
                ref={titleInputRef}
                id="event-detail-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="제목 없는 행사 (예: 기조 강연 및 오프닝 세션)"
                className="w-full text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] border-none bg-transparent focus:outline-hidden focus:ring-1 focus:ring-[#1B4332] dark:focus:ring-[#E2C38B] rounded-[4px] px-1.5 py-0.5 leading-tight tracking-tight transition"
              />
              <UniversalActionGroup
                mode="edit"
                onSave={handleManualSave}
                saveLabel="저장"
                saveFeedback={saveFeedback}
                onDelete={() => {
                  if (selectedEvent && onDeleteEvent) {
                    onDeleteEvent(selectedEvent.id);
                  } else {
                    setTitle('');
                    setContent('');
                  }
                }}
                deleteLabel={selectedEvent ? '삭제' : '초기화'}
                deleteTitle={selectedEvent ? '삭제' : '초기화'}
                extraActions={
                  onSelectNewEvent ? (
                    <button
                      type="button"
                      onClick={onSelectNewEvent}
                      className="w-8 h-8 text-[#0F172A] bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] hover:border-[#1B4332]/50 dark:text-[#F7F4ED] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] border dark:border-[#F7F4ED]/20 dark:hover:border-[#E2C38B]/60 rounded-[4px] transition cursor-pointer flex items-center justify-center"
                      title="새 일정 등록"
                      aria-label="새 일정 등록"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  ) : null
                }
              />
            </div>

            {/* Quick DateTime Adjuster Bar */}
            <div className="shrink-0 flex items-center gap-3 flex-wrap bg-[#F8FAFC] dark:bg-[#302422] px-4 py-3 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] text-[14px]">
              <div className="flex items-center gap-2 text-[#475569] dark:text-[#C7C1B5]">
                <Calendar className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                <input
                  type="date"
                  value={parsedData.date || selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="bg-white text-[#0F172A] border-[#CBD5E1] focus:border-[#1B4332] dark:bg-[#211715] dark:text-[#F7F4ED] text-[13px] font-bold border dark:border-[#F7F4ED]/20 dark:focus:border-[#E2C38B] rounded-[4px] px-2.5 py-1.5 focus:outline-hidden font-mono tabular-nums"
                />
              </div>

              <div className="flex items-center gap-2 text-[#475569] dark:text-[#C7C1B5]">
                <Clock className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                <input
                  type="time"
                  value={parsedData.startTime || '10:00'}
                  onChange={(e) => handleTimeChange(e.target.value, parsedData.endTime || '')}
                  className="bg-white text-[#0F172A] border-[#CBD5E1] focus:border-[#1B4332] dark:bg-[#211715] dark:text-[#F7F4ED] text-[13px] font-bold border dark:border-[#F7F4ED]/20 dark:focus:border-[#E2C38B] rounded-[4px] px-2.5 py-1.5 focus:outline-hidden font-mono tabular-nums"
                />
                <span className="text-[#64748B] dark:text-[#948E82] font-bold">~</span>
                <input
                  type="time"
                  value={parsedData.endTime || '11:00'}
                  onChange={(e) => handleTimeChange(parsedData.startTime || '', e.target.value)}
                  className="bg-white text-[#0F172A] border-[#CBD5E1] focus:border-[#1B4332] dark:bg-[#211715] dark:text-[#F7F4ED] text-[13px] font-bold border dark:border-[#F7F4ED]/20 dark:focus:border-[#E2C38B] rounded-[4px] px-2.5 py-1.5 focus:outline-hidden font-mono tabular-nums"
                />
              </div>

              {parsedData.location && (
                <span className="text-[#1B4332] dark:text-[#E2C38B] font-semibold text-[13px] truncate">
                  @{parsedData.location}
                </span>
              )}
            </div>

            {/* Unified TipTap Rich-Text Editor Canvas */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[6px]">
              <UniversalRichEditor
                content={content}
                onChange={setContent}
                placeholder={mask('사역 내용 및 일정을 입력하세요... (/ 입력 시 참가자, 숙소, 장소, 동역자, 과제 멘션 가능)')}
                editable={true}
                minHeight="280px"
                className="flex-1 border-0"
                attendees={attendees}
                accommodations={accommodations}
                venues={venues}
                vendors={vendors}
                tasks={tasks}
              />
            </div>
          </>
        ) : (
          /* ================= PREVIEW MODE ================= */
          <>
            {/* Title & Preview Actions Header */}
            <div className="shrink-0 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h2
                  id="event-detail-title-preview"
                  className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight leading-snug select-text break-keep"
                  title={mask(title || selectedEvent?.title || '제목 없는 행사')}
                >
                  {mask(title || selectedEvent?.title || '제목 없는 행사')}
                </h2>
              </div>
              <UniversalActionGroup
                mode="view"
                onToggleMode={() => {
                  setIsEditing(true);
                  setTimeout(() => {
                    titleInputRef.current?.focus();
                    titleInputRef.current?.select();
                  }, 50);
                }}
                editModeLabel="수정"
                saveFeedback={saveFeedback}
                onDelete={() => {
                  if (selectedEvent && onDeleteEvent) {
                    onDeleteEvent(selectedEvent.id);
                  } else {
                    setTitle('');
                    setContent('');
                  }
                }}
                deleteLabel={selectedEvent ? '삭제' : '초기화'}
                deleteTitle={selectedEvent ? '삭제' : '초기화'}
              />
            </div>

            {/* Event Metadata Preview Bar - Zero-Pill Editorial Typography */}
            <div className="shrink-0 flex items-center gap-2.5 flex-wrap text-[14px] text-[#475569] dark:text-[#C7C1B5] font-semibold py-1">
              {parsedData.category && <EditorialCategoryBadge category={parsedData.category} />}
              <span className="font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED] font-bold">{parsedData.date || selectedDate}</span>
              <span aria-hidden="true" className="text-[#64748B] dark:text-[#948E82]">·</span>
              <span className="font-mono tabular-nums text-[#0F172A] dark:text-[#F7F4ED] font-bold">
                {parsedData.startTime || '10:00'} ~ {parsedData.endTime || '11:00'}
              </span>
              {parsedData.location && (
                <>
                  <span aria-hidden="true" className="text-[#64748B] dark:text-[#948E82]">·</span>
                  <span className="text-[#1B4332] dark:text-[#E2C38B]">@{mask(parsedData.location)}</span>
                </>
              )}
              {parsedData.category && (
                <>
                  <span aria-hidden="true" className="text-[#64748B] dark:text-[#948E82]">·</span>
                  <span className="text-[#475569] dark:text-[#C7C1B5]">#{mask(parsedData.category)}</span>
                </>
              )}
              {parsedData.assignedStaff && (
                <>
                  <span aria-hidden="true" className="text-[#64748B] dark:text-[#948E82]">·</span>
                  <span className="text-[#475569] dark:text-[#C7C1B5]">담당: {mask(parsedData.assignedStaff)}</span>
                </>
              )}
            </div>

            <div className="shrink-0 h-px bg-[#E2E8F0] dark:bg-[#F7F4ED]/14" />

            {/* Document Content / TipTap Formatted Preview */}
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
              <UniversalRichEditor
                content={content}
                editable={false}
                emptyMessage="작성된 상세 메모나 진행 내용이 없습니다."
                className="border-0 bg-transparent"
                attendees={attendees}
                accommodations={accommodations}
                venues={venues}
                vendors={vendors}
                tasks={tasks}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
