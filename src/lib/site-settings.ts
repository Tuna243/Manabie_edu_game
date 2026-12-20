import { getSupabaseClient } from "@/lib/supabase";
import { isValidThemeId, SeasonalThemeId } from "@/types/theme";

export interface HubConfig {
  hub_title: string;
  hub_subtitle: string;
  allow_public_submissions: boolean;
  active_theme: SeasonalThemeId;
  auto_detect_season: boolean;
  effects_enabled: boolean;
  custom_greeting: string;
  virtual_gallery_url: string;
  virtual_gallery_label: string;
}

export const DEFAULT_HUB_CONFIG: HubConfig = {
  hub_title: "Manabie Edu Game Hub",
  hub_subtitle: "Kho sản phẩm trò chơi giáo dục tương tác & AR của Manabie",
  allow_public_submissions: true,
  active_theme: "christmas",
  auto_detect_season: false,
  effects_enabled: true,
  custom_greeting: "",
  virtual_gallery_url: "https://virtual-gallery-five.vercel.app/",
  virtual_gallery_label: "Triển lãm số AI",
};

const LOCAL_CONFIG_KEY = "manabie_edu_hub_config_v1";

function normalizeConfig(raw: unknown): HubConfig {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_HUB_CONFIG };
  const obj = raw as Record<string, unknown>;
  return {
    hub_title:
      typeof obj.hub_title === "string" && obj.hub_title.trim()
        ? obj.hub_title
        : DEFAULT_HUB_CONFIG.hub_title,
    hub_subtitle:
      typeof obj.hub_subtitle === "string" && obj.hub_subtitle.trim()
        ? obj.hub_subtitle
        : DEFAULT_HUB_CONFIG.hub_subtitle,
    allow_public_submissions:
      typeof obj.allow_public_submissions === "boolean"
        ? obj.allow_public_submissions
        : DEFAULT_HUB_CONFIG.allow_public_submissions,
    active_theme: isValidThemeId(obj.active_theme)
      ? obj.active_theme
      : DEFAULT_HUB_CONFIG.active_theme,
    auto_detect_season:
      typeof obj.auto_detect_season === "boolean"
        ? obj.auto_detect_season
        : DEFAULT_HUB_CONFIG.auto_detect_season,
    effects_enabled:
      typeof obj.effects_enabled === "boolean"
        ? obj.effects_enabled
        : DEFAULT_HUB_CONFIG.effects_enabled,
    custom_greeting: typeof obj.custom_greeting === "string" ? obj.custom_greeting : "",
    virtual_gallery_url:
      typeof obj.virtual_gallery_url === "string" ? obj.virtual_gallery_url.trim() : "",
    virtual_gallery_label:
      typeof obj.virtual_gallery_label === "string" && obj.virtual_gallery_label.trim()
        ? obj.virtual_gallery_label
        : DEFAULT_HUB_CONFIG.virtual_gallery_label,
  };
}

function readLocalConfig(): HubConfig {
  if (typeof window === "undefined") return { ...DEFAULT_HUB_CONFIG };
  try {
    const raw = window.localStorage.getItem(LOCAL_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_HUB_CONFIG };
    return normalizeConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_HUB_CONFIG };
  }
}

function writeLocalConfig(config: HubConfig) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore storage quota
  }
}

export async function fetchHubConfig(): Promise<{
  config: HubConfig;
  source: "supabase" | "fallback";
}> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("setting_value")
        .eq("setting_key", "hub_config")
        .single();

      if (!error && data?.setting_value) {
        const merged = normalizeConfig(data.setting_value);
        writeLocalConfig(merged);
        return { config: merged, source: "supabase" };
      }
    } catch {
      // fall through
    }
  }
  return { config: readLocalConfig(), source: "fallback" };
}

export async function saveHubConfig(
  next: Partial<HubConfig>
): Promise<{ config: HubConfig; source: "supabase" | "fallback"; error?: string }> {
  const current = readLocalConfig();
  const merged = normalizeConfig({ ...current, ...next });
  writeLocalConfig(merged);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("site_settings").upsert(
        {
          setting_key: "hub_config",
          setting_value: merged,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "setting_key" }
      );
      if (!error) {
        return { config: merged, source: "supabase" };
      }
      return { config: merged, source: "fallback", error: error.message };
    } catch (err) {
      return {
        config: merged,
        source: "fallback",
        error: err instanceof Error ? err.message : "Failed to save to Supabase",
      };
    }
  }

  return { config: merged, source: "fallback" };
}
