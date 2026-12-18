import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type TextScaleOption = 'sm' | 'md' | 'lg';
export type ThemeOption = 'dark' | 'light';

export interface AccessibilityPreferences {
  textScale: TextScaleOption;
  highContrast: boolean;
  dyslexicFont: boolean;
  pauseAnimations: boolean;
  reduceMotion: boolean;
  underlineLinks: boolean;
  theme: ThemeOption;
}

interface StoredPreferences extends Partial<AccessibilityPreferences> {
  hasExplicitTheme?: boolean;
  hasExplicitMotion?: boolean;
}

interface AccessibilityContextValue {
  prefs: AccessibilityPreferences;
  isMotionDisabled: boolean;
  setTextScale: (scale: TextScaleOption) => void;
  toggleHighContrast: () => void;
  toggleDyslexicFont: () => void;
  togglePauseAnimations: () => void;
  toggleReduceMotion: () => void;
  toggleUnderlineLinks: () => void;
  setTheme: (theme: ThemeOption) => void;
  activateSimpleMode: () => void;
  resetPreferences: () => void;
}

const STORAGE_KEY = 'access-a11y-preferences-v1';

const TEXT_SCALE_MAP: Record<TextScaleOption, string> = {
  sm: '0.9',
  md: '1',
  lg: '1.18',
};

function getSystemDefaults(): AccessibilityPreferences {
  if (typeof window === 'undefined') {
    return {
      textScale: 'md',
      highContrast: false,
      dyslexicFont: false,
      pauseAnimations: false,
      reduceMotion: false,
      underlineLinks: false,
      theme: 'light',
    };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefersMoreContrast = window.matchMedia('(prefers-contrast: more)').matches;

  return {
    textScale: 'md',
    highContrast: prefersMoreContrast,
    dyslexicFont: false,
    pauseAnimations: prefersReducedMotion,
    reduceMotion: prefersReducedMotion,
    underlineLinks: false,
    theme: 'light',
  };
}

function loadInitialState(): {
  prefs: AccessibilityPreferences;
  hasExplicitTheme: boolean;
  hasExplicitMotion: boolean;
} {
  const defaults = getSystemDefaults();
  if (typeof window === 'undefined') {
    return { prefs: defaults, hasExplicitTheme: false, hasExplicitMotion: false };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { prefs: defaults, hasExplicitTheme: false, hasExplicitMotion: false };
    }
    const parsed = JSON.parse(raw) as StoredPreferences;
    return {
      prefs: {
        textScale: parsed.textScale ?? defaults.textScale,
        highContrast: parsed.highContrast ?? defaults.highContrast,
        dyslexicFont: parsed.dyslexicFont ?? defaults.dyslexicFont,
        pauseAnimations: parsed.pauseAnimations ?? defaults.pauseAnimations,
        reduceMotion: parsed.reduceMotion ?? defaults.reduceMotion,
        underlineLinks: parsed.underlineLinks ?? defaults.underlineLinks,
        theme: parsed.theme ?? defaults.theme,
      },
      hasExplicitTheme: Boolean(parsed.hasExplicitTheme),
      hasExplicitMotion: Boolean(parsed.hasExplicitMotion),
    };
  } catch {
    return { prefs: defaults, hasExplicitTheme: false, hasExplicitMotion: false };
  }
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState(loadInitialState);
  const [prefs, setPrefs] = useState<AccessibilityPreferences>(initial.prefs);
  const [hasExplicitTheme, setHasExplicitTheme] = useState(initial.hasExplicitTheme);
  const [hasExplicitMotion, setHasExplicitMotion] = useState(initial.hasExplicitMotion);

  // Sync attributes onto <html> so CSS tokens respond immediately
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-scale', TEXT_SCALE_MAP[prefs.textScale]);
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-contrast', prefs.highContrast ? 'high' : 'normal');
    root.setAttribute('data-dyslexic', prefs.dyslexicFont ? 'true' : 'false');
    root.setAttribute('data-pause-animations', prefs.pauseAnimations ? 'true' : 'false');
    root.setAttribute('data-reduce-motion', prefs.reduceMotion ? 'true' : 'false');
    root.setAttribute('data-underline-links', prefs.underlineLinks ? 'true' : 'false');

    try {
      const toStore: StoredPreferences = {
        ...prefs,
        hasExplicitTheme,
        hasExplicitMotion,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [prefs, hasExplicitTheme, hasExplicitMotion]);

  // Listen for OS preference changes when the user hasn't set an explicit override
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const themeQuery = window.matchMedia('(prefers-color-scheme: light)');

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (!hasExplicitMotion) {
        setPrefs((prev) => ({
          ...prev,
          reduceMotion: e.matches,
          pauseAnimations: e.matches,
        }));
      }
    };

    const onThemeChange = (e: MediaQueryListEvent) => {
      if (!hasExplicitTheme) {
        setPrefs((prev) => ({
          ...prev,
          theme: e.matches ? 'light' : 'dark',
        }));
      }
    };

    motionQuery.addEventListener('change', onMotionChange);
    themeQuery.addEventListener('change', onThemeChange);
    return () => {
      motionQuery.removeEventListener('change', onMotionChange);
      themeQuery.removeEventListener('change', onThemeChange);
    };
  }, [hasExplicitMotion, hasExplicitTheme]);

  const setTextScale = useCallback((textScale: TextScaleOption) => {
    setPrefs((p) => ({ ...p, textScale }));
  }, []);

  const toggleHighContrast = useCallback(() => {
    setPrefs((p) => ({ ...p, highContrast: !p.highContrast }));
  }, []);

  const toggleDyslexicFont = useCallback(() => {
    setPrefs((p) => ({ ...p, dyslexicFont: !p.dyslexicFont }));
  }, []);

  const togglePauseAnimations = useCallback(() => {
    setHasExplicitMotion(true);
    setPrefs((p) => ({ ...p, pauseAnimations: !p.pauseAnimations }));
  }, []);

  const toggleReduceMotion = useCallback(() => {
    setHasExplicitMotion(true);
    setPrefs((p) => ({ ...p, reduceMotion: !p.reduceMotion }));
  }, []);

  const toggleUnderlineLinks = useCallback(() => {
    setPrefs((p) => ({ ...p, underlineLinks: !p.underlineLinks }));
  }, []);

  const setTheme = useCallback((theme: ThemeOption) => {
    setHasExplicitTheme(true);
    setPrefs((p) => ({ ...p, theme }));
  }, []);

  const activateSimpleMode = useCallback(() => {
    setHasExplicitMotion(true);
    setPrefs((p) => ({
      ...p,
      reduceMotion: true,
      pauseAnimations: true,
    }));
  }, []);

  const resetPreferences = useCallback(() => {
    const defaults = getSystemDefaults();
    setHasExplicitTheme(false);
    setHasExplicitMotion(false);
    setPrefs(defaults);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const isMotionDisabled = prefs.reduceMotion || prefs.pauseAnimations;

  return (
    <AccessibilityContext.Provider
      value={{
        prefs,
        isMotionDisabled,
        setTextScale,
        toggleHighContrast,
        toggleDyslexicFont,
        togglePauseAnimations,
        toggleReduceMotion,
        toggleUnderlineLinks,
        setTheme,
        activateSimpleMode,
        resetPreferences,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return ctx;
}
