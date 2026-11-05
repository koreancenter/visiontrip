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
      className="hidden lg:flex w-2.5 relative items-center justify-center shrink-0 cursor-col-resize select-none group touch-none"
      onMouseDown={(e) => onDragStart(e, index)}
      onTouchStart={(e) => onDragStart(e, index)}
      title="좌우로 드래그하여 패널 너비 조절"
      role="separator"
      aria-orientation="vertical"
    >
      {/* Background line */}
      <div className="absolute inset-y-0 w-0.5 bg-[#26262C] group-hover:bg-[#383842] group-active:bg-[#F5F3ED] transition-colors" />

      {/* Grip Indicator Handle */}
      <div className="z-20 w-4 h-8 rounded-full bg-[#18181D] border border-[#26262C] shadow-sm flex items-center justify-center text-[#A29E94] group-hover:text-[#F5F3ED] group-hover:border-[#383842] transition-all pointer-events-none">
        <GripVertical className="w-3 h-3" />
      </div>

      {/* Hover Floating Mini Quick Action Pills (+ / -) */}
      <div className="absolute top-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1 pointer-events-auto bg-[#18181D]/95 backdrop-blur-xs p-0.5 rounded-md border border-[#26262C] shadow-md">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdjustWidth(index, -5);
          }}
          className="p-1 rounded hover:bg-[#202026] text-[#A29E94] hover:text-[#F5F3ED] transition"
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
          className="p-1 rounded hover:bg-[#202026] text-[#A29E94] hover:text-[#F5F3ED] transition"
          title={`${leftTierName} 확대 / ${rightTierName} 축소`}
          aria-label={`${leftTierName} 확대 / ${rightTierName} 축소`}
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
