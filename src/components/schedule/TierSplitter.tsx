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
      <div className="absolute inset-y-0 w-px bg-[#E2E8F0] group-hover:w-0.5 group-hover:bg-[#111111] transition-colors" />

      {/* Grip Indicator Handle */}
      <div className="z-20 w-4 h-8 bg-[#FFFFFF] border border-[#CBD5E1] group-hover:border-[#111111] group-hover:bg-[#FFE600] flex items-center justify-center text-[#555555] group-hover:text-[#111111] transition-all pointer-events-none">
        <GripVertical className="w-3 h-3" />
      </div>

      {/* Hover Floating Mini Quick Action Controls (+ / -) */}
      <div className="absolute top-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1 pointer-events-auto bg-[#FFFFFF] p-0.5 border border-[#111111]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdjustWidth(index, -5);
          }}
          className="p-1 hover:bg-[#FFE600] text-[#111111] transition cursor-pointer"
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
          className="p-1 hover:bg-[#FFE600] text-[#111111] transition cursor-pointer"
          title={`${leftTierName} 확대 / ${rightTierName} 축소`}
          aria-label={`${leftTierName} 확대 / ${rightTierName} 축소`}
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
