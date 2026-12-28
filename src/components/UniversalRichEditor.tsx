import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table';
import { Markdown } from 'tiptap-markdown';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Highlighter,
  Link2,
  Unlink,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Minus,
  Undo,
  Redo,
  RemoveFormatting,
  AtSign,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  IndentIncrease,
  IndentDecrease,
  CornerDownRight,
  WrapText,
  Table2,
  BetweenVerticalStart,
  BetweenVerticalEnd,
  BetweenHorizontalStart,
  BetweenHorizontalEnd,
  Trash2,
  Merge,
  Split,
  PanelTop,
  FilePlus2,
  X,
  Check,
  Columns2,
  Rows2,
} from 'lucide-react';
import {
  SlashMentionDropdown,
  MentionCategory,
  MentionItem,
  MENTION_CATEGORIES,
  SLASH_BLOCK_ACTIONS,
  SlashBlockAction,
} from './SlashMentionDropdown';
import {
  IndentExtension,
  RichParagraph,
  RichHeading,
  RichBlockquote,
} from './editor/IndentExtension';
import { Attendee, Accommodation, Vehicle, Venue, Vendor, Task } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

export interface EditorSnippetOption {
  id: string;
  label: string;
  html: string;
}

export interface UniversalRichEditorProps {
  content: string;
  onChange?: (markdown: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  editable?: boolean;
  minHeight?: string;
  className?: string;
  contentClassName?: string;
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  vehicles?: Vehicle[];
  venues?: Venue[];
  vendors?: Vendor[];
  tasks?: Task[];
  snippets?: EditorSnippetOption[];
  showFullToolbar?: boolean;
}

export const UniversalRichEditor: React.FC<UniversalRichEditorProps> = ({
  content,
  onChange,
  placeholder = '내용을 입력하세요... (/ 입력 시 블록·멘션)',
  emptyMessage = '작성된 상세 메모나 내용이 없습니다.',
  editable = true,
  minHeight = '320px',
  className = '',
  contentClassName = '',
  attendees = [],
  accommodations = [],
  vehicles = [],
  venues = [],
  vendors = [],
  tasks = [],
  snippets = [],
  showFullToolbar = true,
}) => {
  const { isSecurityMode, mask } = useSecurityCamouflage();
  const displayContent = !editable && isSecurityMode ? mask(content) : content;
  const editorRef = useRef<HTMLDivElement>(null);

  // Slash command / mention menu state
  const [isSlashOpen, setIsSlashOpen] = useState(false);
  const [slashPosition, setSlashPosition] = useState<{ top: number; left: number; isBelow?: boolean }>({
    top: 0,
    left: 0,
    isBelow: true,
  });
  const [slashCategory, setSlashCategory] = useState<MentionCategory>('all');
  const [slashSearchTerm, setSlashSearchTerm] = useState('');
  const [slashSelectedIndex, setSlashSelectedIndex] = useState(0);
  const [slashTriggerPos, setSlashTriggerPos] = useState<number | null>(null);

  // Toolbar popovers
  const [isTablePickerOpen, setIsTablePickerOpen] = useState(false);
  const [tableHover, setTableHover] = useState<{ rows: number; cols: number }>({ rows: 3, cols: 3 });
  const [tableWithHeader, setTableWithHeader] = useState(true);
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [isSnippetOpen, setIsSnippetOpen] = useState(false);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const checkSlashTrigger = useCallback(
    (ed: any) => {
      if (!editable) {
        setIsSlashOpen(false);
        return;
      }

      const { state, view } = ed;
      const { selection } = state;
      const { $from, empty } = selection;

      if (!empty) {
        setIsSlashOpen(false);
        return;
      }

      const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc');
      const lastSlashIdx = textBefore.lastIndexOf('/');

      if (lastSlashIdx !== -1) {
        const charBeforeSlash = lastSlashIdx > 0 ? textBefore[lastSlashIdx - 1] : ' ';
        if (charBeforeSlash === ' ' || charBeforeSlash === '\n' || lastSlashIdx === 0) {
          const query = textBefore.slice(lastSlashIdx + 1);
          if (!query.includes('\n') && query.length < 25) {
            const absoluteSlashPos = $from.start() + lastSlashIdx;
            setSlashTriggerPos(absoluteSlashPos);
            setSlashSearchTerm(query);
            setSlashSelectedIndex(0);

            try {
              const coords = view.coordsAtPos($from.pos);
              const editorContainer = editorRef.current;
              if (editorContainer) {
                const rect = editorContainer.getBoundingClientRect();
                const top = coords.bottom - rect.top + 6;
                const left = Math.max(8, Math.min(coords.left - rect.left, rect.width - 304));
                setSlashPosition({
                  top,
                  left,
                  isBelow: top < 350,
                });
                setIsSlashOpen(true);
                return;
              }
            } catch (err) {
              console.warn('Error calculating slash coordinates', err);
            }
          }
        }
      }

      setIsSlashOpen(false);
    },
    [editable]
  );

  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions: [
      StarterKit.configure({
        paragraph: false,
        heading: false,
        blockquote: false,
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            class: 'text-accent underline underline-offset-2 cursor-pointer',
            rel: 'noopener noreferrer nofollow',
          },
        },
        underline: {},
      }),
      RichParagraph,
      RichHeading.configure({ levels: [1, 2, 3] }),
      RichBlockquote,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      IndentExtension,
      Highlight.configure({ multicolor: false }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'vita-editor-table',
        },
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder: mask(placeholder),
        emptyEditorClass:
          'before:content-[attr(data-placeholder)] before:text-ink-muted dark:before:text-ink-muted before:opacity-70 before:float-left before:pointer-events-none before:h-0',
      }),
      Markdown.configure({
        html: true,
        transformPastedText: true,
        transformCopiedText: true,
      }),
    ],
    content: displayContent,
    editorProps: {
      attributes: {
        class: `focus:outline-hidden prose max-w-none text-ink text-[15px] leading-relaxed p-5 sm:p-6 min-h-full font-sans ${contentClassName}`,
      },
    },
    onUpdate: ({ editor: ed }) => {
      const markdown = (ed.storage as any).markdown?.getMarkdown?.() ?? ed.getText();
      onChangeRef.current?.(markdown);
      checkSlashTrigger(ed);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      checkSlashTrigger(ed);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const currentMarkdown = (editor.storage as any).markdown?.getMarkdown?.() ?? editor.getText();
    if (displayContent !== currentMarkdown) {
      editor.commands.setContent(displayContent || '', { emitUpdate: false });
    }
  }, [displayContent, editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(editable);
    }
  }, [editable, editor]);

  // Close popovers on outside click
  useEffect(() => {
    if (!isTablePickerOpen && !isLinkOpen && !isSnippetOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (editorRef.current && !editorRef.current.contains(e.target as Node)) {
        setIsTablePickerOpen(false);
        setIsLinkOpen(false);
        setIsSnippetOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isTablePickerOpen, isLinkOpen, isSnippetOpen]);

  const allMentionItems = useMemo<MentionItem[]>(() => {
    const list: MentionItem[] = [];

    attendees.forEach((att) => {
      list.push({
        id: `att-${att.id}`,
        category: 'attendee',
        title: att.name,
        subtitle: `${att.organization || ''} ${att.position || ''}`.trim(),
        badge: att.role,
        raw: att,
      });
    });

    accommodations.forEach((acc) => {
      list.push({
        id: `acc-${acc.id}`,
        category: 'accommodation',
        title: `${acc.name}${acc.roomNumber ? ` ${acc.roomNumber}` : ''}`,
        subtitle: `${acc.roomType} · ${acc.capacity}명`,
        badge: acc.status,
        raw: acc,
      });
    });

    vehicles.forEach((veh) => {
      list.push({
        id: `veh-${veh.id}`,
        category: 'vehicle',
        title: `${veh.name || veh.type}${veh.licensePlate ? ` (${veh.licensePlate})` : ''}`,
        subtitle: `${veh.capacity || 0}인승 · ${veh.driverName || '기사 미정'}`,
        badge: veh.status,
        raw: veh,
      });
    });

    venues.forEach((v) => {
      list.push({
        id: `ven-${v.id}`,
        category: 'venue',
        title: v.name,
        subtitle: `${v.facilityType || '시설'} · ${v.capacity || 0}명`,
        badge: v.status,
        raw: v,
      });
    });

    vendors.forEach((vd) => {
      list.push({
        id: `vnd-${vd.id}`,
        category: 'vendor',
        title: vd.name,
        subtitle: `${vd.category} · ${vd.contactPerson || '미정'}`,
        badge: vd.contractStatus,
        raw: vd,
      });
    });

    tasks.forEach((t) => {
      list.push({
        id: `tsk-${t.id}`,
        category: 'task',
        title: t.title,
        subtitle: `${t.assignee || '미정'} · ${t.dueDate || '기한 미정'}`,
        badge: t.status,
        raw: t,
      });
    });

    return list;
  }, [attendees, accommodations, vehicles, venues, vendors, tasks]);

  const filteredMentionItems = useMemo(() => {
    let items = allMentionItems;
    if (slashCategory !== 'all') {
      items = items.filter((item) => item.category === slashCategory);
    }
    if (slashSearchTerm.trim()) {
      const q = slashSearchTerm.toLowerCase().trim();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.badge && item.badge.toLowerCase().includes(q))
      );
    }
    return items.slice(0, 15);
  }, [allMentionItems, slashCategory, slashSearchTerm]);

  const handleSelectMentionItem = (item: MentionItem) => {
    if (!editor || slashTriggerPos === null) return;

    let insertionText = '';
    if (item.category === 'attendee') {
      const a = item.raw as Attendee;
      insertionText = `**${a.name}** (${a.organization || ''} ${a.position || ''}${
        a.phone ? ` / ${a.phone}` : ''
      })`;
    } else if (item.category === 'accommodation') {
      const acc = item.raw as Accommodation;
      insertionText = `**${acc.name} ${acc.roomNumber || ''}** (${acc.roomType}, 정원 ${
        acc.capacity
      }명${acc.address ? `, ${acc.address}` : ''})`;
    } else if (item.category === 'vehicle') {
      const veh = item.raw as Vehicle;
      insertionText = `**${veh.name || veh.type}** (${veh.licensePlate || ''}${
        veh.driverName ? `, 기사: ${veh.driverName}` : ''
      }${veh.driverContact ? ` / ${veh.driverContact}` : ''})`;
    } else if (item.category === 'venue') {
      const v = item.raw as Venue;
      insertionText = `**${v.name}** (${v.facilityType || '장소'}, 수용 ${v.capacity || 0}명${
        v.managerContact ? `, 담당: ${v.managerContact}` : ''
      })`;
    } else if (item.category === 'vendor') {
      const vd = item.raw as Vendor;
      insertionText = `**${vd.name}** (${vd.category}, 담당자: ${vd.contactPerson || '미정'}${
        vd.phone ? `, ${vd.phone}` : ''
      })`;
    } else if (item.category === 'task') {
      const t = item.raw as Task;
      insertionText = `- [ ] **${t.title}** (담당: ${t.assignee || '미정'}, 기한: ${
        t.dueDate || '미정'
      })`;
    }

    const currentCursor = editor.state.selection.$from.pos;
    editor
      .chain()
      .focus()
      .deleteRange({ from: slashTriggerPos, to: currentCursor })
      .insertContent(insertionText + ' ')
      .run();

    setIsSlashOpen(false);
    setSlashTriggerPos(null);
  };

  const handleSelectBlockAction = (action: SlashBlockAction) => {
    if (!editor || slashTriggerPos === null) return;
    const currentCursor = editor.state.selection.$from.pos;
    const chain = editor.chain().focus().deleteRange({ from: slashTriggerPos, to: currentCursor });

    if (action === 'table') {
      chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    } else if (action === 'taskList') {
      chain.toggleTaskList().run();
    } else if (action === 'blockquote') {
      chain.toggleBlockquote().run();
    } else if (action === 'hr') {
      chain.setHorizontalRule().run();
    }

    setIsSlashOpen(false);
    setSlashTriggerPos(null);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent) => {
    if (!isSlashOpen) return;

    const isRootMode = slashCategory === 'all' && !slashSearchTerm;
    const totalCount = isRootMode
      ? SLASH_BLOCK_ACTIONS.length + MENTION_CATEGORIES.length
      : filteredMentionItems.length;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (totalCount > 0) {
        setSlashSelectedIndex((prev) => (prev < totalCount - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (totalCount > 0) {
        setSlashSelectedIndex((prev) => (prev > 0 ? prev - 1 : totalCount - 1));
      }
    } else if (e.key === 'Enter') {
      if (isRootMode) {
        e.preventDefault();
        if (slashSelectedIndex < SLASH_BLOCK_ACTIONS.length) {
          handleSelectBlockAction(SLASH_BLOCK_ACTIONS[slashSelectedIndex].id);
        } else {
          const cat = MENTION_CATEGORIES[slashSelectedIndex - SLASH_BLOCK_ACTIONS.length];
          if (cat) {
            setSlashCategory(cat.id);
            setSlashSelectedIndex(0);
          }
        }
      } else if (filteredMentionItems.length > 0 && filteredMentionItems[slashSelectedIndex]) {
        e.preventDefault();
        handleSelectMentionItem(filteredMentionItems[slashSelectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsSlashOpen(false);
    }
  };

  const handleInsertTable = (rows: number, cols: number) => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: tableWithHeader }).run();
    setIsTablePickerOpen(false);
  };

  const handleApplyLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      const normalized = /^https?:\/\//i.test(trimmed) || trimmed.startsWith('mailto:')
        ? trimmed
        : `https://${trimmed}`;
      editor.chain().focus().extendMarkRange('link').setLink({ href: normalized }).run();
    }
    setIsLinkOpen(false);
    setLinkUrl('');
  };

  const handleOpenLinkPopover = () => {
    if (!editor) return;
    const existingHref = editor.getAttributes('link')?.href || '';
    setLinkUrl(existingHref);
    setIsTablePickerOpen(false);
    setIsSnippetOpen(false);
    setIsLinkOpen((prev) => !prev);
  };

  const handleInsertSnippet = (html: string) => {
    if (!editor) return;
    editor.chain().focus().insertContent(html).run();
    setIsSnippetOpen(false);
  };

  const isInTable = editor?.isActive('table') ?? false;
  const activeBlockAttrs =
    editor?.getAttributes('paragraph')?.indent ||
    editor?.getAttributes('heading')?.indent ||
    editor?.getAttributes('blockquote')?.indent ||
    0;
  const isFirstLineActive = Boolean(
    editor?.getAttributes('paragraph')?.firstLineIndent ||
      editor?.getAttributes('heading')?.firstLineIndent
  );
  const isHangingActive = Boolean(
    editor?.getAttributes('paragraph')?.hangingIndent ||
      editor?.getAttributes('heading')?.hangingIndent
  );

  const stats = useMemo(() => {
    if (!editor) return { characters: 0, words: 0 };
    const text = editor.getText();
    const characters = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { characters, words };
  }, [editor?.getText()]);

  if (!editor) {
    return <div className="w-full h-48 bg-white dark:bg-sub border border-line rounded-[4px]" />;
  }

  const toolBtn = (active = false) =>
    `w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center border ${
      active
        ? 'bg-accent text-accent-ink border-accent'
        : 'text-ink-secondary border-transparent hover:text-ink hover:bg-[#E2E8F0]/70 dark:text-ink-secondary dark:hover:text-ink dark:hover:bg-surface-hover-strong'
    }`;

  return (
    <div
      ref={editorRef}
      onKeyDown={handleEditorKeyDown}
      className={`relative w-full border border-line-strong bg-white dark:bg-sub text-ink overflow-visible focus-within:border-accent transition flex flex-col ${className}`}
    >
      {/* 1. UNIFIED FIXED TOP MAIN TOOLBAR (ICON-ONLY BUTTONS) */}
      {editable && (
        <div
          id="universal-rich-editor-toolbar"
          className="px-2 py-1.5 bg-elevated border-b border-line flex flex-wrap items-center justify-between gap-1 select-none shrink-0 rounded-t-[5px]"
        >
          <div className="flex flex-wrap items-center gap-0.5">
            {/* History */}
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className={`${toolBtn()} disabled:opacity-30 disabled:pointer-events-none`}
              title="실행 취소 (Ctrl+Z)"
              aria-label="실행 취소"
            >
              <Undo className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className={`${toolBtn()} disabled:opacity-30 disabled:pointer-events-none`}
              title="다시 실행 (Ctrl+Y)"
              aria-label="다시 실행"
            >
              <Redo className="w-3.5 h-3.5" />
            </button>

            <span className="w-px h-4 bg-line-strong mx-1" />

            {/* Headings */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              className={toolBtn(editor.isActive('heading', { level: 1 }))}
              title="대제목 (H1)"
              aria-label="대제목"
            >
              <Heading1 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={toolBtn(editor.isActive('heading', { level: 2 }))}
              title="중제목 (H2)"
              aria-label="중제목"
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              className={toolBtn(editor.isActive('heading', { level: 3 }))}
              title="소제목 (H3)"
              aria-label="소제목"
            >
              <Heading3 className="w-3.5 h-3.5" />
            </button>

            <span className="w-px h-4 bg-line-strong mx-1" />

            {/* Inline Formatting */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={toolBtn(editor.isActive('bold'))}
              title="굵게 (Ctrl+B)"
              aria-label="굵게"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={toolBtn(editor.isActive('italic'))}
              title="기울임 (Ctrl+I)"
              aria-label="기울임"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className={toolBtn(editor.isActive('underline'))}
              title="밑줄 (Ctrl+U)"
              aria-label="밑줄"
            >
              <UnderlineIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={toolBtn(editor.isActive('strike'))}
              title="취소선"
              aria-label="취소선"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
            {showFullToolbar && (
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleHighlight().run()}
                className={toolBtn(editor.isActive('highlight'))}
                title="형광펜 강조"
                aria-label="형광펜 강조"
              >
                <Highlighter className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={toolBtn(editor.isActive('code'))}
              title="인라인 코드"
              aria-label="인라인 코드"
            >
              <Code className="w-3.5 h-3.5" />
            </button>

            {/* Link Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={handleOpenLinkPopover}
                className={toolBtn(editor.isActive('link') || isLinkOpen)}
                title="링크 삽입/편집"
                aria-label="링크 삽입/편집"
              >
                <Link2 className="w-3.5 h-3.5" />
              </button>
              {isLinkOpen && (
                <div className="absolute left-0 top-9 z-40 w-64 p-2 bg-surface border border-line-strong rounded-[6px] shadow-xl flex items-center gap-1.5">
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 min-w-0 px-2 py-1 text-[12px] rounded-[4px] border border-line-strong bg-elevated text-ink"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyLink();
                      } else if (e.key === 'Escape') {
                        setIsLinkOpen(false);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleApplyLink}
                    className="w-7 h-7 bg-accent text-accent-ink rounded-[4px] flex items-center justify-center shrink-0 cursor-pointer"
                    title="적용"
                    aria-label="링크 적용"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  {editor.isActive('link') && (
                    <button
                      type="button"
                      onClick={() => {
                        editor.chain().focus().unsetLink().run();
                        setIsLinkOpen(false);
                      }}
                      className="w-7 h-7 text-status-coral hover:bg-status-coral-soft rounded-[4px] flex items-center justify-center shrink-0 cursor-pointer"
                      title="링크 해제"
                      aria-label="링크 해제"
                    >
                      <Unlink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {showFullToolbar && (
              <>
                <span className="w-px h-4 bg-line-strong mx-1" />

                {/* Text Alignment */}
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setTextAlign('left').run()}
                  className={toolBtn(editor.isActive({ textAlign: 'left' }))}
                  title="왼쪽 정렬"
                  aria-label="왼쪽 정렬"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setTextAlign('center').run()}
                  className={toolBtn(editor.isActive({ textAlign: 'center' }))}
                  title="가운데 정렬"
                  aria-label="가운데 정렬"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setTextAlign('right').run()}
                  className={toolBtn(editor.isActive({ textAlign: 'right' }))}
                  title="오른쪽 정렬"
                  aria-label="오른쪽 정렬"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                  className={toolBtn(editor.isActive({ textAlign: 'justify' }))}
                  title="양쪽 정렬"
                  aria-label="양쪽 정렬"
                >
                  <AlignJustify className="w-3.5 h-3.5" />
                </button>

                <span className="w-px h-4 bg-line-strong mx-1" />

                {/* International Standard Indentation Controls */}
                <button
                  type="button"
                  onClick={() => {
                    if (editor.isActive('taskItem')) {
                      editor.chain().focus().liftListItem('taskItem').run();
                    } else if (editor.isActive('listItem')) {
                      editor.chain().focus().liftListItem('listItem').run();
                    } else {
                      editor.chain().focus().outdent().run();
                    }
                  }}
                  className={toolBtn(false)}
                  title="내어쓰기 (Shift+Tab / Ctrl+[)"
                  aria-label="내어쓰기"
                >
                  <IndentDecrease className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (editor.isActive('taskItem')) {
                      editor.chain().focus().sinkListItem('taskItem').run();
                    } else if (editor.isActive('listItem')) {
                      editor.chain().focus().sinkListItem('listItem').run();
                    } else {
                      editor.chain().focus().indent().run();
                    }
                  }}
                  className={toolBtn(activeBlockAttrs > 0)}
                  title="들여쓰기 (Tab / Ctrl+] · 단계당 10mm)"
                  aria-label="들여쓰기"
                >
                  <IndentIncrease className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleFirstLineIndent().run()}
                  className={toolBtn(isFirstLineActive)}
                  title="첫 줄 들여쓰기 (10mm)"
                  aria-label="첫 줄 들여쓰기"
                >
                  <CornerDownRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHangingIndent().run()}
                  className={toolBtn(isHangingActive)}
                  title="문단 내어쓰기 (번호·항목 정렬용)"
                  aria-label="문단 내어쓰기"
                >
                  <WrapText className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <span className="w-px h-4 bg-line-strong mx-1" />

            {/* Lists & Blocks */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={toolBtn(editor.isActive('bulletList'))}
              title="글머리 기호 목록"
              aria-label="글머리 기호 목록"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={toolBtn(editor.isActive('orderedList'))}
              title="번호 매기기 목록"
              aria-label="번호 매기기 목록"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleTaskList().run()}
              className={toolBtn(editor.isActive('taskList'))}
              title="체크리스트"
              aria-label="체크리스트"
            >
              <ListChecks className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={toolBtn(editor.isActive('blockquote'))}
              title="인용구 블록"
              aria-label="인용구 블록"
            >
              <Quote className="w-3.5 h-3.5" />
            </button>

            <span className="w-px h-4 bg-line-strong mx-1" />

            {/* Table Grid Picker */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsLinkOpen(false);
                  setIsSnippetOpen(false);
                  setIsTablePickerOpen((prev) => !prev);
                }}
                className={toolBtn(isInTable || isTablePickerOpen)}
                title="표 삽입"
                aria-label="표 삽입"
              >
                <Table2 className="w-3.5 h-3.5" />
              </button>
              {isTablePickerOpen && (
                <div className="absolute left-0 top-9 z-40 p-2.5 bg-surface border border-line-strong rounded-[6px] shadow-xl w-44">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold font-mono text-ink tabular-nums">
                      {tableHover.rows} × {tableHover.cols}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsTablePickerOpen(false)}
                      className="text-ink-muted hover:text-ink cursor-pointer"
                      aria-label="닫기"
                      title="닫기"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div
                    className="grid grid-cols-6 gap-1 mb-2"
                    onMouseLeave={() => setTableHover({ rows: 3, cols: 3 })}
                  >
                    {Array.from({ length: 6 }).map((_, r) =>
                      Array.from({ length: 6 }).map((__, c) => {
                        const active = r < tableHover.rows && c < tableHover.cols;
                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            onMouseEnter={() => setTableHover({ rows: r + 1, cols: c + 1 })}
                            onClick={() => handleInsertTable(r + 1, c + 1)}
                            aria-label={`${r + 1}행 ${c + 1}열 표 삽입`}
                            title={`${r + 1}행 ${c + 1}열`}
                            className={`w-5 h-5 rounded-[2px] border transition cursor-pointer ${
                              active
                                ? 'bg-accent border-accent'
                                : 'bg-elevated border-line-strong hover:border-accent'
                            }`}
                          />
                        );
                      })
                    )}
                  </div>
                  <label className="flex items-center gap-1.5 text-[11px] text-ink-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tableWithHeader}
                      onChange={(e) => setTableWithHeader(e.target.checked)}
                      className="w-3.5 h-3.5 accent-[var(--accent-primary)]"
                    />
                    <span>머리글 행 포함</span>
                  </label>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              className={toolBtn()}
              title="가로 구분선 삽입"
              aria-label="가로 구분선"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            {/* Official Document Snippets Popover */}
            {snippets.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsTablePickerOpen(false);
                    setIsLinkOpen(false);
                    setIsSnippetOpen((prev) => !prev);
                  }}
                  className={toolBtn(isSnippetOpen)}
                  title="문서 양식 블록 삽입 (명단표·결재란·일정표 등)"
                  aria-label="문서 양식 블록 삽입"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                </button>
                {isSnippetOpen && (
                  <div className="absolute left-0 top-9 z-40 w-48 py-1 bg-surface border border-line-strong rounded-[6px] shadow-xl">
                    {snippets.map((snip) => (
                      <button
                        key={snip.id}
                        type="button"
                        onClick={() => handleInsertSnippet(snip.html)}
                        className="w-full text-left px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-accent-soft hover:text-accent transition cursor-pointer"
                      >
                        {snip.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                editor.chain().focus().unsetAllMarks().clearNodes().setIndent(0).run()
              }
              className={toolBtn()}
              title="서식 지우기"
              aria-label="서식 지우기"
            >
              <RemoveFormatting className="w-3.5 h-3.5" />
            </button>

            <span className="w-px h-4 bg-line-strong mx-1" />

            {/* Slash Trigger */}
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().insertContent('/').run();
              }}
              className="w-7 h-7 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
              title="블록·멘션 메뉴 ('/')"
              aria-label="블록·멘션 메뉴"
            >
              <AtSign className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted font-mono px-1 tabular-nums">
            {activeBlockAttrs > 0 && (
              <span className="px-1.5 py-0.5 rounded-[3px] bg-accent-soft text-accent font-bold">
                {activeBlockAttrs * 10}mm
              </span>
            )}
            <span>{stats.characters}자</span>
            <span>·</span>
            <span>{stats.words}단어</span>
          </div>
        </div>
      )}

      {/* 1-B. CONTEXTUAL TABLE EDITING BAR (appears when cursor is inside a table) */}
      {editable && isInTable && (
        <div
          id="universal-rich-editor-table-bar"
          className="px-2 py-1 bg-accent-soft/70 border-b border-accent-soft-border flex flex-wrap items-center gap-0.5 select-none shrink-0"
        >
          <span className="inline-flex items-center gap-1 px-1.5 text-[11px] font-bold text-accent mr-1">
            <Table2 className="w-3 h-3" />
          </span>

          <button
            type="button"
            onClick={() => editor.chain().focus().addColumnBefore().run()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-accent hover:bg-surface border border-transparent hover:border-accent-soft-border transition cursor-pointer flex items-center justify-center"
            title="왼쪽에 열 추가"
            aria-label="왼쪽에 열 추가"
          >
            <BetweenVerticalStart className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().addColumnAfter().run()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-accent hover:bg-surface border border-transparent hover:border-accent-soft-border transition cursor-pointer flex items-center justify-center"
            title="오른쪽에 열 추가"
            aria-label="오른쪽에 열 추가"
          >
            <BetweenVerticalEnd className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteColumn().run()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-status-coral hover:bg-surface border border-transparent transition cursor-pointer flex items-center justify-center"
            title="현재 열 삭제"
            aria-label="현재 열 삭제"
          >
            <Columns2 className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-3.5 bg-accent-soft-border mx-1" />

          <button
            type="button"
            onClick={() => editor.chain().focus().addRowBefore().run()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-accent hover:bg-surface border border-transparent hover:border-accent-soft-border transition cursor-pointer flex items-center justify-center"
            title="위에 행 추가"
            aria-label="위에 행 추가"
          >
            <BetweenHorizontalStart className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().addRowAfter().run()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-accent hover:bg-surface border border-transparent hover:border-accent-soft-border transition cursor-pointer flex items-center justify-center"
            title="아래에 행 추가"
            aria-label="아래에 행 추가"
          >
            <BetweenHorizontalEnd className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteRow().run()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-status-coral hover:bg-surface border border-transparent transition cursor-pointer flex items-center justify-center"
            title="현재 행 삭제"
            aria-label="현재 행 삭제"
          >
            <Rows2 className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-3.5 bg-accent-soft-border mx-1" />

          <button
            type="button"
            onClick={() => editor.chain().focus().mergeCells().run()}
            disabled={!editor.can().mergeCells()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-accent hover:bg-surface disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer flex items-center justify-center"
            title="선택 셀 병합"
            aria-label="선택 셀 병합"
          >
            <Merge className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().splitCell().run()}
            disabled={!editor.can().splitCell()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-accent hover:bg-surface disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer flex items-center justify-center"
            title="셀 분할"
            aria-label="셀 분할"
          >
            <Split className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeaderRow().run()}
            className="w-7 h-6 rounded-[4px] text-ink-secondary hover:text-accent hover:bg-surface transition cursor-pointer flex items-center justify-center"
            title="머리글 행 전환"
            aria-label="머리글 행 전환"
          >
            <PanelTop className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-3.5 bg-accent-soft-border mx-1" />

          <button
            type="button"
            onClick={() => editor.chain().focus().deleteTable().run()}
            className="w-7 h-6 rounded-[4px] text-status-coral hover:bg-status-coral-soft transition cursor-pointer flex items-center justify-center"
            title="표 삭제"
            aria-label="표 삭제"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. UNIFIED INLINE BUBBLE MENU */}
      {editable && (
        <BubbleMenu
          editor={editor}
          className="flex items-center gap-0.5 p-1 bg-white text-ink border-line-strong dark:bg-surface dark:text-ink border dark:border-accent rounded-[6px] shadow-xl select-none"
        >
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={toolBtn(editor.isActive('bold'))}
            title="굵게 (Ctrl+B)"
            aria-label="굵게"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={toolBtn(editor.isActive('italic'))}
            title="기울임 (Ctrl+I)"
            aria-label="기울임"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={toolBtn(editor.isActive('underline'))}
            title="밑줄 (Ctrl+U)"
            aria-label="밑줄"
          >
            <UnderlineIcon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={toolBtn(editor.isActive('strike'))}
            title="취소선"
            aria-label="취소선"
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            className={toolBtn(editor.isActive('highlight'))}
            title="형광펜"
            aria-label="형광펜"
          >
            <Highlighter className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-line-strong mx-0.5" />

          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            className={toolBtn(editor.isActive({ textAlign: 'center' }))}
            title="가운데 정렬"
            aria-label="가운데 정렬"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={toolBtn(editor.isActive('blockquote'))}
            title="인용구"
            aria-label="인용구"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleOpenLinkPopover}
            className={toolBtn(editor.isActive('link'))}
            title="링크"
            aria-label="링크"
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>
        </BubbleMenu>
      )}

      {/* 3. TIPTAP EDITOR CONTENT CANVAS */}
      <div
        className={`flex-1 overflow-y-auto custom-scrollbar rounded-b-[5px] ${
          editable ? 'bg-white dark:bg-sub' : 'bg-transparent'
        } text-ink transition-all duration-200 ease-out`}
        style={{ minHeight: isSlashOpen ? '360px' : minHeight }}
      >
        {!editable && (!content || content.trim() === '') ? (
          <div className="py-12 px-6 text-center text-ink-muted text-[15px] leading-relaxed">
            {emptyMessage}
          </div>
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>

      {/* 4. SIMPLIFIED SLASH MENTION & BLOCK DROPDOWN */}
      {isSlashOpen && editable && (
        <SlashMentionDropdown
          position={slashPosition}
          currentCategory={slashCategory}
          searchTerm={slashSearchTerm}
          items={filteredMentionItems}
          selectedIndex={slashSelectedIndex}
          onSelectCategory={(cat) => {
            setSlashCategory(cat);
            setSlashSelectedIndex(0);
          }}
          onSelectItem={handleSelectMentionItem}
          onSelectBlockAction={handleSelectBlockAction}
          onClose={() => setIsSlashOpen(false)}
        />
      )}
    </div>
  );
};
