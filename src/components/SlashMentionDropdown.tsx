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
  Search,
  Sparkles,
  CornerDownLeft,
} from 'lucide-react';
import { Attendee, Accommodation, Vehicle, Venue, Vendor, Task } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';

export type MentionCategory = 'all' | 'attendee' | 'accommodation' | 'vehicle' | 'venue' | 'vendor' | 'task';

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
  description: string;
}

export const MENTION_CATEGORIES: CategoryOption[] = [
  {
    id: 'attendee',
    name: '팀원',
    command: '/팀원',
    icon: Users,
    description: '비전트립 팀원 멘션 (사역 역할, 소속, 연락처)',
  },
  {
    id: 'accommodation',
    name: '숙소',
    command: '/숙소',
    icon: Hotel,
    description: '선교센터 및 게스트하우스 배정 정보 (룸타입, 정원)',
  },
  {
    id: 'vehicle',
    name: '차량',
    command: '/차량',
    icon: Car,
    description: '선교 밴 및 이동 차량 정보 (차종, 번호, 정원, 기사)',
  },
  {
    id: 'venue',
    name: '선교지',
    command: '/선교지',
    icon: MapPin,
    description: '현지 방문 사역지 및 교회 (시설유형, 수용인원, 담당사역자)',
  },
  {
    id: 'vendor',
    name: '동역자',
    command: '/동역자',
    icon: Briefcase,
    description: '협력 선교사 및 현지 파트너 (사역구분, 담당자, 연락처)',
  },
  {
    id: 'task',
    name: '과제',
    command: '/과제',
    icon: CheckSquare,
    description: '준비 과제 및 사역 물품 체크리스트 (- [ ] 과제 등록)',
  },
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

  const activeCatOption = MENTION_CATEGORIES.find((c) => c.id === currentCategory);

  return (
    <div
      id="slash-mention-dropdown"
      style={{
        top: `${Math.max(8, position.top)}px`,
        left: `${Math.max(8, position.left)}px`,
      }}
      className="absolute z-50 w-[min(450px,calc(100%-16px))] max-h-[380px] bg-surface border border-line-strong dark:border-accent rounded-[6px] text-ink shadow-xl dark:shadow-2xl overflow-hidden flex flex-col select-none"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-elevated border-b border-line">
        <div className="flex items-center gap-2 min-w-0">
          {currentCategory !== 'all' ? (
            <>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="p-1 text-ink bg-white hover:bg-[#F1F5F9] border-line-strong dark:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong border dark:border-line-strong rounded-[4px] transition cursor-pointer flex items-center justify-center shrink-0"
                title="카테고리 목록으로 돌아가기"
                aria-label="카테고리 목록으로 돌아가기"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-1.5 font-bold text-[14px] text-ink truncate">
                {activeCatOption && <activeCatOption.icon className="w-4 h-4 shrink-0 text-accent" />}
                <span className="truncate">{mask(activeCatOption?.name)} 멘션</span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5 font-bold text-[14px] text-ink">
              <Sparkles className="w-4 h-4 text-accent" />
              <span>슬래시(/) 멘션 입력</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[13px] text-ink-muted font-mono hidden sm:inline">단어 단위 검색</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-ink-secondary hover:text-ink hover:bg-[#F1F5F9] border-line-strong dark:text-ink-secondary dark:hover:text-ink dark:hover:bg-surface-hover border dark:border-line-strong dark:hover:border-line-strong rounded-[4px] transition cursor-pointer flex items-center justify-center"
            title="닫기 (Esc)"
            aria-label="닫기 (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Quick Tabs */}
      <div className="flex items-center gap-1.5 p-2.5 bg-surface border-b border-line overflow-x-auto custom-scrollbar">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`px-3 py-1 text-[13px] font-bold rounded-[4px] transition cursor-pointer shrink-0 border ${
            currentCategory === 'all'
              ? 'bg-accent text-accent-ink border-accent'
              : 'text-ink-secondary bg-[#F8FAFC] border-line hover:text-ink hover:border-line-strong dark:text-ink-secondary dark:bg-elevated dark:border-line-strong dark:hover:text-ink dark:hover:border-line-strong'
          }`}
        >
          전체
        </button>
        {MENTION_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = currentCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-1 px-3 py-1 text-[13px] font-bold rounded-[4px] transition cursor-pointer shrink-0 border ${
                isActive
                  ? 'bg-accent text-accent-ink border-accent'
                  : 'text-ink-secondary bg-[#F8FAFC] border-line hover:text-ink hover:border-line-strong dark:text-ink-secondary dark:bg-elevated dark:border-line-strong dark:hover:text-ink dark:hover:border-line-strong'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{mask(cat.name)}</span>
            </button>
          );
        })}
      </div>

      {searchTerm && (
        <div className="px-3.5 py-2.5 bg-accent-soft dark:bg-highlight-soft border-b border-accent-soft-border text-[13px] text-ink flex items-center justify-between">
          <div className="flex items-center gap-1.5 truncate">
            <Search className="w-3.5 h-3.5 shrink-0 text-accent" />
            <span className="truncate font-medium">
              단어 검색: <strong className="font-extrabold text-accent">"{searchTerm}"</strong>
            </span>
          </div>
          <span className="text-[13px] font-bold shrink-0 ml-2 font-mono tabular-nums text-accent">
            {items.length}건 검색됨
          </span>
        </div>
      )}

      {/* Main List */}
      <div
        ref={listRef}
        className="flex-1 min-h-0 overflow-y-auto custom-scrollbar divide-y divide-line"
      >
        {currentCategory === 'all' && !searchTerm ? (
          <div className="p-2 space-y-1">
            <div className="px-2.5 py-1.5 text-[12px] font-bold text-ink-muted uppercase tracking-wider">
              멘션할 항목 카테고리 선택
            </div>
            {MENTION_CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon;
              const isSelected = selectedIndex === idx;
              return (
                <div
                  key={cat.id}
                  data-selected={isSelected}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`flex items-center justify-between px-3 py-3 min-h-[52px] rounded-[4px] cursor-pointer transition ${
                    isSelected
                      ? 'bg-accent-soft text-ink ring-1 ring-inset ring-accent/25 dark:bg-highlight-soft dark:text-ink dark:ring-accent/30'
                      : 'hover:bg-surface-hover text-ink'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 flex items-center justify-center shrink-0 rounded-[4px] border ${
                        isSelected
                          ? 'bg-accent text-accent-ink border-accent'
                          : 'bg-[#F8FAFC] text-accent border-line dark:bg-elevated dark:text-accent dark:border-line-strong'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold">{mask(cat.name)}</span>
                        <code
                          className={`text-[13px] font-mono px-1.5 py-0.5 rounded-[4px] border ${
                            isSelected
                              ? 'bg-white border-accent-soft-border text-accent dark:bg-sub dark:border-accent dark:text-accent'
                              : 'bg-[#F8FAFC] border-line text-ink-secondary dark:bg-elevated dark:border-line-strong dark:text-ink-secondary'
                          }`}
                        >
                          {mask(cat.command)}
                        </code>
                      </div>
                      <p className={`text-[13px] truncate mt-0.5 ${isSelected ? 'text-ink-secondary' : 'text-ink-muted'}`}>
                        {mask(cat.description)}
                      </p>
                    </div>
                  </div>
                  <CornerDownLeft className={`w-4 h-4 shrink-0 ml-2 ${isSelected ? 'text-accent' : 'text-ink-muted'}`} />
                </div>
              );
            })}
          </div>
        ) : items.length === 0 ? (
          <div className="py-8 px-4 text-center text-ink-muted space-y-2">
            <Search className="w-6 h-6 mx-auto text-ink-muted stroke-[1.5]" />
            <p className="text-[15px] font-bold text-ink">
              일치하는 단어의 {mask(activeCatOption?.name || '항목')}이 없습니다.
            </p>
            <p className="text-[13px] text-ink-muted">
              글자가 아닌 단어 단위로 검색됩니다 (예: 성명, 기관명, 시설명).
            </p>
          </div>
        ) : (
          items.map((item, idx) => {
            const isSelected = selectedIndex === idx;
            const catOption = MENTION_CATEGORIES.find((c) => c.id === item.category);
            const Icon = catOption?.icon || Users;

            return (
              <div
                key={`${item.category}-${item.id}`}
                data-selected={isSelected}
                onClick={() => onSelectItem(item)}
                className={`flex items-start justify-between px-3.5 py-3 min-h-[52px] cursor-pointer transition ${
                  isSelected
                    ? 'bg-accent-soft text-ink ring-1 ring-inset ring-accent/25 dark:bg-highlight-soft dark:text-ink dark:ring-accent/30'
                    : 'hover:bg-surface-hover text-ink'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`w-8 h-8 flex items-center justify-center shrink-0 mt-0.5 rounded-[4px] border ${
                      isSelected
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-[#F8FAFC] text-accent border-line dark:bg-elevated dark:text-accent dark:border-line-strong'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[15px] font-bold truncate">{mask(item.title)}</span>
                      {item.badge && (
                        <span
                          className={`text-[12px] font-bold px-1.5 py-0.5 rounded-[4px] border ${
                            isSelected
                              ? 'bg-accent text-accent-ink border-accent'
                              : 'bg-[#F8FAFC] text-ink-secondary border-line dark:bg-elevated dark:text-ink-secondary dark:border-line-strong'
                          }`}
                        >
                          {mask(item.badge)}
                        </span>
                      )}
                      {currentCategory === 'all' && catOption && (
                        <span
                          className={`text-[12px] px-1.5 py-0.5 rounded-[4px] border ${
                            isSelected
                              ? 'text-accent bg-white border-accent-soft-border dark:text-accent dark:bg-sub dark:border-accent'
                              : 'text-ink-muted bg-[#F8FAFC] border-line dark:text-ink-muted dark:bg-elevated dark:border-line-strong'
                          }`}
                        >
                          {mask(catOption.name)}
                        </span>
                      )}
                    </div>
                    <p className={`text-[13px] truncate mt-0.5 ${isSelected ? 'text-ink-secondary' : 'text-ink-muted'}`}>
                      {mask(item.subtitle)}
                    </p>
                    {item.extra && (
                      <p className={`text-[13px] font-mono truncate mt-0.5 ${isSelected ? 'text-accent/90' : 'text-ink-muted'}`}>
                        {mask(item.extra)}
                      </p>
                    )}
                  </div>
                </div>

                <div className={`shrink-0 flex items-center gap-1 text-[13px] mt-1 ml-2 ${isSelected ? 'text-accent' : 'text-ink-muted'}`}>
                  <CornerDownLeft className="w-4 h-4" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer / Shortcuts Help */}
      <div className="px-3.5 py-2.5 bg-elevated border-t border-line text-[13px] text-ink-muted flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span>
            <kbd className="px-1.5 py-0.5 bg-white border-line-strong text-ink dark:bg-elevated border dark:border-line-strong rounded-[4px] font-mono dark:text-ink">
              ↑
            </kbd>
            <kbd className="px-1.5 py-0.5 bg-white border-line-strong text-ink dark:bg-elevated border dark:border-line-strong rounded-[4px] font-mono dark:text-ink ml-0.5">
              ↓
            </kbd>{' '}
            이동
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-white border-line-strong text-ink dark:bg-elevated border dark:border-line-strong rounded-[4px] font-mono dark:text-ink">
              Enter
            </kbd>{' '}
            선택
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-white border-line-strong text-ink dark:bg-elevated border dark:border-line-strong rounded-[4px] font-mono dark:text-ink">
              Esc
            </kbd>{' '}
            닫기
          </span>
        </div>
        <span className="text-ink-secondary font-bold hidden sm:inline">문장 첫머리 / 지원</span>
      </div>
    </div>
  );
};
