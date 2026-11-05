import React, { ReactNode } from 'react';
import { Check, Pencil } from 'lucide-react';

/**
 * Sanitizes external and internal URLs to strictly prevent javascript:, data:, and XSS injections
 */
export function sanitizeUrl(rawUrl: string): string {
  if (!rawUrl) return '#';
  const trimmed = rawUrl.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return '#';
}

/**
 * Parses inline markdown tokens: bold (**text**), italic (*text*), strike (~~text~~),
 * inline code (`code`), and markdown links ([text](url)).
 */
export function renderInlineMarkdown(text: string): ReactNode {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    // Inline code `...`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[#18181D] text-[#F5F3ED] font-mono text-xs border border-[#26262C] mx-0.5"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Bold **...**
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={i} className="font-bold text-[#F5F3ED]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Strike ~~...~~
    if (part.startsWith('~~') && part.endsWith('~~') && part.length >= 4) {
      return (
        <span key={i} className="line-through text-[#6E6A62]">
          {part.slice(2, -2)}
        </span>
      );
    }

    // Italic *...*
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={i} className="italic text-[#A29E94]">
          {part.slice(1, -1)}
        </em>
      );
    }

    // Link [text](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, linkText, linkUrl] = linkMatch;
      const safeHref = sanitizeUrl(linkUrl);
      return (
        <a
          key={i}
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#F5F3ED] hover:text-white underline underline-offset-2 font-medium transition inline-flex items-center gap-0.5"
        >
          {linkText}
        </a>
      );
    }

    return part;
  });
}

interface MarkdownContentRendererProps {
  content?: string;
  onToggleCheckItem?: (lineIndex: number) => void;
  emptyMessage?: string;
  showEditHint?: boolean;
  className?: string;
}

export const MarkdownContentRenderer: React.FC<MarkdownContentRendererProps> = ({
  content,
  onToggleCheckItem,
  emptyMessage = '작성된 상세 메모나 진행 내용이 없습니다.',
  showEditHint = true,
  className = '',
}) => {
  if (!content || content.trim() === '') {
    return (
      <div className={`py-12 text-center text-[#6E6A62] text-xs sm:text-sm ${className}`}>
        <p>{emptyMessage}</p>
        {showEditHint && (
          <p className="mt-1.5 text-[11px] text-[#6E6A62]">
            상단의 <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#18181D] border border-[#26262C] rounded text-[#F5F3ED] font-medium"><Pencil className="w-3 h-3 text-[#A29E94]" /> 수정</span> 버튼을 눌러 마크다운 형식으로 작성해 보세요.
          </p>
        )}
      </div>
    );
  }

  const lines = content.split('\n');

  return (
    <div className={`prose prose-sm max-w-none text-[#F5F3ED] space-y-2 font-sans leading-relaxed pr-1 select-text ${className}`}>
      {lines.map((line, idx) => {
        if (line.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-sm font-bold text-[#F5F3ED] mt-3 mb-1.5 pb-1 border-b border-[#26262C]">
              {renderInlineMarkdown(line.replace('### ', ''))}
            </h3>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-base font-bold text-[#F5F3ED] mt-3.5 mb-1.5">
              {renderInlineMarkdown(line.replace('## ', ''))}
            </h2>
          );
        }
        if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) {
          const isChecked = line.startsWith('- [x] ');
          return (
            <div
              key={idx}
              onClick={() => onToggleCheckItem?.(idx)}
              className="flex items-center gap-2 text-xs sm:text-sm text-[#F5F3ED] py-1 px-1.5 -mx-1.5 rounded hover:bg-[#18181D] cursor-pointer transition select-none group"
              title="클릭하여 완료 상태 변경"
            >
              <button
                type="button"
                aria-label={isChecked ? '완료 취소' : '완료 체크'}
                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                  isChecked
                    ? 'bg-[#F5F3ED] border-[#F5F3ED] text-[#0A0A0B]'
                    : 'border-[#383842] bg-[#121215] group-hover:border-[#6E6A62]'
                }`}
              >
                {isChecked && <Check className="w-3 h-3 stroke-[2.5]" />}
              </button>
              <span className={`transition ${isChecked ? 'line-through text-[#6E6A62]' : 'text-[#F5F3ED]'}`}>
                {renderInlineMarkdown(line.replace(/- \[[ x]\] /, ''))}
              </span>
            </div>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <li key={idx} className="text-xs sm:text-sm text-[#A29E94] list-disc ml-4 py-0.5">
              {renderInlineMarkdown(line.replace('- ', ''))}
            </li>
          );
        }
        if (line.startsWith('> ')) {
          return (
            <blockquote key={idx} className="border-l-2 border-[#F5F3ED]/40 pl-3 py-1.5 text-[#A29E94] italic text-xs sm:text-sm my-1.5 bg-[#18181D] rounded-r border-t-0 border-r-0 border-b-0">
              {renderInlineMarkdown(line.replace('> ', ''))}
            </blockquote>
          );
        }
        if (/^\d+\.\s/.test(line)) {
          return (
            <li key={idx} className="text-xs sm:text-sm text-[#A29E94] list-decimal ml-4 py-0.5">
              {renderInlineMarkdown(line.replace(/^\d+\.\s/, ''))}
            </li>
          );
        }
        if (line.trim() === '') {
          return <div key={idx} className="h-2" />;
        }
        return (
          <p key={idx} className="text-xs sm:text-sm text-[#F5F3ED] leading-relaxed">
            {renderInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
};
