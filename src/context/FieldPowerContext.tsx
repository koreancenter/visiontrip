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
}

const DATA_SAVER_STORAGE_KEY = 'vita_data_saver_mode';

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
    }),
    [
      effectiveType,
      browserSaveData,
      isSlowNetwork,
      dataSaverPreference,
      isDataSaverActive,
      setDataSaverPreference,
      cycleDataSaverPreference,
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
