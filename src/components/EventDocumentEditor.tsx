import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, X } from 'lucide-react';
import { ScheduleEvent, Attendee, Accommodation, Venue, Vendor, Task } from '../types';
import { useDocumentParser, eventToDocumentText } from '../hooks/useDocumentParser';
import { UniversalActionGroup } from './UniversalActionGroup';
import { SlashMentionDropdown } from './SlashMentionDropdown';
import { useSlashMention } from '../hooks/useSlashMention';
import { getCaretCoordinates } from '../utils/caretCoordinates';
import { MarkdownContentRenderer } from './markdown/MarkdownContentRenderer';
import { MarkdownToolbar, applyMarkdownFormat, MARKDOWN_TOOLS } from './markdown/MarkdownToolbar';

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
  attendees,
  accommodations,
  venues,
  vendors,
  tasks,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(!selectedEvent);

  const initialValues = React.useMemo(() => {
    if (selectedEvent) {
      return eventToDocumentText(selectedEvent);
    }
    return {
      title: '',
      content: `일시: ${selectedDate} 09:00 ~ 12:00\n장소: @발리 케이웨이브 미션 선교센터\n카테고리: #문화사역/공연\n담당: 이진우 목사, 김하은 청년회장\n\n### 사역 진행 내용\n- [ ] 개회 찬양 및 팀원 파송 기도\n- [ ] K-Wave 문화교실(한국어 강좌 & K-Pop 가스펠 워크숍)\n- [ ] 복음 팔찌 공과활동 및 선물 나눔\n\n> 큐티 본문: 마가복음 16:15\n> 중보기도: 발리 청소년과 어린이들의 마음에 복음의 씨앗이 심겨지도록`,
    };
  }, [selectedEvent, selectedDate]);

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

  // Slash Command Mention Hook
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
    content,
    setContent,
    attendees,
    accommodations,
    venues,
    vendors,
    tasks,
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

  // When focusTrigger fires (e.g. pencil button clicked on time card), enter edit mode and focus title input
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
          containerRef.current.classList.add('ring-2', 'ring-indigo-500');
          setTimeout(() => {
            containerRef.current?.classList.remove('ring-2', 'ring-indigo-500');
          }, 1200);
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

  const handleCancelEdit = () => {
    setTitle(initialValues.title);
    setContent(initialValues.content);
    setIsEditing(false);
  };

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

  // Toggle a checklist item directly from preview mode or edit mode
  const handleToggleCheckItem = (lineIndex: number) => {
    const lines = content.split('\n');
    if (lineIndex < 0 || lineIndex >= lines.length) return;
    const target = lines[lineIndex];

    if (target.startsWith('- [ ] ')) {
      lines[lineIndex] = target.replace('- [ ] ', '- [x] ');
    } else if (target.startsWith('- [x] ')) {
      lines[lineIndex] = target.replace('- [x] ', '- [ ] ');
    } else {
      return;
    }

    const updated = lines.join('\n');
    setContent(updated);

    // If an existing event is loaded, auto-persist the checked state
    if (selectedEvent?.id) {
      onSaveEvent(
        {
          id: selectedEvent.id,
          documentContent: updated,
        },
        false
      );
    }
  };

  const [bubblePos, setBubblePos] = useState<{ x: number; y: number; arrowLeft: number; isBelow: boolean } | null>(null);

  const handleSelectText = () => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setBubblePos(null);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    if (start !== end && end - start > 0) {
      const coords = getCaretCoordinates(textarea, start);

      const caretX = coords.left - textarea.scrollLeft;
      const caretY = coords.top - textarea.scrollTop;

      if (caretY < -25 || caretY > textarea.clientHeight + 15) {
        setBubblePos(null);
        return;
      }

      const BUBBLE_WIDTH = 244;
      const BUBBLE_HEIGHT = 32;
      const GAP = 6;

      let isBelow = false;
      let bubbleY = caretY - BUBBLE_HEIGHT - GAP;

      if (bubbleY < 0) {
        bubbleY = caretY + coords.lineHeight + GAP;
        isBelow = true;
      }

      let bubbleX = caretX - (BUBBLE_WIDTH / 2) + 12;
      const maxLeft = Math.max(0, textarea.clientWidth - BUBBLE_WIDTH - 4);
      bubbleX = Math.min(Math.max(4, bubbleX), maxLeft);

      const arrowLeft = Math.min(Math.max(10, caretX - bubbleX + 4), BUBBLE_WIDTH - 18);

      setBubblePos({
        x: bubbleX,
        y: bubbleY,
        arrowLeft,
        isBelow,
      });
    } else {
      setBubblePos(null);
    }
  };

  useEffect(() => {
    const handleDocumentMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (textareaRef.current?.contains(target)) return;
      if (target.closest('.markdown-bubble-menu')) return;
      setBubblePos(null);
    };
    document.addEventListener('mousedown', handleDocumentMouseDown);
    return () => document.removeEventListener('mousedown', handleDocumentMouseDown);
  }, []);

  return (
    <div
      ref={containerRef}
      id="event-document-editor-container"
      className={`flex flex-col h-full bg-[#121215] text-[#F5F3ED] rounded-xl border border-[#26262C] shadow-xs overflow-hidden transition-all duration-300 ease-out ${isSlashOpen ? 'min-h-[660px]' : ''}`}
    >
      <div className="flex-1 p-4 sm:p-5 overflow-hidden flex flex-col space-y-3 min-h-0">
        {isEditing ? (
          /* ================= EDIT MODE ================= */
          <>
            {/* Title Input & Edit Actions Header */}
            <div className="shrink-0 flex items-center justify-between gap-3">
              <input
                ref={titleInputRef}
                id="event-detail-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="제목 없는 행사 (예: 기조 강연 및 오프닝 세션)"
                className="w-full text-xl sm:text-2xl font-bold text-[#F5F3ED] placeholder:text-[#6E6A62] border-none bg-transparent focus:outline-none focus:ring-1 focus:ring-[#F5F3ED]/40 rounded px-1 py-0.5 leading-tight tracking-tight transition"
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
                  selectedEvent ? (
                    <button
                      type="button"
                      id="btn-cancel-edit-event"
                      onClick={handleCancelEdit}
                      className="p-1.5 rounded-md text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] transition cursor-pointer flex items-center justify-center border border-[#26262C]"
                      title="수정 취소"
                      aria-label="수정 취소"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : null
                }
              />
            </div>

            {/* Date & Time Picker */}
            <div className="shrink-0 flex items-center gap-3 flex-wrap text-xs bg-[#18181D] px-3 py-2 rounded-lg border border-[#26262C]">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#A29E94] shrink-0" />
                <span className="font-semibold text-[#A29E94] shrink-0">날짜:</span>
                <input
                  type="date"
                  id="event-detail-date-picker"
                  value={parsedData.date || selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="px-2 py-0.5 bg-[#0A0A0B] border border-[#26262C] rounded text-[#F5F3ED] text-xs font-medium focus:ring-1 focus:ring-[#F5F3ED]/40 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#A29E94] shrink-0" />
                <span className="font-semibold text-[#A29E94] shrink-0">시간:</span>
                <input
                  type="time"
                  id="event-detail-start-time-picker"
                  value={parsedData.startTime || '10:00'}
                  onChange={(e) => handleTimeChange(e.target.value, parsedData.endTime)}
                  className="px-2 py-0.5 bg-[#0A0A0B] border border-[#26262C] rounded text-[#F5F3ED] text-xs font-medium focus:ring-1 focus:ring-[#F5F3ED]/40 cursor-pointer"
                />
                <span className="text-[#6E6A62]">~</span>
                <input
                  type="time"
                  id="event-detail-end-time-picker"
                  value={parsedData.endTime || '11:00'}
                  onChange={(e) => handleTimeChange(parsedData.startTime, e.target.value)}
                  className="px-2 py-0.5 bg-[#0A0A0B] border border-[#26262C] rounded text-[#F5F3ED] text-xs font-medium focus:ring-1 focus:ring-[#F5F3ED]/40 cursor-pointer"
                />
              </div>
            </div>

            <div className="shrink-0 h-px bg-[#26262C]" />

            {/* Unified Markdown Icon Toolbar + Slash Mention Trigger */}
            <MarkdownToolbar
              textareaRef={textareaRef}
              content={content}
              setContent={setContent}
              idPrefix="md"
              onSlashTrigger={() => {
                const textarea = textareaRef.current;
                if (!textarea) return;
                const val = textarea.value;
                const cursor = textarea.selectionStart;
                // Add newline if needed, then '/'
                const prefix = cursor > 0 && val[cursor - 1] !== '\n' ? '\n/' : '/';
                const updated = val.substring(0, cursor) + prefix + val.substring(cursor);
                setContent(updated);
                const newPos = cursor + prefix.length;
                setTimeout(() => {
                  if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.setSelectionRange(newPos, newPos);
                    handleSlashCheckTrigger();
                  }
                }, 20);
              }}
            />

            {/* Textarea with Relative Container for Exact Inline Floating Bubble Positioning */}
            <div className={`relative w-full flex-1 min-h-0 flex flex-col transition-all duration-300 ease-out ${isSlashOpen ? 'min-h-[480px]' : 'min-h-[280px]'}`}>
              <AnimatePresence>
                {bubblePos && (
                  <motion.div
                    key="markdown-bubble-menu"
                    initial={{ opacity: 0, y: bubblePos.isBelow ? -6 : 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: bubblePos.isBelow ? -6 : 6, scale: 0.96 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    style={{ top: `${bubblePos.y}px`, left: `${bubblePos.x}px` }}
                    className="markdown-bubble-menu absolute z-30 flex items-center gap-0.5 bg-[#18181D]/95 backdrop-blur-md text-[#F5F3ED] p-1 rounded-md shadow-xl border border-[#26262C]"
                  >
                    {MARKDOWN_TOOLS.map((tool) => {
                      const Icon = tool.icon;
                      return (
                        <button
                          key={`bubble-${tool.type}`}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            applyMarkdownFormat(tool.type, content, setContent, textareaRef);
                            setBubblePos(null);
                          }}
                          title={tool.label}
                          aria-label={tool.label}
                          className="w-5 h-5 flex items-center justify-center rounded text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#202026] active:scale-95 transition cursor-pointer"
                        >
                          <Icon className="w-3 h-3" />
                        </button>
                      );
                    })}
                    <div
                      style={{ left: `${bubblePos.arrowLeft}px` }}
                      className={`absolute ${
                        bubblePos.isBelow ? '-top-1 border-l border-t' : '-bottom-1 border-r border-b'
                      } w-2 h-2 bg-[#18181D] rotate-45 border-[#26262C] pointer-events-none`}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  handleSelectText();
                  handleSlashCheckTrigger();
                }}
                onSelect={() => {
                  handleSelectText();
                  handleSlashCheckTrigger();
                }}
                onKeyUp={(e) => {
                  handleSelectText();
                  if (!['ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape'].includes(e.key)) {
                    handleSlashCheckTrigger();
                  }
                }}
                onKeyDown={handleSlashKeyDown}
                onMouseUp={() => {
                  handleSelectText();
                  handleSlashCheckTrigger();
                }}
                onScroll={handleSelectText}
                placeholder={`자유롭게 사역 내용을 적어보세요.\n💡 문장 첫머리에 '/' 입력 시 팀원, 숙소, 선교지, 동역자, 과제 멘션 가능\n예시:\n일시: 2026-09-08 09:00 ~ 12:30\n장소: @매림 산족어린이센터\n/팀원\n담당: 박소연 팀장\n\n### 사역 순서\n- [ ] 현지어 찬양 및 율동\n- [ ] 복음 스킷드라마 및 말씀 나눔`}
                className={`flex-1 w-full bg-[#0A0A0B] hover:bg-[#0E0E11] focus:bg-[#0A0A0B] border border-[#26262C] rounded-lg p-3 text-sm text-[#F5F3ED] placeholder:text-[#6E6A62] focus:outline-none focus:ring-1 focus:ring-[#F5F3ED]/40 leading-relaxed font-sans resize-none transition-all duration-300 ease-out custom-scrollbar overflow-y-auto ${isSlashOpen ? 'min-h-[480px]' : 'min-h-[280px]'}`}
              />

              {/* Floating Slash Mention Dropdown Menu */}
              {isSlashOpen && (
                <SlashMentionDropdown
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
          </>
        ) : (
          /* ================= PREVIEW MODE ================= */
          <>
            {/* Title & Preview Actions Header */}
            <div className="shrink-0 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h2
                  id="event-detail-title-preview"
                  className="text-xl sm:text-2xl font-bold text-[#F5F3ED] tracking-tight leading-tight select-text truncate"
                  title={title || selectedEvent?.title || '제목 없는 행사'}
                >
                  {title || selectedEvent?.title || '제목 없는 행사'}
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
            <div className="shrink-0 flex items-center gap-2 flex-wrap text-xs text-[#A29E94] font-medium py-1">
              <span className="font-mono tabular-nums text-[#F5F3ED]">{parsedData.date || selectedDate}</span>
              <span aria-hidden="true" className="text-[#6E6A62]">·</span>
              <span className="font-mono tabular-nums text-[#F5F3ED]">
                {parsedData.startTime || '10:00'} ~ {parsedData.endTime || '11:00'}
              </span>
              {parsedData.location && (
                <>
                  <span aria-hidden="true" className="text-[#6E6A62]">·</span>
                  <span className="text-[#F5F3ED]">@{parsedData.location}</span>
                </>
              )}
              {parsedData.category && (
                <>
                  <span aria-hidden="true" className="text-[#6E6A62]">·</span>
                  <span className="text-[#A29E94]">#{parsedData.category}</span>
                </>
              )}
              {parsedData.assignedStaff && (
                <>
                  <span aria-hidden="true" className="text-[#6E6A62]">·</span>
                  <span className="text-[#A29E94]">담당: {parsedData.assignedStaff}</span>
                </>
              )}
            </div>

            <div className="shrink-0 h-px bg-[#26262C]" />

            {/* Document Content / Markdown Preview */}
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
              <MarkdownContentRenderer
                content={content}
                onToggleCheckItem={handleToggleCheckItem}
                showEditHint={true}
                emptyMessage="작성된 상세 메모나 진행 내용이 없습니다."
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
