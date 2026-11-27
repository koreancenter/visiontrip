import React, { ReactNode } from 'react';
import { Check, Pencil } from 'lucide-react';
import { useCamouflage } from '../../context/CamouflageContext';

export function sanitizeUrl(rawUrl: string): string {
  if (!rawUrl) return '#';
  const trimmed = rawUrl.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return '#';
}

export function renderInlineMarkdown(text: string): ReactNode {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 bg-[#F1F5F9] text-[#1B4332] border-[#CBD5E1] dark:bg-[#302422] dark:text-[#E2C38B] font-mono text-[13px] border dark:border-[#F7F4ED]/16 rounded-[3px] mx-0.5"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={i} className="font-bold text-[#0F172A] dark:text-[#F7F4ED]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('~~') && part.endsWith('~~') && part.length >= 4) {
      return (
        <span key={i} className="line-through text-[#64748B] dark:text-[#948E82]">
          {part.slice(2, -2)}
        </span>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={i} className="italic text-[#475569] dark:text-[#C7C1B5]">
          {part.slice(1, -1)}
        </em>
      );
    }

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
          className="text-[#1B4332] hover:text-[#143326] dark:text-[#E2C38B] dark:hover:text-[#F7F4ED] underline underline-offset-2 font-bold transition inline-flex items-center gap-0.5"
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
  const { isCamouflage, mask } = useCamouflage();
  const effectiveEmptyMessage = isCamouflage ? mask(emptyMessage) : emptyMessage;

  if (!content || content.trim() === '') {
    return (
      <div className={`py-12 text-center text-[#64748B] dark:text-[#948E82] text-[15px] leading-relaxed ${className}`}>
        <p>{effectiveEmptyMessage}</p>
        {showEditHint && (
          <p className="mt-2.5 text-[13px] text-[#475569] dark:text-[#C7C1B5]">
            상단의{' '}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border-[#CBD5E1] text-[#0F172A] dark:bg-[#302422] border dark:border-[#F7F4ED]/20 dark:text-[#F7F4ED] rounded-[4px] font-bold">
              <Pencil className="w-3 h-3" /> 수정
            </span>{' '}
            버튼을 눌러 마크다운 형식으로 작성해 보세요.
          </p>
        )}
      </div>
    );
  }

  const effectiveContent = isCamouflage ? mask(content) : content;
  const lines = effectiveContent.split('\n');

  return (
    <div className={`max-w-none text-[#0F172A] dark:text-[#F7F4ED] space-y-2 font-sans leading-relaxed pr-1 select-text ${className}`}>
      {lines.map((line, idx) => {
        if (line.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-[18px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mt-5 mb-2 pb-1.5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
              {renderInlineMarkdown(line.replace('### ', ''))}
            </h3>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-[20px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] mt-5 mb-2 pb-1.5 border-b-2 border-[#1B4332]/40 dark:border-[#E2C38B]/50">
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
              className="flex items-center gap-2.5 text-[15px] text-[#0F172A] dark:text-[#F7F4ED] py-2 px-2 -mx-2 rounded-[4px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 cursor-pointer transition select-none group"
              title="클릭하여 완료 상태 변경"
            >
              <button
                type="button"
                aria-label={isChecked ? '완료 취소' : '완료 체크'}
                className={`w-4 h-4 rounded-[3px] border flex items-center justify-center shrink-0 transition ${
                  isChecked
                    ? 'bg-[#1B4332] border-[#1B4332] text-white dark:bg-[#E2C38B] dark:border-[#E2C38B] dark:text-[#1A1110]'
                    : 'border-[#94A3B8] bg-white group-hover:border-[#1B4332] dark:border-[#F7F4ED]/30 dark:bg-[#211715] dark:group-hover:border-[#E2C38B]'
                }`}
              >
                {isChecked && <Check className="w-3 h-3 stroke-[2.5]" />}
              </button>
              <span className={`transition leading-relaxed ${isChecked ? 'line-through text-[#64748B] dark:text-[#948E82]' : 'text-[#0F172A] dark:text-[#F7F4ED]'}`}>
                {renderInlineMarkdown(line.replace(/- \[[ x]\] /, ''))}
              </span>
            </div>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <li key={idx} className="text-[15px] text-[#0F172A] dark:text-[#F7F4ED] list-disc ml-5 py-0.5 leading-relaxed">
              {renderInlineMarkdown(line.replace('- ', ''))}
            </li>
          );
        }
        if (line.startsWith('> ')) {
          return (
            <blockquote key={idx} className="border-t border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 px-4 py-3 text-[#475569] dark:text-[#C7C1B5] italic text-[15px] leading-relaxed my-2.5 bg-[#F8FAFC] dark:bg-[#302422]/60 rounded-[4px]">
              {renderInlineMarkdown(line.replace('> ', ''))}
            </blockquote>
          );
        }
        if (/^\d+\.\s/.test(line)) {
          return (
            <li key={idx} className="text-[15px] text-[#0F172A] dark:text-[#F7F4ED] list-decimal ml-5 py-0.5 leading-relaxed">
              {renderInlineMarkdown(line.replace(/^\d+\.\s/, ''))}
            </li>
          );
        }
        if (line.trim() === '') {
          return <div key={idx} className="h-2" />;
        }
        return (
          <p key={idx} className="text-[15px] text-[#0F172A] dark:text-[#F7F4ED] leading-relaxed">
            {renderInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
};
