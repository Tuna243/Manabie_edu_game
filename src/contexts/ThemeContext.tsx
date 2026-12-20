"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_HUB_CONFIG,
  fetchHubConfig,
  HubConfig,
  saveHubConfig,
} from "@/lib/site-settings";
import {
  detectSeasonThemeByDate,
  SEASONAL_THEMES,
  SeasonalThemeId,
  SeasonalThemeMeta,
} from "@/types/theme";

interface ThemeContextValue {
  config: HubConfig;
  activeThemeId: SeasonalThemeId;
  theme: SeasonalThemeMeta;
  isLoaded: boolean;
  source: "supabase" | "fallback";
  refreshConfig: () => Promise<void>;
  updateConfig: (
    next: Partial<HubConfig>
  ) => Promise<{ ok: boolean; source: "supabase" | "fallback"; error?: string }>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<HubConfig>(DEFAULT_HUB_CONFIG);
  const [source, setSource] = useState<"supabase" | "fallback">("fallback");
  const [isLoaded, setIsLoaded] = useState(false);

  const loadConfig = useCallback(async () => {
    const res = await fetchHubConfig();
    setConfig(res.config);
    setSource(res.source);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const activeThemeId: SeasonalThemeId = useMemo(() => {
    if (config.auto_detect_season) {
      return detectSeasonThemeByDate();
    }
    return config.active_theme;
  }, [config.active_theme, config.auto_detect_season]);

  const theme = useMemo(() => SEASONAL_THEMES[activeThemeId], [activeThemeId]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.backgroundImage = theme.pageBgGradient;
    document.documentElement.style.setProperty("--theme-primary", theme.primaryColor);
    document.documentElement.style.setProperty("--theme-secondary", theme.secondaryColor);
  }, [theme]);

  const updateConfig = useCallback(async (next: Partial<HubConfig>) => {
    const res = await saveHubConfig(next);
    setConfig(res.config);
    setSource(res.source);
    return { ok: !res.error, source: res.source, error: res.error };
  }, []);

  const value = useMemo(
    () => ({
      config,
      activeThemeId,
      theme,
      isLoaded,
      source,
      refreshConfig: loadConfig,
      updateConfig,
    }),
    [config, activeThemeId, theme, isLoaded, source, loadConfig, updateConfig]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useHubTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useHubTheme must be used inside ThemeProvider");
  }
  return ctx;
}
