import { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';

export type NetworkEffectiveType = 'slow-2g' | '2g' | '3g' | '4g' | 'unknown';
export type DataSaverPreference = 'auto' | 'on' | 'off';

interface NetworkInformationLike {
  effectiveType?: string;
  saveData?: boolean;
  addEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
  removeEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
}

interface FieldPowerContextValue {
  effectiveType: NetworkEffectiveType;
  browserSaveData: boolean;
  isSlowNetwork: boolean;
  dataSaverPreference: DataSaverPreference;
  isDataSaverActive: boolean;
  setDataSaverPreference: (pref: DataSaverPreference) => void;
  cycleDataSaverPreference: () => void;
  isOledDark: boolean;
  setIsOledDark: (enabled: boolean) => void;
  toggleOledDark: () => void;
}

const DATA_SAVER_STORAGE_KEY = 'vita_data_saver_mode';
const OLED_DARK_STORAGE_KEY = 'vita_oled_battery_saver';

const FieldPowerContext = createContext<FieldPowerContextValue | null>(null);

function getConnectionInfo(): NetworkInformationLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
  };
  return nav.connection || nav.mozConnection || nav.webkitConnection || null;
}

function normalizeEffectiveType(raw?: string): NetworkEffectiveType {
  if (raw === 'slow-2g' || raw === '2g' || raw === '3g' || raw === '4g') {
    return raw;
  }
  return 'unknown';
}

export function FieldPowerProvider({ children }: { children: ReactNode }) {
  const [effectiveType, setEffectiveType] = useState<NetworkEffectiveType>(() => {
    const conn = getConnectionInfo();
    return normalizeEffectiveType(conn?.effectiveType);
  });

  const [browserSaveData, setBrowserSaveData] = useState<boolean>(() => {
    const conn = getConnectionInfo();
    return Boolean(conn?.saveData);
  });

  const [dataSaverPreference, setDataSaverPreferenceState] = useState<DataSaverPreference>(() => {
    if (typeof window === 'undefined') return 'auto';
    const saved = localStorage.getItem(DATA_SAVER_STORAGE_KEY);
    if (saved === 'auto' || saved === 'on' || saved === 'off') return saved;
    return 'auto';
  });

  const [isOledDark, setIsOledDarkState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(OLED_DARK_STORAGE_KEY) === 'true';
  });

  // Listen to Network Information API changes (2G/3G/4G/Save-Data)
  useEffect(() => {
    const conn = getConnectionInfo();
    if (!conn) return;

    const handleChange = () => {
      setEffectiveType(normalizeEffectiveType(conn.effectiveType));
      setBrowserSaveData(Boolean(conn.saveData));
    };

    handleChange();
    conn.addEventListener?.('change', handleChange);
    return () => {
      conn.removeEventListener?.('change', handleChange);
    };
  }, []);

  // Sync optional ultra-low-power OLED battery saver root class (#0A0A09)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('oled-battery-saver', isOledDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isOledDark ? '#0A0A09' : '#141413');
    }
  }, [isOledDark]);

  const setDataSaverPreference = useCallback((pref: DataSaverPreference) => {
    setDataSaverPreferenceState(pref);
    if (typeof window !== 'undefined') {
      localStorage.setItem(DATA_SAVER_STORAGE_KEY, pref);
    }
  }, []);

  const cycleDataSaverPreference = useCallback(() => {
    setDataSaverPreferenceState((prev) => {
      const next: DataSaverPreference = prev === 'auto' ? 'on' : prev === 'on' ? 'off' : 'auto';
      if (typeof window !== 'undefined') {
        localStorage.setItem(DATA_SAVER_STORAGE_KEY, next);
      }
      return next;
    });
  }, []);

  const setIsOledDark = useCallback((enabled: boolean) => {
    setIsOledDarkState(enabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem(OLED_DARK_STORAGE_KEY, String(enabled));
    }
  }, []);

  const toggleOledDark = useCallback(() => {
    setIsOledDark(!isOledDark);
  }, [isOledDark, setIsOledDark]);

  const isSlowNetwork = useMemo(
    () =>
      browserSaveData ||
      effectiveType === 'slow-2g' ||
      effectiveType === '2g' ||
      effectiveType === '3g',
    [browserSaveData, effectiveType]
  );

  const isDataSaverActive = useMemo(() => {
    if (dataSaverPreference === 'on') return true;
    if (dataSaverPreference === 'off') return false;
    return isSlowNetwork;
  }, [dataSaverPreference, isSlowNetwork]);

  const value = useMemo<FieldPowerContextValue>(
    () => ({
      effectiveType,
      browserSaveData,
      isSlowNetwork,
      dataSaverPreference,
      isDataSaverActive,
      setDataSaverPreference,
      cycleDataSaverPreference,
      isOledDark,
      setIsOledDark,
      toggleOledDark,
    }),
    [
      effectiveType,
      browserSaveData,
      isSlowNetwork,
      dataSaverPreference,
      isDataSaverActive,
      setDataSaverPreference,
      cycleDataSaverPreference,
      isOledDark,
      setIsOledDark,
      toggleOledDark,
    ]
  );

  return <FieldPowerContext.Provider value={value}>{children}</FieldPowerContext.Provider>;
}

export function useFieldPower(): FieldPowerContextValue {
  const ctx = useContext(FieldPowerContext);
  if (!ctx) {
    throw new Error('useFieldPower must be used within a FieldPowerProvider');
  }
  return ctx;
}
