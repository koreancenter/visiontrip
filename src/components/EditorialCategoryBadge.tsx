import React from 'react';

/**
 * Crisp Editorial Light Event / Category Badge (Sejong Center Style)
 * Renders a crisp 20px x 20px solid-color circular badge with single/short letter code
 * in Red (#E53E3E), Blue (#3182CE), Green (#38A169), or Orange (#DD6B20).
 */

export interface CategoryBadgeSpec {
  code: string;
  bg: string;
  label: string;
}

const BADGE_PRESETS: Record<string, CategoryBadgeSpec> = {
  // Schedule Event Categories
  '사전훈련/기도': { code: 'G', bg: '#38A169', label: '사전훈련/기도' },
  '출입국/이동': { code: 'M', bg: '#3182CE', label: '출입국/이동' },
  '현지사역(VBS/전도)': { code: 'S', bg: '#E53E3E', label: '현지사역' },
  '사역지탐방/교제': { code: 'CH', bg: '#DD6B20', label: '탐방/교제' },
  '영적결산/집회': { code: 'G', bg: '#E53E3E', label: '영적결산/집회' },
  '행정/회의': { code: 'M', bg: '#3182CE', label: '행정/회의' },
  '물류/이동': { code: 'M', bg: '#DD6B20', label: '물류/이동' },

  // Task Categories
  '영적훈련/기도': { code: 'G', bg: '#38A169', label: '영적훈련/기도' },
  '사역준비/대본': { code: 'S', bg: '#E53E3E', label: '사역준비/대본' },
  '행정/여권비자': { code: 'M', bg: '#3182CE', label: '행정/여권비자' },
  '물품/패킹': { code: 'CH', bg: '#DD6B20', label: '물품/패킹' },
  '미디어/보고': { code: 'M', bg: '#3182CE', label: '미디어/보고' },

  // Vendor Categories
  '파송선교사': { code: 'S', bg: '#E53E3E', label: '파송선교사' },
  '현지인목회자': { code: 'G', bg: '#38A169', label: '현지인목회자' },
  '선교단체/센터': { code: 'CH', bg: '#3182CE', label: '선교단체/센터' },
  '현지코디네이터': { code: 'M', bg: '#DD6B20', label: '현지코디네이터' },
  '현지통역/스태프': { code: 'M', bg: '#3182CE', label: '현지통역/스태프' },

  // Document Categories
  '파견확인서': { code: 'G', bg: '#3182CE', label: '파견확인서' },
  '선교협조공문': { code: 'S', bg: '#E53E3E', label: '선교협조공문' },
  '부모동의서': { code: 'CH', bg: '#38A169', label: '부모동의서' },
  '여행자보험': { code: 'M', bg: '#DD6B20', label: '여행자보험' },
  '비자/입국서류': { code: 'M', bg: '#3182CE', label: '비자/입국서류' },

  // Generic Fallbacks
  '기타': { code: 'G', bg: '#3182CE', label: '기타' },
};

const FALLBACK_COLORS = ['#E53E3E', '#3182CE', '#38A169', '#DD6B20'];
const FALLBACK_CODES = ['G', 'M', 'S', 'CH'];

export function getCategoryBadgeSpec(category?: string): CategoryBadgeSpec {
  if (!category) {
    return { code: 'G', bg: '#3182CE', label: '일정' };
  }
  const direct = BADGE_PRESETS[category];
  if (direct) return direct;

  // Keyword heuristics
  if (category.includes('사역') || category.includes('전도') || category.includes('집회') || category.includes('선교')) {
    return { code: 'S', bg: '#E53E3E', label: category };
  }
  if (category.includes('이동') || category.includes('출입국') || category.includes('차량') || category.includes('비자')) {
    return { code: 'M', bg: '#3182CE', label: category };
  }
  if (category.includes('기도') || category.includes('훈련') || category.includes('묵상')) {
    return { code: 'G', bg: '#38A169', label: category };
  }
  if (category.includes('교회') || category.includes('탐방') || category.includes('교제') || category.includes('물품')) {
    return { code: 'CH', bg: '#DD6B20', label: category };
  }

  // Deterministic hash fallback
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  return {
    code: FALLBACK_CODES[hash % FALLBACK_CODES.length],
    bg: FALLBACK_COLORS[hash % FALLBACK_COLORS.length],
    label: category,
  };
}

interface EditorialCategoryBadgeProps {
  category?: string;
  code?: string;
  bg?: string;
  title?: string;
  className?: string;
}

export const EditorialCategoryBadge: React.FC<EditorialCategoryBadgeProps> = ({
  category,
  code,
  bg,
  title,
  className = '',
}) => {
  const spec = getCategoryBadgeSpec(category);
  const displayCode = code || spec.code;
  const displayBg = bg || spec.bg;

  return (
    <span
      title={title || spec.label}
      style={{ backgroundColor: displayBg }}
      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-white font-bold tracking-tighter shrink-0 select-none leading-none ${
        displayCode.length > 1 ? 'text-[9px]' : 'text-[10px]'
      } ${className}`}
      aria-label={title || spec.label}
    >
      {displayCode}
    </span>
  );
};
