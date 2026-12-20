"use client";

import { useEffect, useState } from "react";
import {
  CalendarClock,
  Check,
  ExternalLink,
  Loader2,
  Palette,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { SeasonalBanner } from "@/components/theme/SeasonalBanner";
import { useHubTheme } from "@/contexts/ThemeContext";
import {
  detectSeasonThemeByDate,
  SEASONAL_THEMES,
  SeasonalThemeId,
  THEME_GROUP_LABELS,
  THEME_LIST,
  ThemeGroup,
} from "@/types/theme";
import { cn } from "@/lib/utils";

const GROUPS: ThemeGroup[] = ["classic", "vietnam", "world"];

export default function AdminAppearancePage() {
  const { config, updateConfig, source } = useHubTheme();

  const [selectedTheme, setSelectedTheme] = useState<SeasonalThemeId>(config.active_theme);
  const [autoDetect, setAutoDetect] = useState(config.auto_detect_season);
  const [effectsEnabled, setEffectsEnabled] = useState(config.effects_enabled);
  const [customGreeting, setCustomGreeting] = useState(config.custom_greeting);
  const [virtualGalleryUrl, setVirtualGalleryUrl] = useState(config.virtual_gallery_url);
  const [virtualGalleryLabel, setVirtualGalleryLabel] = useState(
    config.virtual_gallery_label || "Triển lãm số AI"
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelectedTheme(config.active_theme);
    setAutoDetect(config.auto_detect_season);
    setEffectsEnabled(config.effects_enabled);
    setCustomGreeting(config.custom_greeting);
    setVirtualGalleryUrl(config.virtual_gallery_url);
    setVirtualGalleryLabel(config.virtual_gallery_label || "Triển lãm số AI");
  }, [config]);

  const effectivePreviewTheme: SeasonalThemeId = autoDetect
    ? detectSeasonThemeByDate()
    : selectedTheme;

  const handleSave = async () => {
    setSaving(true);
    const res = await updateConfig({
      active_theme: selectedTheme,
      auto_detect_season: autoDetect,
      effects_enabled: effectsEnabled,
      custom_greeting: customGreeting.trim(),
      virtual_gallery_url: virtualGalleryUrl.trim(),
      virtual_gallery_label: virtualGalleryLabel.trim() || "Triển lãm số AI",
    });
    setSaving(false);

    if (res.source === "supabase" && res.ok) {
      toast.success("Đã lưu giao diện & đồng bộ Supabase cho toàn bộ người dùng!");
    } else if (res.error) {
      toast.warning(`Đã lưu cục bộ (Supabase báo lỗi: ${res.error})`);
    } else {
      toast.success("Đã cập nhật giao diện lễ hội!");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink flex items-center gap-2.5">
            <Palette className="h-7 w-7 text-manabie-blue" />
            Giao diện theo mùa lễ hội
          </h1>
          <p className="mt-1 text-sm text-manabie-muted">
            Tùy chỉnh phong cách trang chủ theo các dịp lễ Việt Nam &amp; Thế giới và gắn đường
            dẫn Triển lãm số AI (Virtual Gallery).
          </p>
        </div>

        <button onClick={handleSave} disabled={saving} className="manabie-btn-primary shrink-0">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Lưu &amp; Áp dụng toàn trang
        </button>
      </div>

      {/* Live Preview */}
      <div className="manabie-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-manabie-ink">
            <Sparkles className="h-4 w-4 text-manabie-orange" />
            Xem trước trực tiếp:{" "}
            <span className="text-manabie-blue">
              {SEASONAL_THEMES[effectivePreviewTheme].emoji}{" "}
              {SEASONAL_THEMES[effectivePreviewTheme].name}
            </span>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-manabie-muted">
            Nguồn lưu: {source === "supabase" ? "Supabase Live" : "Local"}
          </span>
        </div>

        <SeasonalBanner
          preview
          overrideThemeId={effectivePreviewTheme}
          overrideGreeting={customGreeting}
          overrideEffects={effectsEnabled}
        />
      </div>

      {/* Quick Toggles & Greeting */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="manabie-card p-6 space-y-4">
          <h2 className="text-base font-extrabold text-manabie-ink">Cài đặt hiển thị &amp; Lời chúc</h2>

          <label className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-manabie-ink flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-manabie-orange" />
                Bật hiệu ứng rơi &amp; chuyển động
              </p>
              <p className="text-xs text-manabie-muted">
                Tuyết rơi, hoa đào, lá phong, sao lấp lánh, đèn nhấp nháy...
              </p>
            </div>
            <input
              type="checkbox"
              checked={effectsEnabled}
              onChange={(e) => setEffectsEnabled(e.target.checked)}
              className="h-5 w-5 accent-manabie-blue shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-manabie-ink flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4 text-manabie-blue" />
                Tự động đổi theo lịch lễ hội
              </p>
              <p className="text-xs text-manabie-muted">
                Hôm nay tự động nhận diện:{" "}
                <strong>{SEASONAL_THEMES[detectSeasonThemeByDate()].name}</strong>
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoDetect}
              onChange={(e) => setAutoDetect(e.target.checked)}
              className="h-5 w-5 accent-manabie-blue shrink-0"
            />
          </label>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-manabie-ink">
              Câu chào mừng tùy chỉnh (để trống sẽ dùng mặc định theo mùa)
            </label>
            <input
              value={customGreeting}
              onChange={(e) => setCustomGreeting(e.target.value)}
              placeholder={SEASONAL_THEMES[effectivePreviewTheme].defaultGreeting}
              className="manabie-input"
            />
          </div>
        </div>

        {/* Virtual Gallery Link Config */}
        <div className="manabie-card p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-manabie-ink flex items-center gap-2">
              <ExternalLink className="h-4 w-4 text-manabie-mint-dark" />
              Liên kết Triển lãm số AI (Virtual Gallery)
            </h2>
            <p className="mt-1 text-xs text-manabie-muted">
              Khi điền URL của dự án Virtual Gallery 3D, nút truy cập sẽ tự động hiển thị trên
              Header và Banner trang chủ.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-manabie-ink">Nhãn nút hiển thị</label>
            <input
              value={virtualGalleryLabel}
              onChange={(e) => setVirtualGalleryLabel(e.target.value)}
              placeholder="Triển lãm số AI"
              className="manabie-input"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-manabie-ink">
              Đường dẫn trang Virtual Gallery (HTTPS)
            </label>
            <input
              value={virtualGalleryUrl}
              onChange={(e) => setVirtualGalleryUrl(e.target.value)}
              placeholder="https://ten-du-an-virtual-gallery.vercel.app"
              className="manabie-input"
            />
          </div>

          {virtualGalleryUrl.trim() && (
            <a
              href={virtualGalleryUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-manabie-blue hover:underline"
            >
              Kiểm tra mở thử liên kết
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Theme Grid by Group */}
      <div className="space-y-6">
        {GROUPS.map((group) => {
          const items = THEME_LIST.filter((t) => t.group === group);
          return (
            <div key={group} className="space-y-3">
              <h2 className="text-lg font-extrabold text-manabie-ink">
                {THEME_GROUP_LABELS[group]}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => {
                  const active = selectedTheme === item.id;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setSelectedTheme(item.id);
                        setAutoDetect(false);
                      }}
                      className={cn(
                        "group relative overflow-hidden rounded-3xl border-2 text-left transition-all bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-card",
                        active
                          ? "border-manabie-blue ring-4 ring-manabie-blue/15"
                          : "border-slate-200/80 hover:border-slate-300"
                      )}
                    >
                      {/* Mini Banner Swatch */}
                      <div
                        className="relative h-20 w-full flex items-center justify-between px-4 text-white"
                        style={{ background: item.bannerGradient }}
                      >
                        <span className="text-3xl drop-shadow">{item.emoji}</span>
                        <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold backdrop-blur-sm">
                          {item.seasonLabel}
                        </span>
                        {active && (
                          <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white text-manabie-blue shadow">
                            <Check className="h-4 w-4 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-extrabold text-manabie-ink">{item.name}</h3>
                          <span className="text-xs">
                            {item.particleChars.slice(0, 3).join("")}
                          </span>
                        </div>
                        <p className="text-xs text-manabie-muted leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Save Bar */}
      <div className="flex justify-end pt-2">
        <button onClick={handleSave} disabled={saving} className="manabie-btn-mint">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Lưu &amp; Áp dụng giao diện
        </button>
      </div>
    </div>
  );
}
