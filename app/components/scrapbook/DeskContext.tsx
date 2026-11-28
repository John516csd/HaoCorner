"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type DeskTheme = "day" | "night";

export type DeskStamp = {
  id: string;
  presetId: string;
  xPercent: number;
  y: number;
  rotation: number;
  scale: number;
};

export const MAX_DESK_STAMPS = 32;

const DESK_THEME_STORAGE_KEY = "haocorner-desk-theme";
const DESK_SOUND_STORAGE_KEY = "haocorner-desk-sound";
const DESK_STAMPS_STORAGE_KEY = "haocorner-desk-stamps";

function isDeskTheme(value: string | null): value is DeskTheme {
  return value === "day" || value === "night";
}

function isValidDeskStamp(value: unknown): value is DeskStamp {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.presetId === "string" &&
    typeof candidate.xPercent === "number" &&
    Number.isFinite(candidate.xPercent) &&
    typeof candidate.y === "number" &&
    Number.isFinite(candidate.y) &&
    typeof candidate.rotation === "number" &&
    Number.isFinite(candidate.rotation) &&
    typeof candidate.scale === "number" &&
    Number.isFinite(candidate.scale)
  );
}

function parseSavedStamps(raw: string | null): DeskStamp[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidDeskStamp).slice(-MAX_DESK_STAMPS);
  } catch {
    return [];
  }
}

function persistStamps(stamps: DeskStamp[]) {
  try {
    localStorage.setItem(DESK_STAMPS_STORAGE_KEY, JSON.stringify(stamps));
  } catch {
    // Ignore storage write errors
  }
}

type DeskThemeContextValue = {
  theme: DeskTheme;
  setTheme: (next: DeskTheme) => void;
  toggleTheme: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
};

type DeskResetContextValue = {
  resetVersion: number;
  reportMoved: () => void;
  resetDesk: () => void;
};

type DeskContextValue = DeskThemeContextValue &
  DeskResetContextValue & {
    movedCount: number;
    stampMode: boolean;
    setStampMode: (active: boolean) => void;
    activeStampId: string;
    setActiveStampId: (id: string) => void;
    stamps: DeskStamp[];
    addStamp: (stamp: Omit<DeskStamp, "id">) => void;
    undoStamp: () => void;
    clearStamps: () => void;
  };

const DeskThemeContext = createContext<DeskThemeContextValue | null>(null);
const DeskResetContext = createContext<DeskResetContextValue | null>(null);
const DeskContext = createContext<DeskContextValue | null>(null);

export function DeskProvider({ children }: { children: React.ReactNode }) {
  const [theme, updateTheme] = useState<DeskTheme>("day");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [movedCount, setMovedCount] = useState(0);
  const [resetVersion, setResetVersion] = useState(0);
  const [stampMode, setStampMode] = useState(false);
  const [activeStampId, setActiveStampId] = useState("approved");
  const [stamps, setStamps] = useState<DeskStamp[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(DESK_THEME_STORAGE_KEY);
      if (isDeskTheme(savedTheme)) {
        updateTheme(savedTheme);
      }

      const savedSound = localStorage.getItem(DESK_SOUND_STORAGE_KEY);
      if (savedSound === "false") {
        setSoundEnabled(false);
      }

      const savedStamps = parseSavedStamps(
        localStorage.getItem(DESK_STAMPS_STORAGE_KEY)
      );
      if (savedStamps.length > 0) {
        setStamps(savedStamps);
      }
    } catch {
      // Storage unavailable; keep defaults
    }

    const syncAcrossTabs = (event: StorageEvent) => {
      if (event.key === DESK_THEME_STORAGE_KEY) {
        updateTheme(isDeskTheme(event.newValue) ? event.newValue : "day");
      } else if (event.key === DESK_SOUND_STORAGE_KEY) {
        setSoundEnabled(event.newValue !== "false");
      } else if (event.key === DESK_STAMPS_STORAGE_KEY) {
        setStamps(parseSavedStamps(event.newValue));
      }
    };

    window.addEventListener("storage", syncAcrossTabs);
    return () => window.removeEventListener("storage", syncAcrossTabs);
  }, []);

  const setTheme = useCallback((next: DeskTheme) => {
    updateTheme(next);
    try {
      localStorage.setItem(DESK_THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    updateTheme((prev) => {
      const next: DeskTheme = prev === "day" ? "night" : "day";
      try {
        localStorage.setItem(DESK_THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(DESK_SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const reportMoved = useCallback(() => {
    setMovedCount((count) => (count > 0 ? count : 1));
  }, []);

  const clearStamps = useCallback(() => {
    setStamps([]);
    persistStamps([]);
  }, []);

  const resetDesk = useCallback(() => {
    setResetVersion((v) => v + 1);
    setMovedCount(0);
    setStampMode(false);
    setStamps([]);
    persistStamps([]);
  }, []);

  const addStamp = useCallback((stamp: Omit<DeskStamp, "id">) => {
    const id = `stamp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setStamps((prev) => {
      const next = [...prev, { ...stamp, id }].slice(-MAX_DESK_STAMPS);
      persistStamps(next);
      return next;
    });
  }, []);

  const undoStamp = useCallback(() => {
    setStamps((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.slice(0, -1);
      persistStamps(next);
      return next;
    });
  }, []);

  const themeValue = useMemo<DeskThemeContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      soundEnabled,
      toggleSound,
    }),
    [theme, setTheme, toggleTheme, soundEnabled, toggleSound]
  );

  const resetValue = useMemo<DeskResetContextValue>(
    () => ({
      resetVersion,
      reportMoved,
      resetDesk,
    }),
    [resetVersion, reportMoved, resetDesk]
  );

  const value = useMemo<DeskContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      soundEnabled,
      toggleSound,
      movedCount,
      reportMoved,
      resetVersion,
      resetDesk,
      stampMode,
      setStampMode,
      activeStampId,
      setActiveStampId,
      stamps,
      addStamp,
      undoStamp,
      clearStamps,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      soundEnabled,
      toggleSound,
      movedCount,
      reportMoved,
      resetVersion,
      resetDesk,
      stampMode,
      activeStampId,
      stamps,
      addStamp,
      undoStamp,
      clearStamps,
    ]
  );

  return (
    <DeskThemeContext.Provider value={themeValue}>
      <DeskResetContext.Provider value={resetValue}>
        <DeskContext.Provider value={value}>{children}</DeskContext.Provider>
      </DeskResetContext.Provider>
    </DeskThemeContext.Provider>
  );
}

export function useDeskTheme() {
  const ctx = useContext(DeskThemeContext);
  if (!ctx) {
    throw new Error("useDeskTheme must be used within a DeskProvider");
  }
  return ctx;
}

export function useOptionalDeskTheme() {
  return useContext(DeskThemeContext);
}

export function useOptionalDeskReset() {
  return useContext(DeskResetContext);
}

export function useDesk() {
  const ctx = useContext(DeskContext);
  if (!ctx) {
    throw new Error("useDesk must be used within a DeskProvider");
  }
  return ctx;
}

export function useOptionalDesk() {
  return useContext(DeskContext);
}
