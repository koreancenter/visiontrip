import React, { ReactNode } from 'react';
import { Check, Pencil } from 'lucide-react';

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

interface MarkdownContentRendererProps {
  content?: string;
  onToggleCheckItem?: (lineIndex: number) => void;
  emptyMessage?: string;
  className?: string;
}

export const MarkdownContentRenderer: React.FC<MarkdownContentRendererProps> = ({
  content,
  onToggleCheckItem,
  emptyMessage = '작성된 상세 메모나 진행 내용이 없습니다.',
  className = '',
}) => {
  if (!content || content.trim() === '') {
    return (
      <div className={`py-12 text-center text-slate-400 text-xs sm:text-sm ${className}`}>
        <p>{emptyMessage}</p>
        <p className="mt-1.5 text-[11px] text-slate-400">
          상단의 <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-medium"><Pencil className="w-3 h-3 text-indigo-600" /> 수정</span> 버튼을 눌러 마크다운 형식으로 작성해 보세요.
        </p>
      </div>
    );
  }

  const lines = content.split('\n');

  return (
    <div className={`prose prose-sm max-w-none text-slate-800 space-y-2 font-sans leading-relaxed pr-1 select-text ${className}`}>
      {lines.map((line, idx) => {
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
              onClick={() => onToggleCheckItem?.(idx)}
              className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 py-1 px-1.5 -mx-1.5 rounded hover:bg-slate-50 cursor-pointer transition select-none group"
              title="클릭하여 완료 상태 변경"
            >
              <button
                type="button"
                aria-label={isChecked ? '완료 취소' : '완료 체크'}
                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                  isChecked
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'border-slate-300 bg-white group-hover:border-indigo-400'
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
      })}
    </div>
  );
};
