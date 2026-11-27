import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Markdown } from 'tiptap-markdown';
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Undo,
  Redo,
  RemoveFormatting,
  Code2,
  AtSign,
} from 'lucide-react';
import {
  SlashMentionDropdown,
  MentionCategory,
  MentionItem,
} from './SlashMentionDropdown';
import { Attendee, Accommodation, Venue, Vendor, Task } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

export interface UniversalRichEditorProps {
  content: string;
  onChange?: (markdown: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  editable?: boolean;
  minHeight?: string;
  className?: string;
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  venues?: Venue[];
  vendors?: Vendor[];
  tasks?: Task[];
}

export const UniversalRichEditor: React.FC<UniversalRichEditorProps> = ({
  content,
  onChange,
  placeholder = '내용을 입력하세요... (/ 입력 시 참가자, 숙소, 장소, 거래처, 할 일 멘션 가능)',
  emptyMessage = '작성된 상세 메모나 내용이 없습니다.',
  editable = true,
  minHeight = '320px',
  className = '',
  attendees = [],
  accommodations = [],
  venues = [],
  vendors = [],
  tasks = [],
}) => {
  const { isSecurityMode, mask } = useSecurityCamouflage();
  const displayContent = !editable && isSecurityMode ? mask(content) : content;
  const editorRef = useRef<HTMLDivElement>(null);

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

            try {
              const coords = view.coordsAtPos($from.pos);
              const editorContainer = editorRef.current;
              if (editorContainer) {
                const rect = editorContainer.getBoundingClientRect();
                const top = coords.bottom - rect.top + 6;
                const left = Math.max(10, Math.min(coords.left - rect.left, rect.width - 320));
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
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: mask(placeholder),
        emptyEditorClass:
          'before:content-[attr(data-placeholder)] before:text-[#64748B] dark:before:text-[#948E82] before:opacity-70 before:float-left before:pointer-events-none before:h-0',
      }),
      Markdown.configure({
        html: false,
        transformPastedText: true,
        transformCopiedText: true,
      }),
    ],
    content: displayContent,
    editorProps: {
      attributes: {
        class:
          'focus:outline-hidden prose max-w-none text-[#0F172A] dark:text-[#F7F4ED] text-[15px] sm:text-[16px] leading-relaxed p-6 min-h-full font-sans',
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

  const allMentionItems = useMemo<MentionItem[]>(() => {
    const list: MentionItem[] = [];

    attendees.forEach((att) => {
      list.push({
        id: `att-${att.id}`,
        category: 'attendee',
        title: att.name,
        subtitle: `${att.organization || '소속 미지정'} · ${att.position || '직책 미지정'}`,
        badge: att.role,
        extra: att.phone ? `연락처: ${att.phone}` : undefined,
        raw: att,
      });
    });

    accommodations.forEach((acc) => {
      list.push({
        id: `acc-${acc.id}`,
        category: 'accommodation',
        title: `${acc.name} (${acc.roomNumber || '호수 미정'})`,
        subtitle: `${acc.roomType} · 정원 ${acc.capacity}명`,
        badge: acc.status,
        extra: acc.address ? `주소: ${acc.address}` : undefined,
        raw: acc,
      });
    });

    venues.forEach((v) => {
      list.push({
        id: `ven-${v.id}`,
        category: 'venue',
        title: v.name,
        subtitle: `${v.facilityType || '시설'} · 수용 ${v.capacity || 0}명`,
        badge: v.status,
        extra: v.address ? `위치: ${v.address}` : undefined,
        raw: v,
      });
    });

    vendors.forEach((vd) => {
      list.push({
        id: `vnd-${vd.id}`,
        category: 'vendor',
        title: vd.name,
        subtitle: `${vd.category} · 담당: ${vd.contactPerson || '미지정'}`,
        badge: vd.contractStatus,
        extra: vd.phone ? `전화: ${vd.phone}` : undefined,
        raw: vd,
      });
    });

    tasks.forEach((t) => {
      list.push({
        id: `tsk-${t.id}`,
        category: 'task',
        title: t.title,
        subtitle: `담당: ${t.assignee || '미정'} · 기한: ${t.dueDate || '미정'}`,
        badge: t.status,
        raw: t,
      });
    });

    return list;
  }, [attendees, accommodations, venues, vendors, tasks]);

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
          (item.extra && item.extra.toLowerCase().includes(q))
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

    const { state } = editor;
    const currentCursor = state.selection.$from.pos;

    editor
      .chain()
      .focus()
      .deleteRange({ from: slashTriggerPos, to: currentCursor })
      .insertContent(insertionText + ' ')
      .run();

    setIsSlashOpen(false);
    setSlashTriggerPos(null);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent) => {
    if (!isSlashOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSlashSelectedIndex((prev) =>
        prev < filteredMentionItems.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSlashSelectedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredMentionItems.length - 1
      );
    } else if (e.key === 'Enter') {
      if (filteredMentionItems.length > 0 && filteredMentionItems[slashSelectedIndex]) {
        e.preventDefault();
        handleSelectMentionItem(filteredMentionItems[slashSelectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsSlashOpen(false);
    }
  };

  const stats = useMemo(() => {
    if (!editor) return { characters: 0, words: 0 };
    const text = editor.getText();
    const characters = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { characters, words };
  }, [editor?.getText()]);

  if (!editor) {
    return (
      <div className="w-full h-48 bg-white dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[4px]" />
    );
  }

  return (
    <div
      ref={editorRef}
      onKeyDown={handleEditorKeyDown}
      className={`relative w-full border border-[#CBD5E1] dark:border-[#F7F4ED]/16 bg-white dark:bg-[#211715] text-[#0F172A] dark:text-[#F7F4ED] overflow-hidden focus-within:border-[#1B4332] dark:focus-within:border-[#E2C38B] transition flex flex-col ${className}`}
    >
      {/* 1. UNIFIED FIXED TOP MAIN TOOLBAR (ICON-ONLY BUTTONS) */}
      {editable && (
        <div
          id="universal-rich-editor-toolbar"
          className="px-2.5 py-2 bg-[#F8FAFC] dark:bg-[#302422] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex flex-wrap items-center justify-between gap-1.5 select-none shrink-0"
        >
          <div className="flex flex-wrap items-center gap-0.5">
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className="p-1.5 rounded-[4px] text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 hover:border-[#CBD5E1] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] border border-transparent dark:hover:border-[#F7F4ED]/20 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
              title="실행 취소 (Ctrl+Z)"
              aria-label="실행 취소"
            >
              <Undo className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className="p-1.5 rounded-[4px] text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 hover:border-[#CBD5E1] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] border border-transparent dark:hover:border-[#F7F4ED]/20 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
              title="다시 실행 (Ctrl+Y)"
              aria-label="다시 실행"
            >
              <Redo className="w-4 h-4" />
            </button>

            <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#F7F4ED]/16 mx-1" />

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('heading', { level: 1 })
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="대제목 (H1)"
              aria-label="대제목"
            >
              <Heading1 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('heading', { level: 2 })
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="중제목 (H2)"
              aria-label="중제목"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('heading', { level: 3 })
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="소제목 (H3)"
              aria-label="소제목"
            >
              <Heading3 className="w-4 h-4" />
            </button>

            <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#F7F4ED]/16 mx-1" />

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('bold')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="굵게 (Ctrl+B)"
              aria-label="굵게"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('italic')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="기울임 (Ctrl+I)"
              aria-label="기울임"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('strike')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="취소선"
              aria-label="취소선"
            >
              <Strikethrough className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('code')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="인라인 코드"
              aria-label="인라인 코드"
            >
              <Code className="w-4 h-4" />
            </button>

            <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#F7F4ED]/16 mx-1" />

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('bulletList')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="글머리 기호 목록"
              aria-label="글머리 기호 목록"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('orderedList')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="번호 매기기 목록"
              aria-label="번호 매기기 목록"
            >
              <ListOrdered className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('blockquote')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="인용구 블록"
              aria-label="인용구 블록"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              className={`p-1.5 rounded-[4px] transition cursor-pointer border ${
                editor.isActive('codeBlock')
                  ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                  : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
              }`}
              title="코드 블록"
              aria-label="코드 블록"
            >
              <Code2 className="w-4 h-4" />
            </button>

            <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#F7F4ED]/16 mx-1" />

            <button
              type="button"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              className="p-1.5 rounded-[4px] text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] transition cursor-pointer"
              title="가로 구분선 삽입"
              aria-label="가로 구분선"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
              className="p-1.5 rounded-[4px] text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] transition cursor-pointer"
              title="서식 지우기"
              aria-label="서식 지우기"
            >
              <RemoveFormatting className="w-4 h-4" />
            </button>

            <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#F7F4ED]/16 mx-1" />

            <button
              type="button"
              onClick={() => {
                editor.chain().focus().insertContent('/').run();
              }}
              className="p-1.5 rounded-[4px] text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer flex items-center justify-center"
              title="데이터 멘션 삽입 ('/' 단축키: 참가자, 숙소, 장소, 거래처, 할 일)"
              aria-label="데이터 멘션 삽입"
            >
              <AtSign className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[13px] text-[#64748B] dark:text-[#948E82] font-mono px-1.5 tabular-nums">
            <span>{stats.characters}자</span>
            <span>·</span>
            <span>{stats.words}단어</span>
          </div>
        </div>
      )}

      {/* 2. UNIFIED INLINE BUBBLE MENU */}
      {editable && (
        <BubbleMenu
          editor={editor}
          className="flex items-center gap-0.5 p-1 bg-white text-[#0F172A] border-[#CBD5E1] dark:bg-[#261C1A] dark:text-[#F7F4ED] border dark:border-[#E2C38B]/40 rounded-[6px] shadow-xl select-none"
        >
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded-[4px] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] transition cursor-pointer ${
              editor.isActive('bold') ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
            }`}
            title="굵게 (Ctrl+B)"
            aria-label="굵게"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded-[4px] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] transition cursor-pointer ${
              editor.isActive('italic') ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
            }`}
            title="기울임 (Ctrl+I)"
            aria-label="기울임"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={`p-1.5 rounded-[4px] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] transition cursor-pointer ${
              editor.isActive('strike') ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
            }`}
            title="취소선"
            aria-label="취소선"
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={`p-1.5 rounded-[4px] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] transition cursor-pointer ${
              editor.isActive('code') ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
            }`}
            title="인라인 코드"
            aria-label="인라인 코드"
          >
            <Code className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-[#CBD5E1] dark:bg-[#F7F4ED]/16 mx-0.5" />

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`p-1.5 rounded-[4px] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] transition cursor-pointer ${
              editor.isActive('heading', { level: 2 }) ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
            }`}
            title="소제목 (H2)"
            aria-label="소제목"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-1.5 rounded-[4px] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] transition cursor-pointer ${
              editor.isActive('bulletList') ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
            }`}
            title="글머리 기호 목록"
            aria-label="글머리 기호 목록"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`p-1.5 rounded-[4px] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] transition cursor-pointer ${
              editor.isActive('blockquote') ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
            }`}
            title="인용구"
            aria-label="인용구"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
        </BubbleMenu>
      )}

      {/* 3. TIPTAP EDITOR CONTENT CANVAS */}
      <div
        className={`flex-1 overflow-y-auto custom-scrollbar ${editable ? 'bg-white dark:bg-[#211715]' : 'bg-transparent'} text-[#0F172A] dark:text-[#F7F4ED] transition-all duration-300 ease-out`}
        style={{ minHeight: isSlashOpen ? '480px' : minHeight }}
      >
        {!editable && (!content || content.trim() === '') ? (
          <div className="py-12 px-6 text-center text-[#64748B] dark:text-[#948E82] text-[15px] leading-relaxed">
            {emptyMessage}
          </div>
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>

      {/* 4. SLASH MENTION DROPDOWN OVERLAY */}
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
          onClose={() => setIsSlashOpen(false)}
        />
      )}
    </div>
  );
};
