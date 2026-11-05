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
  if (!isOpen) return null;
  const listRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to selected item
  useEffect(() => {
    if (!listRef.current) return;
    const selectedEl = listRef.current.querySelector<HTMLElement>('[data-selected="true"]');
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const activeCatOption = MENTION_CATEGORIES.find((c) => c.id === currentCategory);

  return (
    <div
      id="slash-mention-dropdown"
      style={{
        top: `${Math.max(8, position.top)}px`,
        left: `${Math.max(8, position.left)}px`,
      }}
      className="absolute z-50 w-[min(440px,calc(100%-16px))] max-h-[360px] bg-[#16181D] rounded-xl shadow-2xl border border-[#23262F] text-[#ECEEF2] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md select-none ring-1 ring-black/50"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#111215] border-b border-[#23262F]">
        <div className="flex items-center gap-1.5 min-w-0">
          {currentCategory !== 'all' ? (
            <>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="p-1 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center shrink-0"
                title="카테고리 목록으로 돌아가기"
                aria-label="카테고리 목록으로 돌아가기"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-1.5 font-semibold text-xs text-[#ECEEF2] truncate">
                {activeCatOption && <activeCatOption.icon className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{activeCatOption?.name} 멘션</span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5 font-semibold text-xs text-[#ECEEF2]">
              <Sparkles className="w-3.5 h-3.5 text-[#ECEEF2]" />
              <span>슬래시(/) 멘션 입력</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[10px] text-[#9BA1AE] font-mono hidden sm:inline">단어 단위 검색</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
            title="닫기 (Esc)"
            aria-label="닫기 (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Quick Tabs */}
      <div className="flex items-center gap-1 p-1.5 bg-[#1C1E24] border-b border-[#23262F] overflow-x-auto custom-scrollbar">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer shrink-0 ${
            currentCategory === 'all'
              ? 'bg-[#2D3342] text-[#ECEEF2] border border-[#444C5F] shadow-2xs font-semibold'
              : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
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
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#2D3342] text-[#ECEEF2] border border-[#444C5F] shadow-2xs font-semibold'
                  : 'text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Search status / feedback bar */}
      {searchTerm && (
        <div className="px-3 py-1.5 bg-[#1C1E24] border-b border-[#23262F] text-[11px] text-[#ECEEF2] flex items-center justify-between">
          <div className="flex items-center gap-1.5 truncate">
            <Search className="w-3 h-3 text-[#9BA1AE] shrink-0" />
            <span className="truncate">
              단어 검색: <strong className="font-semibold text-[#ECEEF2]">"{searchTerm}"</strong>
            </span>
          </div>
          <span className="text-[10px] text-[#9BA1AE] shrink-0 ml-2">
            {items.length}건 검색됨
          </span>
        </div>
      )}

      {/* Main List */}
      <div
        ref={listRef}
        className="flex-1 min-h-0 overflow-y-auto custom-scrollbar divide-y divide-[#23262F]"
      >
        {/* If category is 'all' and no search term, show category picker list */}
        {currentCategory === 'all' && !searchTerm ? (
          <div className="p-1 space-y-0.5">
            <div className="px-2.5 py-1 text-[10px] font-semibold text-[#616773] uppercase tracking-wider">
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
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                    isSelected
                      ? 'bg-[#1C1E24] text-[#ECEEF2]'
                      : 'hover:bg-[#1C1E24]/60 text-[#9BA1AE]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#2D3342] text-[#ECEEF2] border border-[#444C5F] shadow-2xs'
                          : 'bg-[#1C1E24] text-[#9BA1AE]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#ECEEF2]">{cat.name}</span>
                        <code className="text-[10px] font-mono px-1 py-0.2 bg-[#111215] border border-[#23262F] text-[#9BA1AE] rounded">
                          {cat.command}
                        </code>
                      </div>
                      <p className="text-[11px] text-[#9BA1AE] truncate">{cat.description}</p>
                    </div>
                  </div>
                  <CornerDownLeft className="w-3 h-3 text-[#616773] shrink-0 ml-2" />
                </div>
              );
            })}
          </div>
        ) : items.length === 0 ? (
          /* Empty Search Results */
          <div className="py-8 px-4 text-center text-[#616773] space-y-1.5">
            <Search className="w-6 h-6 mx-auto text-[#616773] stroke-[1.5]" />
            <p className="text-xs font-medium text-[#9BA1AE]">
              일치하는 단어의 {activeCatOption?.name || '항목'}이 없습니다.
            </p>
            <p className="text-[11px] text-[#616773]">
              글자가 아닌 단어 단위로 검색됩니다 (예: 성명, 기관명, 시설명).
            </p>
          </div>
        ) : (
          /* Items List */
          items.map((item, idx) => {
            const isSelected = selectedIndex === idx;
            const catOption = MENTION_CATEGORIES.find((c) => c.id === item.category);
            const Icon = catOption?.icon || Users;

            return (
              <div
                key={`${item.category}-${item.id}`}
                data-selected={isSelected}
                onClick={() => onSelectItem(item)}
                className={`flex items-start justify-between p-2.5 cursor-pointer transition ${
                  isSelected
                    ? 'bg-[#1C1E24] text-[#ECEEF2] border-l-3 border-l-[#ECEEF2]'
                    : 'hover:bg-[#1C1E24]/60 text-[#9BA1AE] border-l-3 border-l-transparent'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-[#2D3342] text-[#ECEEF2] border border-[#444C5F] shadow-2xs'
                        : 'bg-[#1C1E24] text-[#9BA1AE]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-semibold truncate text-[#ECEEF2]">{item.title}</span>
                      {item.badge && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded border bg-[#1C1E24] text-[#9BA1AE] border-[#23262F]">
                          {item.badge}
                        </span>
                      )}
                      {currentCategory === 'all' && catOption && (
                        <span className="text-[10px] text-[#9BA1AE] bg-[#1C1E24] px-1 rounded border border-[#23262F]">
                          {catOption.name}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#9BA1AE] truncate mt-0.5">{item.subtitle}</p>
                    {item.extra && (
                      <p className="text-[10px] text-[#616773] font-mono truncate mt-0.2">
                        {item.extra}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1 text-[11px] text-[#616773] mt-1 ml-2">
                  <CornerDownLeft className="w-3 h-3" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer / Shortcuts Help */}
      <div className="px-3 py-1.5 bg-[#111215] border-t border-[#23262F] text-[10px] text-[#9BA1AE] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span>
            <kbd className="px-1 py-0.5 bg-[#1C1E24] border border-[#23262F] rounded font-mono text-[#ECEEF2]">
              ↑
            </kbd>
            <kbd className="px-1 py-0.5 bg-[#1C1E24] border border-[#23262F] rounded font-mono text-[#ECEEF2] ml-0.5">
              ↓
            </kbd>{' '}
            이동
          </span>
          <span>
            <kbd className="px-1 py-0.5 bg-[#1C1E24] border border-[#23262F] rounded font-mono text-[#ECEEF2]">
              Enter
            </kbd>{' '}
            선택
          </span>
          <span>
            <kbd className="px-1 py-0.5 bg-[#1C1E24] border border-[#23262F] rounded font-mono text-[#ECEEF2]">
              Esc
            </kbd>{' '}
            닫기
          </span>
        </div>
        <span className="text-[#9BA1AE] font-medium hidden sm:inline">문장 첫머리 / 지원</span>
      </div>
    </div>
  );
};
