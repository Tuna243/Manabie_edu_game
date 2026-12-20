"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Camera,
  Clock,
  ExternalLink,
  Hand,
  Keyboard,
  MousePointer2,
  Play,
  ScanFace,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";
import { CATEGORY_META, ControlMode, EduGame } from "@/types/game";
import { cn, formatNumber } from "@/lib/utils";

interface GameCardProps {
  game: EduGame;
  index?: number;
  onPlay: (game: EduGame) => void;
}

function ControlIcon({ mode }: { mode: ControlMode }) {
  switch (mode) {
    case "hand-ar":
      return <Hand className="h-3 w-3" />;
    case "face-ar":
      return <ScanFace className="h-3 w-3" />;
    case "mouse":
      return <MousePointer2 className="h-3 w-3" />;
    case "keyboard":
      return <Keyboard className="h-3 w-3" />;
    case "touch":
      return <Smartphone className="h-3 w-3" />;
  }
}

const CONTROL_SHORT_LABEL: Record<ControlMode, string> = {
  "hand-ar": "Tay AR",
  "face-ar": "Mặt AR",
  mouse: "Chuột",
  keyboard: "Phím",
  touch: "Cảm ứng",
};

export function GameCard({ game, index = 0, onPlay }: GameCardProps) {
  const categoryMeta = CATEGORY_META[game.category] || CATEGORY_META["ar-hand"];
  const hasLiveUrl = Boolean(game.play_url);
  const isAR = game.game_type === "ar";

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-manabie-blue-light/70 hover:shadow-card-hover"
    >
      {/* Thumbnail 16:9 */}
      <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-manabie-blue-soft via-white to-manabie-mint-soft">
        {game.thumbnail_url ? (
          <img
            src={game.thumbnail_url}
            alt={game.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <img
              src="/mascot/mana-action.png"
              alt={game.title}
              className="h-28 w-28 object-contain"
            />
          </div>
        )}

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-80" />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-md bg-white/95",
              categoryMeta.textClass,
              categoryMeta.borderClass
            )}
          >
            {isAR && <Camera className="h-3 w-3" />}
            {categoryMeta.shortLabel}
          </span>

          {game.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-manabie-orange px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Nổi bật
            </span>
          )}
        </div>

        {/* Status Pill */}
        <div className="absolute right-3 top-3">
          {hasLiveUrl ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-manabie-mint-dark shadow-sm backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-manabie-mint animate-pulse" />
              Live
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
              Mã nguồn
            </span>
          )}
        </div>

        {/* Hover Quick Play Overlay */}
        <button
          onClick={() => onPlay(game)}
          className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          aria-label={`Chơi ${game.title}`}
        >
          <span className="inline-flex items-center gap-2 rounded-2xl bg-manabie-blue px-5 py-3 text-sm font-extrabold text-white shadow-xl transition-transform duration-200 group-hover:scale-105">
            <Play className="h-4 w-4 fill-current" />
            {hasLiveUrl ? "Chơi Ngay" : "Xem Chi Tiết"}
          </span>
        </button>

        {/* Bottom Stats on Thumbnail */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-bold text-white drop-shadow">
          <span className="inline-flex items-center gap-1">
            <Play className="h-3 w-3 fill-current" />
            {formatNumber(game.play_count)} lượt
          </span>
          {game.duration_minutes ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              ~{game.duration_minutes} phút
            </span>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <Link href={`/games/${game.slug}`} className="group/title">
          <h3 className="text-lg font-extrabold tracking-tight text-manabie-ink transition-colors group-hover/title:text-manabie-blue line-clamp-1">
            {game.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm font-medium leading-relaxed text-manabie-muted line-clamp-2 min-h-[42px]">
          {game.subtitle || game.description}
        </p>

        {/* Control Mode Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {game.control_modes.map((mode) => (
            <span
              key={mode}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
            >
              <ControlIcon mode={mode} />
              {CONTROL_SHORT_LABEL[mode]}
            </span>
          ))}
          {game.player_count && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-manabie-blue-soft/70 px-2.5 py-1 text-[11px] font-semibold text-manabie-blue">
              <Users className="h-3 w-3" />
              {game.player_count}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
          <button
            onClick={() => onPlay(game)}
            className={cn(
              "flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all active:scale-95",
              hasLiveUrl
                ? "bg-manabie-blue text-white shadow-sm hover:bg-manabie-blue-dark"
                : "bg-slate-100 text-manabie-ink hover:bg-slate-200"
            )}
          >
            {hasLiveUrl ? (
              <>
                <Play className="h-4 w-4 fill-current" />
                Chơi ngay
              </>
            ) : (
              <>
                <ExternalLink className="h-4 w-4" />
                Xem thông tin
              </>
            )}
          </button>

          <Link
            href={`/games/${game.slug}`}
            className="inline-flex h-10 items-center justify-center rounded-2xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-manabie-ink transition-colors hover:border-manabie-blue hover:text-manabie-blue"
          >
            Chi tiết
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
