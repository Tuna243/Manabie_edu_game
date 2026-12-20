"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Globe, Mail, MapPin, Phone, Sparkles, UserCheck, Youtube } from "lucide-react";
import { useHubTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12Z" />
    </svg>
  );
}

export function SiteFooter() {
  const { theme, config } = useHubTheme();
  const reduceMotion = useReducedMotion();
  const shouldAnimate = config.effects_enabled && !reduceMotion;
  const isDark = theme.isDarkFooter;

  const galleryUrl = config.virtual_gallery_url || "https://virtual-gallery-five.vercel.app/";
  const galleryLabel = config.virtual_gallery_label || "Triển lãm số AI";

  return (
    <footer className="relative mt-16 overflow-hidden">
      {/* Top Curved Wave Transition */}
      <div className="relative -mb-px w-full overflow-hidden leading-none pointer-events-none">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="block h-10 sm:h-14 w-full"
        >
          <path
            d="M0,48 C280,8 560,72 880,36 C1120,10 1300,32 1440,22 L1440,72 L0,72 Z"
            fill={isDark ? "rgba(255,255,255,0.65)" : "#E2E8F0"}
          />
          <path
            d="M0,56 C320,18 600,70 940,34 C1160,12 1320,40 1440,30 L1440,72 L0,72 Z"
            fill={
              theme.id === "christmas"
                ? "#14532D"
                : theme.id === "tet"
                  ? "#7F1D1D"
                  : theme.id === "mid-autumn"
                    ? "#1E1B4B"
                    : theme.id === "teachers-day"
                      ? "#1E3A8A"
                      : theme.id === "national-day"
                        ? "#991B1B"
                        : theme.id === "summer"
                          ? "#0369A1"
                          : theme.id === "halloween"
                            ? "#2E1065"
                            : theme.id === "thanksgiving"
                              ? "#78350F"
                              : theme.id === "new-year"
                                ? "#0F172A"
                                : "#FFFFFF"
            }
          />
        </svg>
      </div>

      {/* Main Footer Body */}
      <div
        className={cn(
          "relative transition-colors",
          isDark ? "text-white" : "text-manabie-ink border-t border-slate-200/80"
        )}
        style={{ background: theme.footerGradient }}
      >
        {/* Twinkling Fairy String Lights Garland (Festive themes only) */}
        {isDark && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 overflow-hidden">
            <svg
              viewBox="0 0 1200 60"
              preserveAspectRatio="none"
              className="h-full w-full opacity-95"
            >
              <path
                d="M0,10 Q150,42 300,14 T600,16 T900,14 T1200,10"
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="3"
                strokeDasharray="6 6"
              />
              {[50, 130, 210, 290, 370, 450, 530, 610, 690, 770, 850, 930, 1010, 1090, 1155].map(
                (cx, idx) => {
                  const cy = 18 + Math.sin(idx * 0.85) * 9;
                  const fill = theme.footerLightColors[idx % theme.footerLightColors.length];
                  return (
                    <g key={cx}>
                      <rect x={cx - 3} y={cy - 7} width="6" height="5" rx="1" fill="#0F172A" />
                      <ellipse
                        cx={cx}
                        cy={cy + 4}
                        rx="5.5"
                        ry="8"
                        fill={fill}
                        style={{ filter: `drop-shadow(0 0 9px ${fill})` }}
                      >
                        {shouldAnimate && (
                          <animate
                            attributeName="opacity"
                            values="0.45;1;0.45"
                            dur={`${1.5 + (idx % 4) * 0.4}s`}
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

        {/* Ambient Floating Sparkles in Footer */}
        {isDark && shouldAnimate && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.span
                key={i}
                animate={{
                  opacity: [0.15, 0.75, 0.15],
                  y: [0, -10, 0],
                }}
                transition={{
                  duration: 3 + (i % 4),
                  delay: i * 0.35,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{
                  left: `${(i * 8.4 + 4) % 94}%`,
                  top: `${22 + ((i * 19) % 55)}%`,
                }}
                className="absolute text-xs sm:text-sm select-none opacity-40"
              >
                {theme.particleChars[i % theme.particleChars.length] || "✨"}
              </motion.span>
            ))}
          </div>
        )}

        {/* Content Columns */}
        <div
          className={cn(
            "relative z-10 container mx-auto px-4 sm:px-6",
            isDark ? "pt-16 pb-8" : "py-10"
          )}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6">
            {/* Column 1: Brand */}
            <div className="md:col-span-5 space-y-3.5">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <img
                    src="/brand/manabie-app.svg"
                    alt="Manabie"
                    className="h-6 w-6 object-contain"
                  />
                </div>
                <span
                  className={cn(
                    "text-lg font-extrabold tracking-tight",
                    isDark ? "text-white" : "text-manabie-ink"
                  )}
                >
                  {config.hub_title || "Manabie Edu Hub"}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold text-white shadow-sm"
                  style={{ backgroundColor: theme.footerAccent }}
                >
                  {theme.footerBadgeLabel}
                </span>
              </div>

              <p
                className={cn(
                  "max-w-md text-sm leading-relaxed",
                  isDark ? "text-white/80" : "text-manabie-muted"
                )}
              >
                {config.hub_subtitle ||
                  "Nền tảng quản lý, trình chiếu và chia sẻ các trò chơi giáo dục tương tác & AR của Manabie Việt Nam."}
              </p>

              <div
                className={cn(
                  "flex flex-col gap-1.5 text-xs font-medium",
                  isDark ? "text-white/75" : "text-manabie-muted"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  Tòa nhà Copac Square, 12 Tôn Đản, Quận 4, TP.HCM
                </span>
                <span className="inline-flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  Hotline: 09 8414 8418
                </span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="md:col-span-3 space-y-3">
              <h3
                className={cn(
                  "text-sm font-extrabold",
                  isDark ? "text-white" : "text-manabie-ink"
                )}
              >
                Liên kết nhanh
              </h3>
              <ul
                className={cn(
                  "space-y-2 text-sm font-medium",
                  isDark ? "text-white/80" : "text-manabie-muted"
                )}
              >
                <li>
                  <Link href="/" className="hover:underline hover:opacity-100 transition">
                    Kho trò chơi AR &amp; Tương tác
                  </Link>
                </li>
                <li>
                  <a
                    href={galleryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline hover:opacity-100 transition"
                  >
                    {galleryLabel} (Virtual Gallery 3D)
                  </a>
                </li>
                <li>
                  <Link href="/submit" className="hover:underline hover:opacity-100 transition">
                    Đóng góp trò chơi mới
                  </Link>
                </li>
                <li>
                  <a
                    href="https://www.manabie.vn"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline hover:opacity-100 transition"
                  >
                    Trang chủ Manabie VN
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Official Manabie VN Contact */}
            <div className="md:col-span-4 space-y-3">
              <h3
                className={cn(
                  "text-sm font-extrabold",
                  isDark ? "text-white" : "text-manabie-ink"
                )}
              >
                Liên hệ Manabie VN
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="mailto:schoolprograms@manabie.com"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md transition hover:scale-110"
                  style={{ backgroundColor: theme.footerAccent }}
                  aria-label="Email Manabie VN"
                  title="schoolprograms@manabie.com"
                >
                  <Mail className="h-4 w-4" />
                </a>
                <a
                  href="https://www.manabie.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md transition hover:scale-110"
                  style={{ backgroundColor: theme.footerAccent }}
                  aria-label="Website Manabie VN"
                  title="manabie.vn"
                >
                  <Globe className="h-4 w-4" />
                </a>
                <a
                  href="https://www.facebook.com/manabie.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md transition hover:scale-110"
                  style={{ backgroundColor: theme.footerAccent }}
                  aria-label="Facebook Manabie VN"
                  title="facebook.com/manabie.vn"
                >
                  <FacebookIcon className="h-4 w-4" />
                </a>
                <a
                  href="https://www.youtube.com/@ManabieVietnam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md transition hover:scale-110"
                  style={{ backgroundColor: theme.footerAccent }}
                  aria-label="YouTube Manabie Vietnam"
                  title="youtube.com/@ManabieVietnam"
                >
                  <Youtube className="h-4 w-4" />
                </a>
                <a
                  href={galleryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold transition hover:scale-105",
                    isDark
                      ? "bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm"
                      : "bg-manabie-mint-soft text-manabie-mint-dark hover:bg-emerald-100"
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  3D Gallery
                </a>
              </div>
              <p
                className={cn(
                  "text-xs font-medium",
                  isDark ? "text-white/70" : "text-manabie-muted"
                )}
              >
                Email: schoolprograms@manabie.com
              </p>
            </div>
          </div>

          {/* Bottom Copyright Divider Row */}
          <div
            className={cn(
              "mt-8 pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold",
              isDark
                ? "border-white/15 text-white/75"
                : "border-slate-200 text-manabie-muted"
            )}
          >
            <p>© 2026 Manabie Edu Game Hub · Manabie Vietnam</p>

            {/* Center Festive Icon Row */}
            <div className="flex items-center gap-3 text-lg sm:text-xl select-none">
              {theme.footerIcons.map((ico, idx) => (
                <motion.span
                  key={idx}
                  animate={shouldAnimate && isDark ? { y: [0, -4, 0] } : undefined}
                  transition={{
                    duration: 2.2,
                    delay: idx * 0.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="drop-shadow-sm"
                >
                  {ico}
                </motion.span>
              ))}
            </div>

            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold",
                isDark
                  ? "bg-white/15 text-white border border-white/20"
                  : "bg-manabie-blue-soft text-manabie-blue"
              )}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Author: Hoàng Tuấn
            </span>
          </div>
        </div>

        {/* Festive Bottom Ground Strip with Playful Corner Pills & Mascots */}
        {isDark && (
          <div className="relative z-10 pt-6">
            <div className="container mx-auto px-4 flex items-end justify-between gap-2 -mb-3 sm:-mb-4">
              {/* Left Corner Pill */}
              <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-xl shadow-lg backdrop-blur-sm">
                {theme.footerCornerLeft}
              </div>

              {/* Mascot Left */}
              <div className="flex flex-col items-center">
                <span className="mb-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm whitespace-nowrap">
                  {theme.footerSpeechLeft}
                </span>
                <motion.img
                  src="/mascot/mana-nurture.png"
                  alt="Mana"
                  animate={shouldAnimate ? { y: [0, -5, 0] } : undefined}
                  transition={{ duration: 2.7, repeat: Infinity, ease: "easeInOut" }}
                  className="h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-lg"
                />
              </div>

              {/* Center Cute Props */}
              <div className="hidden md:flex items-end gap-3 text-2xl pb-1 select-none drop-shadow">
                {theme.id === "christmas"
                  ? "🎁 🐰 🎁"
                  : theme.id === "tet"
                    ? "🧨 🏮 🧧"
                    : theme.id === "mid-autumn"
                      ? "🥮 🐰 🏮"
                      : theme.id === "halloween"
                        ? "🎃 🍬 🎃"
                        : theme.id === "thanksgiving"
                          ? "🥧 🦃 🍁"
                          : theme.footerIcons.slice(0, 3).join(" ")}
              </div>

              {/* Mascot Right */}
              <div className="flex flex-col items-center">
                <span className="mb-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm whitespace-nowrap">
                  {theme.footerSpeechRight}
                </span>
                <motion.img
                  src="/mascot/mana-inspect.png"
                  alt="Mana"
                  animate={shouldAnimate ? { y: [0, -6, 0] } : undefined}
                  transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut", delay: 0.35 }}
                  className="h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-lg"
                />
              </div>

              {/* Right Corner Pill */}
              <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-xl shadow-lg backdrop-blur-sm">
                {theme.footerCornerRight}
              </div>
            </div>

            {/* Bottom Wave Snow / Ground Cap */}
            <svg
              viewBox="0 0 1440 36"
              preserveAspectRatio="none"
              className="block h-5 sm:h-7 w-full"
            >
              <path
                d="M0,18 C240,4 520,30 820,16 C1120,2 1320,24 1440,14 L1440,36 L0,36 Z"
                fill="rgba(255,255,255,0.16)"
              />
              <path
                d="M0,26 C320,12 640,34 980,22 C1220,14 1360,28 1440,24 L1440,36 L0,36 Z"
                fill="rgba(255,255,255,0.28)"
              />
            </svg>
          </div>
        )}
      </div>
    </footer>
  );
}
