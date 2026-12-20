"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Play,
  Sparkles,
  Users,
} from "lucide-react";
import { CATEGORY_META, CONTROL_MODE_META, EduGame } from "@/types/game";
import { cn, formatNumber } from "@/lib/utils";

interface FeaturedCarouselProps {
  games: EduGame[];
  onPlay: (game: EduGame) => void;
}

export function FeaturedCarousel({ games, onPlay }: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = games.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  if (count === 0) return null;

  const current = games[activeIndex] || games[0];
  const categoryMeta = CATEGORY_META[current.category] || CATEGORY_META["ar-hand"];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <section className="container mx-auto pt-6 pb-2 sm:pt-8">
      <div
        className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-slate-950 shadow-card"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0.25, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25, scale: 0.99 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute inset-0"
            >
              {/* Background Image */}
              <img
                src={current.thumbnail_url || "/thumbnails/keo-co-ai.jpg"}
                alt={current.title}
                className="h-full w-full object-cover"
              />

              {/* Rich Cinematic Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-950/15" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-end sm:justify-center p-5 sm:p-10 lg:p-14">
                <div className="max-w-2xl space-y-3 sm:space-y-4 text-white">
                  {/* Badges Row */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-manabie-orange px-3 py-1 text-[11px] font-extrabold text-white shadow">
                      <Sparkles className="h-3 w-3" />
                      Trò chơi nổi bật
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                      {current.game_type === "ar" && <Camera className="h-3 w-3" />}
                      {categoryMeta.label}
                    </span>
                    {current.play_url && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-emerald-200 backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                        Live
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight drop-shadow">
                    {current.title}
                  </h1>

                  {/* Subtitle */}
                  <p className="text-xs sm:text-base font-medium text-white/85 leading-relaxed line-clamp-2">
                    {current.subtitle || current.description}
                  </p>

                  {/* Meta Pills (desktop/tablet) */}
                  <div className="hidden sm:flex flex-wrap items-center gap-3 text-xs font-semibold text-white/80">
                    <span className="inline-flex items-center gap-1">
                      <Play className="h-3.5 w-3.5 fill-current text-manabie-mint" />
                      {formatNumber(current.play_count)} lượt chơi
                    </span>
                    {current.duration_minutes ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-manabie-orange" />
                        ~{current.duration_minutes} phút
                      </span>
                    ) : null}
                    {current.player_count && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-sky-300" />
                        {current.player_count}
                      </span>
                    )}
                    {current.control_modes.slice(0, 2).map((mode) => (
                      <span
                        key={mode}
                        className="rounded-lg bg-white/10 px-2.5 py-0.5 text-[11px] backdrop-blur-sm"
                      >
                        {CONTROL_MODE_META[mode]?.label || mode}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      onClick={() => onPlay(current)}
                      className="manabie-btn-primary py-2.5 px-5 sm:py-3 sm:px-6"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      {current.play_url ? "Chơi ngay" : "Xem trò chơi"}
                    </button>

                    <Link
                      href={`/games/${current.slug}`}
                      className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/15 px-4 py-2.5 sm:py-3 sm:px-5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/25"
                    >
                      <Info className="h-4 w-4" />
                      Chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Left / Right Arrows */}
          {count > 1 && (
            <>
              <button
                onClick={goPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md border border-white/25 transition hover:bg-white/35 active:scale-95"
                aria-label="Trò chơi trước"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={goNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md border border-white/25 transition hover:bg-white/35 active:scale-95"
                aria-label="Trò chơi tiếp theo"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Slide Counter Top Right */}
          {count > 1 && (
            <div className="absolute right-4 top-4 z-20 rounded-full bg-black/35 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
              {activeIndex + 1} / {count}
            </div>
          )}
        </div>

        {/* Bottom Thumbnail Selector Bar */}
        {count > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto bg-slate-900/95 px-4 py-3 border-t border-white/10">
            {games.map((g, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={g.id}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "group flex shrink-0 items-center gap-2.5 rounded-2xl p-1.5 pr-3.5 transition-all text-left",
                    active
                      ? "bg-white text-manabie-ink shadow-md"
                      : "bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
                  )}
                >
                  <img
                    src={g.thumbnail_url || "/thumbnails/keo-co-ai.jpg"}
                    alt={g.title}
                    className="h-9 w-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="max-w-[140px]">
                    <p className="truncate text-xs font-extrabold">{g.title}</p>
                    <p
                      className={cn(
                        "truncate text-[10px] font-semibold",
                        active ? "text-manabie-blue" : "text-white/55"
                      )}
                    >
                      {CATEGORY_META[g.category]?.shortLabel || "Game AR"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
