"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  ExternalLink,
  Github,
  Info,
  Maximize2,
  Minimize2,
  RotateCw,
  X,
} from "lucide-react";
import { CATEGORY_META, EduGame } from "@/types/game";
import { cn } from "@/lib/utils";

interface GamePlayerModalProps {
  game: EduGame | null;
  onClose: () => void;
}

export function GamePlayerModal({ game, onClose }: GamePlayerModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!game) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        onClose();
      }
    };
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener("keydown", handleKey);
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, [game, onClose]);

  if (!game) return null;

  const isAR = game.game_type === "ar";
  const categoryMeta = CATEGORY_META[game.category] || CATEGORY_META["ar-hand"];

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if browser denies fullscreen
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
    >
      <div
        ref={containerRef}
        className="relative flex h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-slate-700/60 bg-slate-900 shadow-2xl"
      >
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-4 py-3 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <img src="/brand/manabie-app.svg" alt="Manabie" className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm sm:text-base font-extrabold">{game.title}</h2>
                <span
                  className={cn(
                    "hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-white/10 text-white"
                  )}
                >
                  {categoryMeta.shortLabel}
                </span>
              </div>
              {isAR && game.play_url && (
                <p className="flex items-center gap-1 text-[11px] text-emerald-300 font-medium">
                  <Camera className="h-3 w-3 shrink-0" />
                  Cho phép quyền Camera khi trình duyệt hỏi để chơi bằng cử chỉ AR
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {game.play_url && (
              <>
                <button
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20"
                  title="Tải lại game"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Tải lại</span>
                </button>
                <a
                  href={game.play_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-manabie-mint px-3 text-xs font-bold text-white transition hover:brightness-110"
                  title="Mở toàn màn hình ở tab mới"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Mở tab mới</span>
                </a>
                <button
                  onClick={toggleFullscreen}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
                  title={isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
              </>
            )}

            <Link
              href={`/games/${game.slug}`}
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20"
              title="Xem hướng dẫn chi tiết"
            >
              <Info className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Chi tiết</span>
            </Link>

            <button
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/90 text-white transition hover:bg-rose-500"
              aria-label="Đóng trình chơi game"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Player Stage */}
        <div className="relative flex-1 bg-slate-950">
          {game.play_url ? (
            <iframe
              key={`${game.id}-${reloadKey}`}
              src={game.play_url}
              title={game.title}
              className="h-full w-full border-0 bg-white"
              allow="camera; microphone; fullscreen; autoplay; clipboard-write; accelerometer; gyroscope"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center text-white">
              <div className="mb-5 overflow-hidden rounded-3xl border border-slate-700 max-w-md shadow-2xl">
                {game.thumbnail_url ? (
                  <img
                    src={game.thumbnail_url}
                    alt={game.title}
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video w-96 items-center justify-center bg-slate-800">
                    <img src="/mascot/mana-inspect.png" alt="Mana" className="h-32 w-32 object-contain" />
                  </div>
                )}
              </div>
              <h3 className="text-2xl font-extrabold">{game.title}</h3>
              <p className="mt-2 max-w-xl text-sm text-slate-300 leading-relaxed">
                Trò chơi này chưa được gắn URL triển khai trực tuyến (Live URL). Quản trị viên có thể
                deploy dự án lên Vercel/Netlify và dán URL trong trang Quản lý để nhúng trực tiếp tại đây.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {game.github_url && (
                  <a
                    href={game.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="manabie-btn-primary"
                  >
                    <Github className="h-4 w-4" />
                    Mở mã nguồn GitHub
                  </a>
                )}
                <Link href="/admin/games" onClick={onClose} className="manabie-btn-orange">
                  Cập nhật Live URL
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
