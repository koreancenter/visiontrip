import React, { useRef, useEffect, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Pencil,
  Minus,
  Calendar,
  Clock,
  MapPin,
  Tag,
  User,
  X,
  Eye,
  Heading,
  Bold,
  Italic,
  Strikethrough,
  CheckSquare,
  List,
  ListOrdered,
  Quote,
  Code,
  Link2,
  Sparkles,
} from 'lucide-react';
import { ScheduleEvent, Attendee, Accommodation, Venue, Vendor, Task } from '../types';
import { useDocumentParser, eventToDocumentText } from '../hooks/useDocumentParser';
import { UniversalActionGroup } from './UniversalActionGroup';
import { SlashMentionDropdown } from './SlashMentionDropdown';
import { useSlashMention } from '../hooks/useSlashMention';
import { getCaretCoordinates } from '../utils/caretCoordinates';

/**
 * Parses inline markdown tokens: bold (**text**), italic (*text*), strike (~~text~~),
 * inline code (`code`), and markdown links ([text](url)).
 */
function renderInlineMarkdown(text: string): ReactNode {
  // Regex splitting by tokens:
  // 1: `code`
  // 2: **bold**
  // 3: ~~strike~~
  // 4: *italic*
  // 5: [link text](url)
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    // Inline code `...`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-xs border border-slate-200/80 mx-0.5"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Bold **...**
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={i} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Strike ~~...~~
    if (part.startsWith('~~') && part.endsWith('~~') && part.length >= 4) {
      return (
        <span key={i} className="line-through text-slate-400">
          {part.slice(2, -2)}
        </span>
      );
    }

    // Italic *...*
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={i} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }

    // Link [text](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, linkText, linkUrl] = linkMatch;
      return (
        <a
          key={i}
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:text-indigo-800 underline underline-offset-2 font-medium transition inline-flex items-center gap-0.5"
        >
          {linkText}
        </a>
      );
    }

    return part;
  });
}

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

  const applyFormat = useCallback((type: 'h3' | 'bold' | 'italic' | 'strike' | 'check' | 'bullet' | 'number' | 'quote' | 'code' | 'link') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.substring(start, end);
    let replacement = '';
    let selectStart = start;
    let selectEnd = start;

    // Line-level formatting: h3, check, bullet, number, quote
    const isLineLevel = ['h3', 'check', 'bullet', 'number', 'quote'].includes(type);

    if (isLineLevel) {
      // Find beginning and end of the affected line(s)
      const lineStart = content.lastIndexOf('\n', start - 1) + 1;
      const nextNewline = content.indexOf('\n', end);
      const lineEnd = nextNewline === -1 ? content.length : nextNewline;
      const targetLinesStr = content.substring(lineStart, lineEnd);
      const targetLines = targetLinesStr.split('\n');

      const formattedLines = targetLines.map((line) => {
        // Strip existing markdown line prefix if any
        const clean = line.replace(/^(###\s+|-\s*\[[ x]\]\s+|-\s+|\d+\.\s+|>\s+)/, '');
        switch (type) {
          case 'h3':
            return line.startsWith('### ') ? clean : `### ${clean || '소제목'}`;
          case 'check':
            return (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) ? clean : `- [ ] ${clean || '새 할 일'}`;
          case 'bullet':
            return line.startsWith('- ') && !line.startsWith('- [') ? clean : `- ${clean || '목록 항목'}`;
          case 'number':
            return /^\d+\.\s/.test(line) ? clean : `1. ${clean || '순서 항목'}`;
          case 'quote':
            return line.startsWith('> ') ? clean : `> ${clean || '인용구'}`;
          default:
            return line;
        }
      });

      replacement = formattedLines.join('\n');
      const updated = content.substring(0, lineStart) + replacement + content.substring(lineEnd);
      setContent(updated);

      selectStart = lineStart;
      selectEnd = lineStart + replacement.length;
    } else {
      // Inline formatting: bold, italic, strike, code, link
      switch (type) {
        case 'bold':
          if (selected.startsWith('**') && selected.endsWith('**') && selected.length >= 4) {
            replacement = selected.slice(2, -2);
            selectStart = start;
            selectEnd = start + replacement.length;
          } else {
            replacement = selected ? `**${selected}**` : '**굵은텍스트**';
            selectStart = start + 2;
            selectEnd = start + 2 + (selected ? selected.length : 5);
          }
          break;
        case 'italic':
          if (selected.startsWith('*') && selected.endsWith('*') && selected.length >= 2 && !selected.startsWith('**')) {
            replacement = selected.slice(1, -1);
            selectStart = start;
            selectEnd = start + replacement.length;
          } else {
            replacement = selected ? `*${selected}*` : '*기울임*';
            selectStart = start + 1;
            selectEnd = start + 1 + (selected ? selected.length : 3);
          }
          break;
        case 'strike':
          if (selected.startsWith('~~') && selected.endsWith('~~') && selected.length >= 4) {
            replacement = selected.slice(2, -2);
            selectStart = start;
            selectEnd = start + replacement.length;
          } else {
            replacement = selected ? `~~${selected}~~` : '~~취소선~~';
            selectStart = start + 2;
            selectEnd = start + 2 + (selected ? selected.length : 3);
          }
          break;
        case 'code':
          if (selected.startsWith('`') && selected.endsWith('`') && selected.length >= 2) {
            replacement = selected.slice(1, -1);
            selectStart = start;
            selectEnd = start + replacement.length;
          } else {
            replacement = selected ? `\`${selected}\`` : '`코드`';
            selectStart = start + 1;
            selectEnd = start + 1 + (selected ? selected.length : 2);
          }
          break;
        case 'link':
          if (selected) {
            replacement = `[${selected}](https://)`;
            selectStart = start + selected.length + 3;
            selectEnd = start + replacement.length - 1;
          } else {
            replacement = '[링크 텍스트](https://)';
            selectStart = start + 1;
            selectEnd = start + 6;
          }
          break;
      }

      const updated = content.substring(0, start) + replacement + content.substring(end);
      setContent(updated);
    }

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(selectStart, selectEnd);
      }
    }, 15);
  }, [content, setContent]);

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

  const MARKDOWN_TOOLS = [
    { type: 'h3' as const, label: '소제목 (###)', icon: Heading },
    { type: 'bold' as const, label: '굵게 (**텍스트**)', icon: Bold },
    { type: 'italic' as const, label: '기울임 (*텍스트*)', icon: Italic },
    { type: 'strike' as const, label: '취소선 (~~텍스트~~)', icon: Strikethrough },
    { type: 'check' as const, label: '체크리스트 (- [ ])', icon: CheckSquare },
    { type: 'bullet' as const, label: '글머리 기호 (-)', icon: List },
    { type: 'number' as const, label: '번호 매기기 (1.)', icon: ListOrdered },
    { type: 'quote' as const, label: '인용구 (>)', icon: Quote },
    { type: 'code' as const, label: '인라인 코드 (`)', icon: Code },
    { type: 'link' as const, label: '링크 삽입 ([텍스트](url))', icon: Link2 },
  ];

  return (
    <div
      ref={containerRef}
      id="event-document-editor-container"
      className={`flex flex-col h-full bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden transition-all duration-300 ease-out ${isSlashOpen ? 'min-h-[660px]' : ''}`}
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
                className="w-full text-xl sm:text-2xl font-bold text-slate-900 placeholder:text-slate-300 border-none bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500/40 rounded px-1 py-0.5 leading-tight tracking-tight transition"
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
                      className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer flex items-center justify-center"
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
            <div className="shrink-0 flex items-center gap-3 flex-wrap text-xs bg-slate-50/90 px-3 py-2 rounded-lg border border-slate-200/80">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-700 shrink-0">날짜:</span>
                <input
                  type="date"
                  id="event-detail-date-picker"
                  value={parsedData.date || selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-800 text-xs font-medium focus:ring-1 focus:ring-slate-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-700 shrink-0">시간:</span>
                <input
                  type="time"
                  id="event-detail-start-time-picker"
                  value={parsedData.startTime || '10:00'}
                  onChange={(e) => handleTimeChange(e.target.value, parsedData.endTime)}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-800 text-xs font-medium focus:ring-1 focus:ring-slate-400 cursor-pointer"
                />
                <span className="text-slate-400">~</span>
                <input
                  type="time"
                  id="event-detail-end-time-picker"
                  value={parsedData.endTime || '11:00'}
                  onChange={(e) => handleTimeChange(parsedData.startTime, e.target.value)}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-800 text-xs font-medium focus:ring-1 focus:ring-slate-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="shrink-0 h-px bg-slate-100" />

            {/* 10 Core Markdown Icon Toolbar + Slash Mention Trigger */}
            <div className="shrink-0 flex items-center justify-between gap-1 py-1 px-1.5 bg-slate-50/80 rounded-md border border-slate-200/70 text-slate-600">
              <div className="flex items-center gap-0.5 flex-wrap">
                {MARKDOWN_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.type}
                      type="button"
                      id={`md-btn-${tool.type}`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFormat(tool.type)}
                      title={tool.label}
                      aria-label={tool.label}
                      className="w-6 h-6 flex items-center justify-center rounded text-slate-600 hover:text-indigo-600 hover:bg-white hover:shadow-2xs active:scale-95 transition cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
                <div className="w-px h-3.5 bg-slate-200 mx-0.5" />
                {/* Slash Mention Quick Trigger Button */}
                <button
                  type="button"
                  id="md-btn-slash-mention"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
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
                  title="슬래시(/) 멘션 입력 (팀원, 숙소, 선교지, 동역자, 과제)"
                  aria-label="슬래시(/) 멘션 입력"
                  className="w-6 h-6 flex items-center justify-center rounded text-indigo-600 bg-indigo-50/90 hover:bg-indigo-100 hover:text-indigo-800 active:scale-95 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Textarea with Relative Container for Exact Inline Floating Bubble Positioning - Fills remaining space */}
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
                    className="markdown-bubble-menu absolute z-30 flex items-center gap-0.5 bg-slate-900/95 backdrop-blur-md text-white p-1 rounded-md shadow-xl border border-slate-700/80"
                  >
                    {MARKDOWN_TOOLS.map((tool) => {
                      const Icon = tool.icon;
                      return (
                        <button
                          key={`bubble-${tool.type}`}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            applyFormat(tool.type);
                            setBubblePos(null);
                          }}
                          title={tool.label}
                          aria-label={tool.label}
                          className="w-5 h-5 flex items-center justify-center rounded text-slate-300 hover:text-white hover:bg-slate-700 active:scale-95 transition cursor-pointer"
                        >
                          <Icon className="w-3 h-3" />
                        </button>
                      );
                    })}
                    <div
                      style={{ left: `${bubblePos.arrowLeft}px` }}
                      className={`absolute ${
                        bubblePos.isBelow ? '-top-1 border-l border-t' : '-bottom-1 border-r border-b'
                      } w-2 h-2 bg-slate-900 rotate-45 border-slate-700/80 pointer-events-none`}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Textarea - Single scroll container taking 100% of remaining height */}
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
                className={`flex-1 w-full bg-slate-50/40 hover:bg-slate-50/60 focus:bg-white border border-slate-200/80 rounded-lg p-3 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-1.5 focus:ring-indigo-500/40 leading-relaxed font-sans resize-none transition-all duration-300 ease-out custom-scrollbar overflow-y-auto ${isSlashOpen ? 'min-h-[480px]' : 'min-h-[280px]'}`}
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
                  className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-tight select-text truncate"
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

            {/* Event Metadata Preview Bar */}
            <div className="shrink-0 flex items-center gap-2.5 flex-wrap text-xs bg-slate-50/90 px-3.5 py-2.5 rounded-lg border border-slate-200/80">
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{parsedData.date || selectedDate}</span>
              </div>
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {parsedData.startTime || '10:00'} ~ {parsedData.endTime || '11:00'}
                </span>
              </div>
              {parsedData.location && (
                <div className="flex items-center gap-1.5 font-medium text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{parsedData.location}</span>
                </div>
              )}
              {parsedData.category && (
                <div className="flex items-center gap-1 font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200/70">
                  <Tag className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{parsedData.category}</span>
                </div>
              )}
              {parsedData.assignedStaff && (
                <div className="flex items-center gap-1.5 font-medium text-slate-700">
                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{parsedData.assignedStaff}</span>
                </div>
              )}
            </div>

            <div className="shrink-0 h-px bg-slate-100" />

            {/* Document Content / Markdown Preview - Single Scroll container taking 100% of remaining height */}
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar prose prose-sm max-w-none text-slate-800 space-y-2 font-sans leading-relaxed pr-1">
              {(!content || content.trim() === '') ? (
                <div className="py-12 text-center text-slate-400 text-xs sm:text-sm">
                  작성된 상세 메모나 진행 내용이 없습니다.
                  <br />
                  상단의 <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-medium my-1"><Pencil className="w-3 h-3 text-slate-500" /> 수정</span> 버튼을 눌러 내용을 작성해 보세요.
                </div>
              ) : (
                content.split('\n').map((line, idx) => {
                  if (line.startsWith('### ')) {
                    return (
                      <h3 key={idx} className="text-sm font-bold text-slate-900 mt-3 mb-1.5 pb-1 border-b border-slate-200/60">
                        {renderInlineMarkdown(line.replace('### ', ''))}
                      </h3>
                    );
                  }
                  if (line.startsWith('## ')) {
                    return (
                      <h2 key={idx} className="text-base font-bold text-slate-900 mt-3.5 mb-1.5">
                        {renderInlineMarkdown(line.replace('## ', ''))}
                      </h2>
                    );
                  }
                  if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) {
                    const isChecked = line.startsWith('- [x] ');
                    return (
                      <div
                        key={idx}
                        onClick={() => handleToggleCheckItem(idx)}
                        className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 py-1 px-1.5 -mx-1.5 rounded hover:bg-slate-50 cursor-pointer transition select-none group"
                        title="클릭하여 완료 상태 변경"
                      >
                        <button
                          type="button"
                          aria-label={isChecked ? '완료 취소' : '완료 체크'}
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                            isChecked
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'border-slate-300 bg-white group-hover:border-slate-500'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </button>
                        <span className={`transition ${isChecked ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          {renderInlineMarkdown(line.replace(/- \[[ x]\] /, ''))}
                        </span>
                      </div>
                    );
                  }
                  if (line.startsWith('- ')) {
                    return (
                      <li key={idx} className="text-xs sm:text-sm text-slate-700 list-disc ml-4 py-0.5">
                        {renderInlineMarkdown(line.replace('- ', ''))}
                      </li>
                    );
                  }
                  if (line.startsWith('> ')) {
                    return (
                      <blockquote key={idx} className="border-l-2 border-indigo-400 pl-3 py-1.5 text-slate-600 italic text-xs sm:text-sm my-1.5 bg-slate-50/70 rounded-r border-t-0 border-r-0 border-b-0">
                        {renderInlineMarkdown(line.replace('> ', ''))}
                      </blockquote>
                    );
                  }
                  if (/^\d+\.\s/.test(line)) {
                    return (
                      <li key={idx} className="text-xs sm:text-sm text-slate-700 list-decimal ml-4 py-0.5">
                        {renderInlineMarkdown(line.replace(/^\d+\.\s/, ''))}
                      </li>
                    );
                  }
                  if (line.trim() === '') {
                    return <div key={idx} className="h-2" />;
                  }
                  return (
                    <p key={idx} className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {renderInlineMarkdown(line)}
                    </p>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
