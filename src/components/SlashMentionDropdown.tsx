import React, { useEffect, useRef } from 'react';
import {
  Users,
  Hotel,
  Car,
  MapPin,
  Briefcase,
  CheckSquare,
  X,
  ChevronLeft,
  Grid2x2,
  Table2,
  ListChecks,
  Minus,
  Quote,
} from 'lucide-react';
import { Attendee, Accommodation, Vehicle, Venue, Vendor, Task } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

export type MentionCategory =
  | 'all'
  | 'attendee'
  | 'accommodation'
  | 'vehicle'
  | 'venue'
  | 'vendor'
  | 'task';

export type SlashBlockAction = 'table' | 'taskList' | 'hr' | 'blockquote';

export interface MentionItem {
  id: string;
  category: 'attendee' | 'accommodation' | 'vehicle' | 'venue' | 'vendor' | 'task';
  title: string;
  subtitle: string;
  badge?: string;
  extra?: string;
  raw: Attendee | Accommodation | Vehicle | Venue | Vendor | Task;
}

export interface CategoryOption {
  id: MentionCategory;
  name: string;
  command: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const MENTION_CATEGORIES: CategoryOption[] = [
  { id: 'attendee', name: '팀원', command: '/팀원', icon: Users },
  { id: 'accommodation', name: '숙소', command: '/숙소', icon: Hotel },
  { id: 'vehicle', name: '차량', command: '/차량', icon: Car },
  { id: 'venue', name: '선교지', command: '/선교지', icon: MapPin },
  { id: 'vendor', name: '동역자', command: '/동역자', icon: Briefcase },
  { id: 'task', name: '과제', command: '/과제', icon: CheckSquare },
];

export const SLASH_BLOCK_ACTIONS: {
  id: SlashBlockAction;
  name: string;
  command: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'table', name: '표 삽입', command: '/표', icon: Table2 },
  { id: 'taskList', name: '체크리스트', command: '/체크', icon: ListChecks },
  { id: 'blockquote', name: '인용구', command: '/인용', icon: Quote },
  { id: 'hr', name: '구분선', command: '/선', icon: Minus },
];

interface SlashMentionDropdownProps {
  isOpen?: boolean;
  position: { top: number; left: number; isBelow?: boolean };
  currentCategory: MentionCategory;
  searchTerm: string;
  items: MentionItem[];
  selectedIndex: number;
  onSelectCategory: (cat: MentionCategory) => void;
  onSelectItem: (item: MentionItem) => void;
  onSelectBlockAction?: (action: SlashBlockAction) => void;
  onClose: () => void;
}

export const SlashMentionDropdown: React.FC<SlashMentionDropdownProps> = ({
  isOpen = true,
  position,
  currentCategory,
  searchTerm,
  items,
  selectedIndex,
  onSelectCategory,
  onSelectItem,
  onSelectBlockAction,
  onClose,
}) => {
  const { mask } = useSecurityCamouflage();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const selectedEl = listRef.current.querySelector<HTMLElement>('[data-selected="true"]');
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex, isOpen]);

  if (!isOpen) return null;

  const isRootMode = currentCategory === 'all' && !searchTerm;
  const blockActions = onSelectBlockAction ? SLASH_BLOCK_ACTIONS : [];

  return (
    <div
      id="slash-mention-dropdown"
      style={{
        top: `${Math.max(8, position.top)}px`,
        left: `${Math.max(8, position.left)}px`,
      }}
      className="absolute z-50 w-[min(296px,calc(100%-16px))] max-h-[304px] bg-surface border border-line-strong dark:border-accent rounded-[6px] text-ink shadow-xl overflow-hidden flex flex-col select-none"
    >
      {/* Minimal Icon-Only Category Filter Strip */}
      <div className="flex items-center justify-between gap-1 px-2 py-1.5 bg-elevated border-b border-line">
        <div className="flex items-center gap-0.5 overflow-x-auto custom-scrollbar">
          {currentCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="w-7 h-7 text-ink-secondary hover:text-ink hover:bg-surface-hover-strong rounded-[4px] transition cursor-pointer flex items-center justify-center shrink-0"
              title="전체 보기"
              aria-label="전체 보기"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            title="전체"
            aria-label="전체"
            className={`w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center shrink-0 ${
              currentCategory === 'all'
                ? 'bg-accent text-accent-ink'
                : 'text-ink-secondary hover:text-ink hover:bg-surface-hover-strong'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
          </button>
          {MENTION_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = currentCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                title={mask(cat.name)}
                aria-label={mask(cat.name)}
                className={`w-7 h-7 rounded-[4px] transition cursor-pointer flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-accent text-accent-ink'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-hover-strong'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 text-ink-muted hover:text-ink hover:bg-surface-hover-strong rounded-[4px] transition cursor-pointer flex items-center justify-center shrink-0"
          title="닫기 (Esc)"
          aria-label="닫기"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Compact Single-Line List */}
      <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-1">
        {isRootMode ? (
          <div className="space-y-0.5">
            {blockActions.length > 0 && (
              <>
                <div className="px-2 pt-1 pb-0.5 text-[11px] font-bold text-ink-muted">
                  블록
                </div>
                {blockActions.map((act, idx) => {
                  const Icon = act.icon;
                  const isSelected = selectedIndex === idx;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      data-selected={isSelected}
                      onClick={() => onSelectBlockAction?.(act.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-[4px] text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-accent-soft text-accent'
                          : 'text-ink hover:bg-surface-hover'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon className="w-3.5 h-3.5 shrink-0 text-accent" />
                        <span className="text-[13px] font-semibold truncate">{act.name}</span>
                      </span>
                      <span className="text-[11px] font-mono text-ink-muted shrink-0">
                        {act.command}
                      </span>
                    </button>
                  );
                })}
                <div className="my-1 border-t border-line" />
              </>
            )}

            <div className="px-2 pt-0.5 pb-0.5 text-[11px] font-bold text-ink-muted">
              멘션
            </div>
            {MENTION_CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon;
              const rowIndex = blockActions.length + idx;
              const isSelected = selectedIndex === rowIndex;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-selected={isSelected}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-[4px] text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink hover:bg-surface-hover'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0 text-ink-secondary" />
                    <span className="text-[13px] font-semibold truncate">{mask(cat.name)}</span>
                  </span>
                  <span className="text-[11px] font-mono text-ink-muted shrink-0">
                    {mask(cat.command)}
                  </span>
                </button>
              );
            })}
          </div>
        ) : items.length === 0 ? (
          <div className="py-6 px-3 text-center text-[13px] text-ink-muted">
            검색 결과 없음
          </div>
        ) : (
          <div className="space-y-0.5">
            {items.map((item, idx) => {
              const isSelected = selectedIndex === idx;
              const catOption = MENTION_CATEGORIES.find((c) => c.id === item.category);
              const Icon = catOption?.icon || Users;
              return (
                <button
                  key={`${item.category}-${item.id}`}
                  type="button"
                  data-selected={isSelected}
                  onClick={() => onSelectItem(item)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-[4px] text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink hover:bg-surface-hover'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0 text-ink-secondary" />
                    <span className="text-[13px] font-semibold truncate">{mask(item.title)}</span>
                  </span>
                  {item.badge && (
                    <span className="text-[11px] text-ink-muted truncate max-w-[90px] shrink-0">
                      {mask(item.badge)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimal Key Hint Bar */}
      <div className="px-2.5 py-1 bg-elevated border-t border-line flex items-center justify-end gap-2 text-[11px] font-mono text-ink-muted">
        <span>↑↓</span>
        <span>↵</span>
        <span>Esc</span>
      </div>
    </div>
  );
};
