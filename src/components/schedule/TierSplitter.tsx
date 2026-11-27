import { MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from 'react';
import { Plus, Minus, GripVertical } from 'lucide-react';

interface TierSplitterProps {
  index: number;
  onDragStart: (e: ReactMouseEvent | ReactTouchEvent, index: number) => void;
  onAdjustWidth: (tierIndex: number, delta: number) => void;
  leftTierName: string;
  rightTierName: string;
}

export function TierSplitter({
  index,
  onDragStart,
  onAdjustWidth,
  leftTierName,
  rightTierName,
}: TierSplitterProps) {
  return (
    <div
      className="hidden lg:flex w-3 relative items-center justify-center shrink-0 cursor-col-resize select-none group touch-none"
      onMouseDown={(e) => onDragStart(e, index)}
      onTouchStart={(e) => onDragStart(e, index)}
      title="좌우로 드래그하여 패널 너비 조절"
      role="separator"
      aria-orientation="vertical"
    >
      {/* Background line */}
      <div className="absolute inset-y-0 w-px bg-[#CBD5E1] dark:bg-[#F7F4ED]/14 group-hover:w-0.5 group-hover:bg-[#1B4332] dark:group-hover:bg-[#E2C38B] transition-colors" />

      {/* Grip Indicator Handle */}
      <div className="z-20 w-4 h-8 bg-white dark:bg-[#261C1A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 group-hover:border-[#1B4332] dark:group-hover:border-[#E2C38B] group-hover:bg-[#1B4332] dark:group-hover:bg-[#E2C38B] rounded-[4px] flex items-center justify-center text-[#64748B] dark:text-[#948E82] group-hover:text-white dark:group-hover:text-[#1A1110] transition-all pointer-events-none">
        <GripVertical className="w-3 h-3" />
      </div>

      {/* Hover Floating Mini Quick Action Controls (+ / -) */}
      <div className="absolute top-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1 pointer-events-auto bg-white dark:bg-[#261C1A] p-0.5 border border-[#CBD5E1] dark:border-[#E2C38B]/60 rounded-[4px] shadow-xl">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdjustWidth(index, -5);
          }}
          className="p-1 hover:bg-[#1B4332] hover:text-white text-[#0F172A] dark:hover:bg-[#E2C38B] dark:hover:text-[#1A1110] dark:text-[#F7F4ED] rounded-[3px] transition cursor-pointer"
          title={`${leftTierName} 축소 / ${rightTierName} 확대`}
          aria-label={`${leftTierName} 축소 / ${rightTierName} 확대`}
        >
          <Minus className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdjustWidth(index, 5);
          }}
          className="p-1 hover:bg-[#1B4332] hover:text-white text-[#0F172A] dark:hover:bg-[#E2C38B] dark:hover:text-[#1A1110] dark:text-[#F7F4ED] rounded-[3px] transition cursor-pointer"
          title={`${leftTierName} 확대 / ${rightTierName} 축소`}
          aria-label={`${leftTierName} 확대 / ${rightTierName} 축소`}
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
