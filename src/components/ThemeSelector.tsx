import { useState, useRef, useEffect } from 'react';
import {
  Sun,
  Moon,
  Flower2,
  Waves,
  Leaf,
  Snowflake,
} from 'lucide-react';
import {
  useTheme,
  THEME_DEFINITIONS,
  ThemeMode,
} from '../context/ThemeContext';

const THEME_ICONS: Record<ThemeMode, typeof Sun> = {
  light: Sun,
  dark: Moon,
  spring: Flower2,
  summer: Waves,
  autumn: Leaf,
  winter: Snowflake,
};

const THEME_BUTTON_STYLES: Record<ThemeMode, { inactive: string; active: string }> = {
  light: {
    inactive: 'bg-[#FAF9F6] text-[#1B4332] border-[#CBD5E1] hover:border-[#1B4332]',
    active: 'bg-[#1B4332] text-[#FAF9F6] border-[#1B4332] ring-2 ring-[#1B4332]/25',
  },
  dark: {
    inactive: 'bg-[#09090B] text-[#FAFAFA] border-[#3F3F46] hover:border-[#FAFAFA]',
    active: 'bg-[#FAFAFA] text-[#09090B] border-[#FAFAFA] ring-2 ring-[#FAFAFA]/30',
  },
  spring: {
    inactive: 'bg-[#FDF8F8] text-[#BE185D] border-[#FBCFE8] hover:border-[#BE185D]',
    active: 'bg-[#BE185D] text-white border-[#BE185D] ring-2 ring-[#BE185D]/25',
  },
  summer: {
    inactive: 'bg-[#F4F9FA] text-[#0369A1] border-[#A5F3FC] hover:border-[#0369A1]',
    active: 'bg-[#0369A1] text-white border-[#0369A1] ring-2 ring-[#0369A1]/25',
  },
  autumn: {
    inactive: 'bg-[#FBF8F3] text-[#B45309] border-[#FDE68A] hover:border-[#B45309]',
    active: 'bg-[#B45309] text-white border-[#B45309] ring-2 ring-[#B45309]/25',
  },
  winter: {
    inactive: 'bg-[#F8FAFC] text-[#1E293B] border-[#CBD5E1] hover:border-[#BE123C]',
    active: 'bg-[#1E293B] text-white border-[#1E293B] ring-2 ring-[#BE123C]/35',
  },
};

interface ThemeSelectorProps {
  variant?: 'popover' | 'grid';
  size?: 'sm' | 'md';
  align?: 'left' | 'right';
  id?: string;
  onSelect?: () => void;
}

export function ThemeSelector({
  variant = 'popover',
  size = 'sm',
  align = 'right',
  id,
  onSelect,
}: ThemeSelectorProps) {
  const { theme, themeInfo, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== 'popover' || !isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [variant, isOpen]);

  const handleChoose = (mode: ThemeMode) => {
    setTheme(mode);
    setIsOpen(false);
    onSelect?.();
  };

  const ActiveIcon = THEME_ICONS[theme];

  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-label="테마 선택">
        {THEME_DEFINITIONS.map((def) => {
          const Icon = THEME_ICONS[def.id];
          const isActive = theme === def.id;
          const styleTokens = THEME_BUTTON_STYLES[def.id];
          const tooltip = `${def.label} · ${def.subtitle}`;

          return (
            <button
              key={def.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => handleChoose(def.id)}
              title={tooltip}
              aria-label={tooltip}
              className={`h-9 rounded-[4px] border transition cursor-pointer flex items-center justify-center ${
                isActive ? styleTokens.active : styleTokens.inactive
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  }

  const buttonDim = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const itemDim = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const iconDim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        id={id}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`${buttonDim} rounded-[4px] transition cursor-pointer flex items-center justify-center border shrink-0 ${
          isOpen
            ? 'bg-accent text-accent-ink border-accent'
            : 'bg-surface text-ink-secondary border-line-strong hover:border-accent hover:text-accent hover:bg-surface-hover dark:bg-elevated dark:hover:bg-surface-hover-strong'
        }`}
        title={`테마 변경 · 현재: ${themeInfo.label} (${themeInfo.subtitle})`}
        aria-label={`테마 변경 (현재: ${themeInfo.label})`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <ActiveIcon className={iconDim} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="테마 선택"
          className={`absolute top-full ${
            align === 'right' ? 'right-0' : 'left-0'
          } mt-1.5 p-1.5 flex flex-col gap-1.5 bg-surface border border-line-strong rounded-[6px] shadow-xl dark:shadow-none z-50`}
        >
          {THEME_DEFINITIONS.map((def) => {
            const Icon = THEME_ICONS[def.id];
            const isActive = theme === def.id;
            const styleTokens = THEME_BUTTON_STYLES[def.id];
            const tooltip = `${def.label} · ${def.subtitle}`;

            return (
              <button
                key={def.id}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => handleChoose(def.id)}
                title={tooltip}
                aria-label={tooltip}
                className={`${itemDim} rounded-[4px] border transition cursor-pointer flex items-center justify-center shrink-0 ${
                  isActive ? styleTokens.active : styleTokens.inactive
                }`}
              >
                <Icon className={iconDim} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
