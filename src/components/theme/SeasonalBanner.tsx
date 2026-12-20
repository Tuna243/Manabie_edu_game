"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Gamepad2, Sparkles, UploadCloud } from "lucide-react";
import { useHubTheme } from "@/contexts/ThemeContext";
import { SEASONAL_THEMES, SeasonalThemeId } from "@/types/theme";

interface SeasonalBannerProps {
  /** Preview overrides used inside /admin/appearance */
  overrideThemeId?: SeasonalThemeId;
  overrideGreeting?: string;
  overrideEffects?: boolean;
  preview?: boolean;
}

const LIGHT_COLORS = ["#FDE047", "#4ADE80", "#F87171", "#60A5FA", "#FBBF24", "#FB923C"];

export function SeasonalBanner({
  overrideThemeId,
  overrideGreeting,
  overrideEffects,
  preview = false,
}: SeasonalBannerProps) {
  const { theme: contextTheme, config } = useHubTheme();
  const reduceMotion = useReducedMotion();

  const theme = overrideThemeId ? SEASONAL_THEMES[overrideThemeId] : contextTheme;
  const effectsOn = overrideEffects ?? config.effects_enabled;
  const greeting =
    (overrideGreeting !== undefined ? overrideGreeting : config.custom_greeting).trim() ||
    theme.defaultGreeting;
  const shouldAnimate = effectsOn && !reduceMotion;

  // When default theme is active on live homepage, keep classic minimal hero below without extra banner
  if (!preview && theme.id === "default") {
    return null;
  }

  return (
    <section
      className={
        preview
          ? "relative overflow-hidden rounded-3xl shadow-card border border-white/20"
          : "relative overflow-hidden border-b border-black/5 shadow-md"
      }
      style={{ background: theme.bannerGradient }}
    >
      {/* Top Festive String Lights / Lantern Garland */}
      {(theme.id === "christmas" ||
        theme.id === "tet" ||
        theme.id === "new-year" ||
        theme.id === "halloween" ||
        theme.id === "mid-autumn") && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 overflow-hidden">
          <svg
            viewBox="0 0 1200 70"
            preserveAspectRatio="none"
            className="h-full w-full opacity-95"
          >
            <path
              d="M0,12 Q150,48 300,16 T600,18 T900,16 T1200,12"
              fill="none"
              stroke={theme.id === "christmas" ? "#166534" : "rgba(255,255,255,0.4)"}
              strokeWidth="4"
            />
            {[60, 140, 220, 300, 380, 460, 540, 620, 700, 780, 860, 940, 1020, 1100, 1160].map(
              (cx, idx) => {
                const cy = 22 + Math.sin(idx * 0.9) * 10;
                const fill =
                  theme.id === "christmas"
                    ? LIGHT_COLORS[idx % 3 === 0 ? 0 : idx % 3 === 1 ? 1 : 2]
                    : theme.id === "halloween"
                      ? idx % 2 === 0
                        ? "#FB923C"
                        : "#C084FC"
                      : theme.id === "tet" || theme.id === "mid-autumn"
                        ? idx % 2 === 0
                          ? "#FACC15"
                          : "#EF4444"
                        : LIGHT_COLORS[idx % LIGHT_COLORS.length];

                return (
                  <g key={cx}>
                    <rect x={cx - 3} y={cy - 8} width="6" height="6" rx="1" fill="#1F2937" />
                    <ellipse
                      cx={cx}
                      cy={cy + 3}
                      rx={theme.id === "tet" ? "8" : "5.5"}
                      ry={theme.id === "tet" ? "10" : "8"}
                      fill={fill}
                      style={{
                        filter: `drop-shadow(0 0 8px ${fill})`,
                        opacity: shouldAnimate ? 0.95 : 0.85,
                      }}
                    >
                      {shouldAnimate && (
                        <animate
                          attributeName="opacity"
                          values="0.55;1;0.55"
                          dur={`${1.6 + (idx % 4) * 0.45}s`}
                          repeatCount="indefinite"
                        />
                      )}
                    </ellipse>
                  </g>
                );
              }
            )}
          </svg>
        </div>
      )}

      {/* Ambient Floating Sparkles / Snow inside Banner */}
      {shouldAnimate && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => {
            const left = `${(i * 7.3 + 4) % 96}%`;
            const char = theme.particleChars[i % theme.particleChars.length] || "✨";
            return (
              <motion.span
                key={i}
                initial={{ y: -24, opacity: 0 }}
                animate={{
                  y: [0, 220],
                  opacity: [0, 0.85, 0],
                  x: [0, i % 2 === 0 ? 18 : -18, 0],
                  rotate: [0, i % 2 === 0 ? 120 : -120],
                }}
                transition={{
                  duration: 5.5 + (i % 5) * 1.1,
                  delay: (i * 0.45) % 4,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{ left }}
                className="absolute top-0 text-sm sm:text-base select-none drop-shadow"
              >
                {char}
              </motion.span>
            );
          })}
        </div>
      )}

      {/* Animated Center Top Fly-over Element */}
      {shouldAnimate && theme.id === "christmas" && (
        <motion.div
          animate={{ x: ["-10%", "110%"], y: [0, -8, 0, 6, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute top-9 left-0 z-10 text-xl sm:text-2xl select-none drop-shadow-lg hidden sm:block"
        >
          🛷🦌✨
        </motion.div>
      )}

      {shouldAnimate && theme.id === "halloween" && (
        <motion.div
          animate={{ x: ["105%", "-10%"], y: [0, -10, 4, -6, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute top-10 left-0 z-10 text-xl sm:text-2xl select-none drop-shadow-lg hidden sm:block"
        >
          🦇 🦇 👻
        </motion.div>
      )}

      {/* Top Right Author Pill Badge */}
      <div className="absolute right-3 top-3 sm:right-5 sm:top-4 z-20">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-manabie-ink shadow-md border border-white/60 backdrop-blur-sm">
          <span>{theme.emoji}</span>
          <span className="text-manabie-muted font-semibold">Author:</span>
          <span>Hoàng Tuấn</span>
        </span>
      </div>

      {/* Main Content Container */}
      <div
        className={`relative z-10 container mx-auto ${
          preview ? "px-6 pt-12 pb-16" : "pt-12 pb-16 sm:pt-14 sm:pb-20"
        }`}
      >
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left Branding + Greeting */}
          <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-3xl bg-white shadow-xl ring-4 ring-white/25">
                <img
                  src="/brand/manabie-app.svg"
                  alt="Manabie"
                  className="h-11 w-11 sm:h-13 sm:w-13 object-contain"
                />
              </div>
              <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-white/95 text-lg shadow-md">
                {theme.emoji}
              </span>
            </div>

            <div className="space-y-1.5 text-white">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold backdrop-blur-md">
                <Sparkles className="h-3 w-3" />
                {theme.badgeText}
              </div>

              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight drop-shadow-sm flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <span>{config.hub_title || "Manabie Edu Game Hub"}</span>
                <span className="text-2xl sm:text-3xl">{theme.emoji}</span>
              </h2>

              <p className="text-sm sm:text-base font-semibold text-white/95 drop-shadow-sm max-w-2xl">
                {greeting}
              </p>
            </div>
          </div>

          {/* Right Action Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 shrink-0">
            {preview ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white shadow-lg border border-white/20">
                  <UploadCloud className="h-4 w-4" />
                  Gửi sản phẩm
                </span>
                <span className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-slate-900 shadow-lg">
                  <Gamepad2 className="h-4 w-4" />
                  Kho game AR
                </span>
              </>
            ) : (
              <>
                <Link
                  href="/submit"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white shadow-lg border border-white/25 transition hover:-translate-y-0.5 hover:brightness-110"
                >
                  <UploadCloud className="h-4 w-4" />
                  Gửi sản phẩm
                </Link>
                {config.virtual_gallery_url ? (
                  <a
                    href={config.virtual_gallery_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-manabie-ink shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-4 w-4 text-manabie-blue" />
                    {config.virtual_gallery_label || "Triển lãm số AI"}
                  </a>
                ) : (
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-manabie-ink shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-50"
                  >
                    <Gamepad2 className="h-4 w-4 text-manabie-blue" />
                    Khám phá game AR
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Playful Bottom Characters Strip */}
      <div className="pointer-events-none relative z-20 container mx-auto flex items-end justify-between px-4 sm:px-8 -mb-5 sm:-mb-6">
        {/* Left Character Group */}
        <div className="flex items-end gap-2 sm:gap-3">
          <span className="text-2xl sm:text-3xl drop-shadow">{theme.id === "christmas" ? "🎄" : theme.emoji}</span>
          <div className="relative flex flex-col items-center">
            <span className="mb-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-slate-800 shadow hidden sm:inline-block whitespace-nowrap">
              {theme.speechLeft}
            </span>
            <motion.img
              src="/mascot/mana-action.png"
              alt="Mana"
              animate={shouldAnimate ? { y: [0, -5, 0] } : undefined}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              className="h-12 w-12 sm:h-16 sm:w-16 object-contain drop-shadow-md"
            />
          </div>
          {theme.id === "christmas" && (
            <span className="text-2xl sm:text-3xl drop-shadow hidden sm:inline-block">⛄🎁</span>
          )}
        </div>

        {/* Center Character */}
        <div className="hidden md:flex items-end gap-3 text-2xl sm:text-3xl drop-shadow">
          {theme.id === "christmas"
            ? "🍪 🎀 🎄"
            : theme.id === "tet"
              ? "🏮 🧨 🌸"
              : theme.id === "mid-autumn"
                ? "🌕 🥮 🏮"
                : theme.id === "halloween"
                  ? "🎃 🕸️ 🍬"
                  : theme.id === "thanksgiving"
                    ? "🦃 🥧 🍁"
                    : theme.id === "teachers-day"
                      ? "💐 📖 🌻"
                      : theme.id === "summer"
                        ? "🌴 🏄 🍹"
                        : "✨ 🎉 ⭐"}
        </div>

        {/* Right Character Group */}
        <div className="flex items-end gap-2 sm:gap-3">
          {theme.id === "christmas" && (
            <span className="text-2xl sm:text-3xl drop-shadow hidden sm:inline-block">🐧</span>
          )}
          <div className="relative flex flex-col items-center">
            <span className="mb-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-slate-800 shadow hidden sm:inline-block whitespace-nowrap">
              {theme.speechRight}
            </span>
            <motion.img
              src="/mascot/mana-explore.png"
              alt="Mana"
              animate={shouldAnimate ? { y: [0, -6, 0] } : undefined}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="h-12 w-12 sm:h-16 sm:w-16 object-contain drop-shadow-md"
            />
          </div>
          <span className="text-2xl sm:text-3xl drop-shadow">
            {theme.id === "christmas" ? "🎁" : theme.id === "tet" ? "🧧" : theme.emoji}
          </span>
        </div>
      </div>

      {/* Bottom Smooth Snow / Cloud Wave Transition */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        className="relative z-10 block h-8 sm:h-11 w-full"
      >
        <path
          d="M0,30 C240,60 480,0 720,30 C960,60 1200,10 1440,34 L1440,60 L0,60 Z"
          fill="rgba(255,255,255,0.42)"
        />
        <path
          d="M0,40 C280,10 560,64 840,34 C1120,8 1300,52 1440,40 L1440,60 L0,60 Z"
          fill={theme.waveColor}
        />
      </svg>
    </section>
  );
}
