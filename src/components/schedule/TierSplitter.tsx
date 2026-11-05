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
      <div className="absolute inset-y-0 w-0.5 bg-[#23262F] group-hover:bg-[#353A47] group-active:bg-[#ECEEF2] transition-colors" />

      {/* Grip Indicator Handle */}
      <div className="z-20 w-4 h-8 rounded-full bg-[#1C1E24] border border-[#23262F] shadow-sm flex items-center justify-center text-[#9BA1AE] group-hover:text-[#ECEEF2] group-hover:border-[#353A47] transition-all pointer-events-none">
        <GripVertical className="w-3 h-3" />
      </div>

      {/* Hover Floating Mini Quick Action Pills (+ / -) */}
      <div className="absolute top-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1 pointer-events-auto bg-[#1C1E24]/95 backdrop-blur-xs p-0.5 rounded-md border border-[#23262F] shadow-md">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdjustWidth(index, -5);
          }}
          className="p-1 rounded hover:bg-[#252831] text-[#9BA1AE] hover:text-[#ECEEF2] transition"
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
          className="p-1 rounded hover:bg-[#252831] text-[#9BA1AE] hover:text-[#ECEEF2] transition"
          title={`${leftTierName} 확대 / ${rightTierName} 축소`}
          aria-label={`${leftTierName} 확대 / ${rightTierName} 축소`}
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
