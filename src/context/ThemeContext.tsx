import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type ThemeMode = 'light' | 'dark' | 'spring' | 'summer' | 'autumn' | 'winter';

export interface ThemeDefinition {
  id: ThemeMode;
  label: string;
  englishLabel: string;
  subtitle: string;
  isDark: boolean;
  metaThemeColor: string;
  swatches: {
    canvas: string;
    surface: string;
    accent: string;
    secondary: string;
    border: string;
    ink: string;
  };
}

export const THEME_DEFINITIONS: readonly ThemeDefinition[] = [
  {
    id: 'light',
    label: '기본 라이트',
    englishLabel: 'Light Workspace',
    subtitle: '알라바스터 · 포레스트 그린',
    isDark: false,
    metaThemeColor: '#FAF9F6',
    swatches: {
      canvas: '#FAF9F6',
      surface: '#FFFFFF',
      accent: '#1B4332',
      secondary: '#B45309',
      border: '#CBD5E1',
      ink: '#0F172A',
    },
  },
  {
    id: 'dark',
    label: '블랙 & 화이트 다크',
    englishLabel: 'Monochrome Dark',
    subtitle: '옵시디언 블랙 · 퓨어 화이트',
    isDark: true,
    metaThemeColor: '#09090B',
    swatches: {
      canvas: '#09090B',
      surface: '#121215',
      accent: '#FFFFFF',
      secondary: '#A1A1AA',
      border: '#27272A',
      ink: '#FAFAFA',
    },
  },
  {
    id: 'spring',
    label: '봄 · 벚꽃',
    englishLabel: 'Korean Spring',
    subtitle: '진달래 로즈 · 새싹 그린',
    isDark: false,
    metaThemeColor: '#FDF8F8',
    swatches: {
      canvas: '#FDF8F8',
      surface: '#FFFFFF',
      accent: '#BE185D',
      secondary: '#4D7C0F',
      border: '#FCE7F3',
      ink: '#1F172A',
    },
  },
  {
    id: 'summer',
    label: '여름 · 동해',
    englishLabel: 'Korean Summer',
    subtitle: '동해 딥블루 · 청자 틸',
    isDark: false,
    metaThemeColor: '#F4F9FA',
    swatches: {
      canvas: '#F4F9FA',
      surface: '#FFFFFF',
      accent: '#0369A1',
      secondary: '#0F766E',
      border: '#CFFAFE',
      ink: '#0F172A',
    },
  },
  {
    id: 'autumn',
    label: '가을 · 단풍',
    englishLabel: 'Korean Autumn',
    subtitle: '단풍 오커 · 홍시 테라코타',
    isDark: false,
    metaThemeColor: '#FBF8F3',
    swatches: {
      canvas: '#FBF8F3',
      surface: '#FFFFFF',
      accent: '#B45309',
      secondary: '#9A3412',
      border: '#FDE68A',
      ink: '#1C1917',
    },
  },
  {
    id: 'winter',
    label: '겨울 · 설원',
    englishLabel: 'Korean Winter',
    subtitle: '전통 먹빛 · 동백 카멜리아',
    isDark: false,
    metaThemeColor: '#F8FAFC',
    swatches: {
      canvas: '#F8FAFC',
      surface: '#FFFFFF',
      accent: '#1E293B',
      secondary: '#BE123C',
      border: '#E2E8F0',
      ink: '#0F172A',
    },
  },
] as const;

const VALID_THEME_MODES = new Set<ThemeMode>(THEME_DEFINITIONS.map((t) => t.id));

interface ThemeContextValue {
  theme: ThemeMode;
  themeInfo: ThemeDefinition;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  cycleTheme: () => void;
}

const STORAGE_KEY = 'vita_theme_mode';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function getThemeDefinition(mode: ThemeMode): ThemeDefinition {
  return THEME_DEFINITIONS.find((t) => t.id === mode) || THEME_DEFINITIONS[0];
}

function applyThemeToDOM(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const def = getThemeDefinition(mode);
  const isDark = def.isDark;

  root.setAttribute('data-theme', mode);
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', def.metaThemeColor);
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      if (saved && VALID_THEME_MODES.has(saved)) {
        return saved;
      }
    } catch {
      // ignore storage access issues
    }
    return 'light';
  });

  useEffect(() => {
    applyThemeToDOM(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage access issues
    }
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    if (VALID_THEME_MODES.has(mode)) {
      setThemeState(mode);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeState((prev) => {
      const idx = THEME_DEFINITIONS.findIndex((t) => t.id === prev);
      const nextIdx = (idx + 1) % THEME_DEFINITIONS.length;
      return THEME_DEFINITIONS[nextIdx].id;
    });
  }, []);

  const themeInfo = getThemeDefinition(theme);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeInfo,
        isDark: themeInfo.isDark,
        setTheme,
        toggleTheme,
        cycleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
