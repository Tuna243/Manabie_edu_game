"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  Github,
  GraduationCap,
  Hand,
  Layers,
  Play,
  Share2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GameCard } from "@/components/games/GameCard";
import { GamePlayerModal } from "@/components/games/GamePlayerModal";
import { fetchGameBySlug, fetchGames, recordGamePlay } from "@/lib/games-repository";
import { CATEGORY_META, CONTROL_MODE_META, EduGame } from "@/types/game";
import { cn, formatNumber } from "@/lib/utils";

export default function GameDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [game, setGame] = useState<EduGame | null>(null);
  const [related, setRelated] = useState<EduGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingGame, setPlayingGame] = useState<EduGame | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      const [{ game: found }, { games }] = await Promise.all([
        fetchGameBySlug(slug),
        fetchGames({ includeDrafts: false }),
      ]);
      if (!cancelled) {
        setGame(found);
        setRelated(games.filter((g) => g.slug !== slug).slice(0, 3));
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handlePlay = (target: EduGame) => {
    setPlayingGame(target);
    if (game && target.id === game.id) {
      setGame({ ...game, play_count: (game.play_count || 0) + 1 });
    }
    recordGamePlay(target, "detail").catch(() => {});
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Đã sao chép đường dẫn trò chơi!");
    } catch {
      toast.error("Không thể sao chép đường dẫn");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="container mx-auto flex-1 py-12">
          <div className="h-96 rounded-3xl bg-white/80 animate-pulse" />
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="container mx-auto flex-1 py-16">
          <div className="manabie-card mx-auto max-w-xl p-10 text-center">
            <img
              src="/mascot/mana-inspect.png"
              alt="Không tìm thấy"
              className="mx-auto h-28 w-28 object-contain mb-4"
            />
            <h1 className="text-2xl font-extrabold text-manabie-ink">
              Không tìm thấy trò chơi
            </h1>
            <p className="mt-2 text-sm text-manabie-muted">
              Sản phẩm có thể đã được chuyển sang bản nháp hoặc thay đổi đường dẫn.
            </p>
            <Link href="/" className="manabie-btn-primary mt-6">
              <ArrowLeft className="h-4 w-4" />
              Quay về kho game
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const categoryMeta = CATEGORY_META[game.category] || CATEGORY_META["ar-hand"];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="container mx-auto flex-1 py-8 md:py-10 space-y-10">
        {/* Back Breadcrumb */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-manabie-muted hover:bg-white hover:text-manabie-blue transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại kho sản phẩm
        </Link>

        {/* Top Showcase Card */}
        <div className="manabie-card overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Cover */}
            <div className="lg:col-span-7 relative bg-manabie-blue-soft">
              <img
                src={game.thumbnail_url || "/thumbnails/keo-co-ai.jpg"}
                alt={game.title}
                className="h-full min-h-[280px] w-full object-cover"
              />
              {game.play_url && (
                <button
                  onClick={() => handlePlay(game)}
                  className="absolute inset-0 flex items-center justify-center bg-slate-900/20 opacity-0 hover:opacity-100 transition-opacity"
                  aria-label="Chơi game"
                >
                  <span className="inline-flex items-center gap-2 rounded-2xl bg-manabie-blue px-6 py-3.5 text-base font-extrabold text-white shadow-2xl">
                    <Play className="h-5 w-5 fill-current" />
                    Khởi chạy ngay
                  </span>
                </button>
              )}
            </div>

            {/* Info Panel */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold",
                      categoryMeta.bgClass,
                      categoryMeta.textClass,
                      categoryMeta.borderClass
                    )}
                  >
                    {game.game_type === "ar" && <Camera className="h-3.5 w-3.5" />}
                    {categoryMeta.label}
                  </span>
                  {game.play_url ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-manabie-mint-soft px-3 py-1 text-xs font-bold text-manabie-mint-dark">
                      <span className="h-2 w-2 rounded-full bg-manabie-mint animate-pulse" />
                      Trực tuyến
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                      Chưa gắn Live URL
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-manabie-ink">
                  {game.title}
                </h1>
                {game.subtitle && (
                  <p className="text-sm font-semibold text-manabie-blue leading-relaxed">
                    {game.subtitle}
                  </p>
                )}
                <p className="text-sm text-manabie-muted leading-relaxed">{game.description}</p>

                {/* Meta Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-manabie-muted">
                      <GraduationCap className="h-3.5 w-3.5 text-manabie-blue" />
                      Đối tượng
                    </div>
                    <p className="mt-1 text-xs font-bold text-manabie-ink">
                      {game.grade_level || "Giáo viên & Học sinh"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-manabie-muted">
                      <Users className="h-3.5 w-3.5 text-manabie-mint-dark" />
                      Người chơi
                    </div>
                    <p className="mt-1 text-xs font-bold text-manabie-ink">
                      {game.player_count || "Cả lớp"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-manabie-muted">
                      <Clock className="h-3.5 w-3.5 text-manabie-orange-dark" />
                      Thời lượng
                    </div>
                    <p className="mt-1 text-xs font-bold text-manabie-ink">
                      ~{game.duration_minutes || 5} phút / lượt
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-manabie-muted">
                      <Play className="h-3.5 w-3.5 text-manabie-blue" />
                      Lượt chơi
                    </div>
                    <p className="mt-1 text-xs font-bold text-manabie-ink">
                      {formatNumber(game.play_count)} lượt
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                {game.play_url ? (
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => handlePlay(game)}
                      className="manabie-btn-primary flex-1"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Chơi trong khung
                    </button>
                    <a
                      href={game.play_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="manabie-btn-mint"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Toàn màn hình
                    </a>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-800">
                    Trò chơi này hiện chưa được cấu hình URL trực tuyến. Admin có thể cập nhật trong
                    trang Quản lý sau khi triển khai.
                  </div>
                )}

                <div className="flex gap-2.5">
                  {game.github_url && (
                    <a
                      href={game.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex h-10 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-manabie-ink hover:border-manabie-blue hover:text-manabie-blue transition"
                    >
                      <Github className="h-4 w-4" />
                      Mã nguồn GitHub
                    </a>
                  )}
                  <button
                    onClick={handleShare}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-manabie-ink hover:border-manabie-blue hover:text-manabie-blue transition"
                  >
                    <Share2 className="h-4 w-4" />
                    Chia sẻ
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pedagogical Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="manabie-card p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-manabie-ink flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-manabie-mint-dark" />
              Mục tiêu sư phạm
            </h2>
            {game.learning_objectives.length > 0 ? (
              <ul className="space-y-3">
                {game.learning_objectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl bg-manabie-mint-soft/50 p-3.5 text-sm font-medium text-manabie-ink"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-manabie-mint text-[11px] font-extrabold text-white">
                      {idx + 1}
                    </span>
                    {obj}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-manabie-muted">Chưa cập nhật mục tiêu sư phạm.</p>
            )}
          </div>

          <div className="manabie-card p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-manabie-ink flex items-center gap-2">
              <Hand className="h-5 w-5 text-manabie-blue" />
              Hướng dẫn cách chơi
            </h2>
            {game.instructions.length > 0 ? (
              <ol className="space-y-3">
                {game.instructions.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl bg-manabie-blue-soft/60 p-3.5 text-sm font-medium text-manabie-ink"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-manabie-blue text-[11px] font-extrabold text-white">
                      {idx + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-manabie-muted">Chưa cập nhật hướng dẫn chi tiết.</p>
            )}
          </div>
        </div>

        {/* Control Modes & Tech */}
        <div className="manabie-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-manabie-muted flex items-center gap-1.5">
              <Hand className="h-4 w-4" />
              Phương thức điều khiển
            </h3>
            <div className="flex flex-wrap gap-2">
              {game.control_modes.map((mode) => (
                <span
                  key={mode}
                  className="rounded-xl bg-manabie-blue-soft px-3.5 py-1.5 text-xs font-bold text-manabie-blue"
                >
                  {CONTROL_MODE_META[mode]?.label || mode}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-manabie-muted flex items-center gap-1.5">
              <Layers className="h-4 w-4" />
              Công nghệ sử dụng
            </h3>
            <div className="flex flex-wrap gap-2">
              {(game.tech_stack.length > 0 ? game.tech_stack : ["Web Interactive"]).map((tech) => (
                <span
                  key={tech}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Related Games */}
        {related.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-extrabold text-manabie-ink">Trò chơi tương tác khác</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item, idx) => (
                <GameCard key={item.id} game={item} index={idx} onPlay={handlePlay} />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      <GamePlayerModal game={playingGame} onClose={() => setPlayingGame(null)} />
    </div>
  );
}
