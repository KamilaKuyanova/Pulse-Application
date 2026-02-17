import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";

const PRO_STORAGE_KEY = "pulse_is_pro";

interface ProContextValue {
  isPro: boolean;
  setPro: (value: boolean) => void;
}

const ProContext = createContext<ProContextValue | null>(null);

export function ProProvider({ children }: { children: ReactNode }) {
  const [isPro, setProState] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(PRO_STORAGE_KEY);
      return stored === "true";
    } catch {
      return false;
    }
  });

  const setPro = useCallback((value: boolean) => {
    setProState(value);
    try {
      localStorage.setItem(PRO_STORAGE_KEY, String(value));
    } catch {
      // ignore
    }
  }, []);

  return (
    <ProContext.Provider value={{ isPro, setPro }}>
      {children}
    </ProContext.Provider>
  );
}

export function usePro(): ProContextValue {
  const ctx = useContext(ProContext);
  if (!ctx) {
    return {
      isPro: false,
      setPro: () => {},
    };
  }
  return ctx;
}
