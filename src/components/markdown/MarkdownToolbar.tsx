import React, { useCallback } from 'react';
import {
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

export const MARKDOWN_TOOLS = [
  { type: 'h3', label: '소제목 (###)', icon: Heading },
  { type: 'bold', label: '굵게 (**text**)', icon: Bold },
  { type: 'italic', label: '기울임 (*text*)', icon: Italic },
  { type: 'strike', label: '취소선 (~~text~~)', icon: Strikethrough },
  { type: 'check', label: '할 일 체크박스 (- [ ])', icon: CheckSquare },
  { type: 'bullet', label: '글머리 기호 (- )', icon: List },
  { type: 'number', label: '번호 매기기 (1. )', icon: ListOrdered },
  { type: 'quote', label: '인용구 (> )', icon: Quote },
  { type: 'code', label: '인라인 코드 (`code`)', icon: Code },
  { type: 'link', label: '하이퍼링크 ([text](url))', icon: Link2 },
] as const;

export type MarkdownToolType = typeof MARKDOWN_TOOLS[number]['type'];

interface MarkdownToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  content: string;
  setContent: (val: string) => void;
  onSlashTrigger?: () => void;
  onOpenSlashMention?: () => void;
  idPrefix?: string;
  className?: string;
}

export function applyMarkdownFormat(
  type: MarkdownToolType,
  content: string,
  setContent: (val: string) => void,
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
): void {
  const textarea = textareaRef.current;
  if (!textarea) return;

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = content.substring(start, end);
  let replacement = '';
  let selectStart = start;
  let selectEnd = start;

  const isLineLevel = ['h3', 'check', 'bullet', 'number', 'quote'].includes(type);

  if (isLineLevel) {
    const lineStart = content.lastIndexOf('\n', start - 1) + 1;
    const nextNewline = content.indexOf('\n', end);
    const lineEnd = nextNewline === -1 ? content.length : nextNewline;
    const targetLinesStr = content.substring(lineStart, lineEnd);
    const targetLines = targetLinesStr.split('\n');

    const formattedLines = targetLines.map((line) => {
      const clean = line.replace(/^(###\s+|-\s*\[[ x]\]\s+|-\s+|\d+\.\s+|>\s+)/, '');
      switch (type) {
        case 'h3':
          return line.startsWith('### ') ? clean : `### ${clean || '소제목'}`;
        case 'check':
          return line.startsWith('- [ ] ') || line.startsWith('- [x] ')
            ? clean
            : `- [ ] ${clean || '새 할 일'}`;
        case 'bullet':
          return line.startsWith('- ') && !line.startsWith('- [')
            ? clean
            : `- ${clean || '목록 항목'}`;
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
        if (
          selected.startsWith('*') &&
          selected.endsWith('*') &&
          selected.length >= 2 &&
          !selected.startsWith('**')
        ) {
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
}

export const MarkdownToolbar: React.FC<MarkdownToolbarProps> = ({
  textareaRef,
  content,
  setContent,
  onSlashTrigger,
  onOpenSlashMention,
  idPrefix = 'md',
  className = '',
}) => {
  const applyFormat = useCallback(
    (type: MarkdownToolType) => {
      applyMarkdownFormat(type, content, setContent, textareaRef);
    },
    [content, setContent, textareaRef]
  );

  return (
    <div
      className={`shrink-0 flex items-center justify-between gap-1 py-1.5 px-2 bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-t-[6px] text-[#0F172A] dark:text-[#F7F4ED] ${className}`}
    >
      <div className="flex items-center gap-0.5 flex-wrap">
        {MARKDOWN_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.type}
              type="button"
              id={`${idPrefix}-btn-${tool.type}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyFormat(tool.type)}
              title={tool.label}
              aria-label={tool.label}
              className="w-7 h-7 rounded-[4px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 hover:border-[#CBD5E1] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] border border-transparent dark:hover:border-[#F7F4ED]/20 transition cursor-pointer"
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}

        {(onSlashTrigger || onOpenSlashMention) && (
          <>
            <div className="w-px h-4 bg-[#CBD5E1] dark:bg-[#F7F4ED]/16 mx-1" />
            <button
              type="button"
              id={`${idPrefix}-btn-slash-mention`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={onSlashTrigger || onOpenSlashMention}
              title="슬래시(/) 멘션 입력 (참가자, 숙소, 장소, 거래처, 할 일)"
              aria-label="슬래시(/) 멘션 입력"
              className="w-7 h-7 rounded-[4px] flex items-center justify-center text-white bg-[#1B4332] hover:bg-[#143326] dark:text-[#1A1110] dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
