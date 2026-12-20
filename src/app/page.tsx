"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Camera,
  Database,
  ExternalLink,
  Gamepad2,
  Github,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  UploadCloud,
  Wand2,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GameCard } from "@/components/games/GameCard";
import { GamePlayerModal } from "@/components/games/GamePlayerModal";
import { SeasonalBanner } from "@/components/theme/SeasonalBanner";
import { useHubTheme } from "@/contexts/ThemeContext";
import { fetchGames, recordGamePlay, DataSourceMode } from "@/lib/games-repository";
import { EduGame, GameCategory } from "@/types/game";
import { cn, formatNumber } from "@/lib/utils";

type FilterOption = "all" | GameCategory;

const FILTER_TABS: { value: FilterOption; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "ar-hand", label: "AR Cử chỉ tay" },
  { value: "interactive-ai", label: "Tương tác AI" },
  { value: "icebreaker", label: "Khởi động" },
  { value: "sel", label: "Cảm xúc & SEL" },
];

export default function HomePage() {
  const { config } = useHubTheme();
  const [games, setGames] = useState<EduGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<DataSourceMode>("fallback");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>("all");
  const [onlyLive, setOnlyLive] = useState(false);
  const [onlyAR, setOnlyAR] = useState(false);
  const [sortBy, setSortBy] = useState<"order" | "popular" | "newest">("order");
  const [playingGame, setPlayingGame] = useState<EduGame | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const res = await fetchGames({ includeDrafts: false });
      if (!cancelled) {
        setGames(res.games);
        setSource(res.source);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePlay = (game: EduGame) => {
    setPlayingGame(game);
    // optimistic play count increment
    setGames((prev) =>
      prev.map((g) => (g.id === game.id ? { ...g, play_count: (g.play_count || 0) + 1 } : g))
    );
    recordGamePlay(game, "hub").catch(() => {});
  };

  const stats = useMemo(() => {
    const arCount = games.filter((g) => g.game_type === "ar").length;
    const liveCount = games.filter((g) => Boolean(g.play_url)).length;
    const totalPlays = games.reduce((sum, g) => sum + (g.play_count || 0), 0);
    return { total: games.length, arCount, liveCount, totalPlays };
  }, [games]);

  const featuredGame = useMemo(() => {
    return games.find((g) => g.is_featured && g.play_url) || games[0] || null;
  }, [games]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = games.filter((g) => {
      if (selectedCategory !== "all" && g.category !== selectedCategory) return false;
      if (onlyLive && !g.play_url) return false;
      if (onlyAR && g.game_type !== "ar") return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        (g.subtitle || "").toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sortBy === "popular") {
      return [...list].sort((a, b) => (b.play_count || 0) - (a.play_count || 0));
    }
    if (sortBy === "newest") {
      return [...list].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
    return [...list].sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  }, [games, searchQuery, selectedCategory, onlyLive, onlyAR, sortBy]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setOnlyLive(false);
    setOnlyAR(false);
    setSortBy("order");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* ── Seasonal Festival Banner ──────────────────────────────────────── */}
        <SeasonalBanner />

        {/* ── Hero Banner ───────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden border-b border-slate-200/60 bg-grid-subtle">
          <div className="container mx-auto py-10 md:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Copy */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-7 space-y-5"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-manabie-blue-light/50 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-manabie-blue shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-manabie-mint animate-pulse" />
                  Hệ sinh thái Manabie AI Lab · AR &amp; Tương tác lớp học
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-manabie-ink leading-[1.12]">
                  Kho Trò Chơi Giáo Dục{" "}
                  <span className="bg-gradient-to-r from-manabie-blue via-indigo-500 to-manabie-mint bg-clip-text text-transparent">
                    Manabie Edu Game
                  </span>
                </h1>

                <p className="max-w-2xl text-base sm:text-lg font-medium text-manabie-muted leading-relaxed">
                  Tập hợp trọn bộ các trò chơi tương tác &amp; thực tế ảo tăng cường (AR) thiết kế
                  riêng cho lớp học, hội thảo và tập huấn AI. Hỗ trợ trình chiếu trực tiếp, tải lên
                  và quản lý sản phẩm mới tập trung.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a href="#catalog" className="manabie-btn-primary">
                    <Gamepad2 className="h-4 w-4" />
                    Khám phá kho game
                  </a>
                  <Link href="/submit" className="manabie-btn-orange">
                    <UploadCloud className="h-4 w-4" />
                    Đóng góp / Upload game
                  </Link>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-manabie-ink shadow-sm transition hover:border-manabie-blue hover:text-manabie-blue"
                  >
                    <Wand2 className="h-4 w-4" />
                    Quản trị kho
                  </Link>
                </div>

                {/* KPI Mini Row */}
                <div className="grid grid-cols-3 gap-3 max-w-lg pt-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm">
                    <p className="text-2xl font-extrabold text-manabie-blue">{stats.total}</p>
                    <p className="text-[11px] font-bold text-manabie-muted">Sản phẩm giáo dục</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm">
                    <p className="text-2xl font-extrabold text-manabie-mint-dark">
                      {stats.arCount}
                    </p>
                    <p className="text-[11px] font-bold text-manabie-muted">Trò chơi AR Camera</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm">
                    <p className="text-2xl font-extrabold text-manabie-orange-dark">
                      {formatNumber(stats.totalPlays)}
                    </p>
                    <p className="text-[11px] font-bold text-manabie-muted">Lượt tương tác</p>
                  </div>
                </div>
              </motion.div>

              {/* Right Spotlight Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="lg:col-span-5 relative"
              >
                <div className="relative rounded-3xl border border-white bg-white/90 p-3 shadow-card">
                  {featuredGame ? (
                    <div className="overflow-hidden rounded-2xl">
                      <div className="relative aspect-video overflow-hidden bg-manabie-blue-soft">
                        <img
                          src={featuredGame.thumbnail_url || "/thumbnails/keo-co-ai.jpg"}
                          alt={featuredGame.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/10 to-transparent" />
                        <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-manabie-orange px-3 py-1 text-[11px] font-extrabold text-white shadow">
                          <Sparkles className="h-3 w-3" />
                          Tiêu điểm
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                          <div className="min-w-0">
                            <p className="text-base font-extrabold truncate">
                              {featuredGame.title}
                            </p>
                            <p className="text-xs text-white/85 line-clamp-1">
                              {featuredGame.subtitle}
                            </p>
                          </div>
                          <button
                            onClick={() => handlePlay(featuredGame)}
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-manabie-mint px-3.5 py-2 text-xs font-extrabold text-white shadow hover:brightness-110 transition"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Chơi
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-3 flex items-center justify-between gap-3 px-1 pb-1">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/mascot/mana-action.png"
                        alt="Mana Mascot"
                        className="h-11 w-11 rounded-2xl bg-manabie-blue-soft object-contain p-1"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-manabie-ink">
                          Sẵn sàng trình chiếu lớp học
                        </p>
                        <p className="text-[11px] font-medium text-manabie-muted">
                          {stats.liveCount} / {stats.total} game đang hoạt động trực tuyến
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold border",
                        source === "supabase"
                          ? "bg-manabie-mint-soft text-manabie-mint-dark border-manabie-mint/30"
                          : "bg-manabie-blue-soft text-manabie-blue border-manabie-blue-light/40"
                      )}
                      title={
                        source === "supabase"
                          ? "Đang đồng bộ trực tiếp với Supabase"
                          : "Đang dùng dữ liệu kho Manabie tích hợp (chạy supabase/schema.sql để bật đồng bộ DB)"
                      }
                    >
                      <Database className="h-3 w-3" />
                      {source === "supabase" ? "Supabase Live" : "Ready"}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── Catalog Section ───────────────────────────────────────────────── */}
        <section id="catalog" className="container mx-auto py-10 md:py-12 space-y-6">
          {/* Header + Filter Controls */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-manabie-ink">
                Danh mục sản phẩm AR &amp; Tương tác
              </h2>
              <p className="mt-1 text-sm font-medium text-manabie-muted">
                Chọn trò chơi để khởi chạy trực tiếp trên trình duyệt hoặc xem hướng dẫn sư phạm
                chi tiết.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-manabie-muted">
              <span>Sắp xếp:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "order" | "popular" | "newest")}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-manabie-ink focus:border-manabie-blue focus:outline-none"
              >
                <option value="order">Thứ tự đề xuất</option>
                <option value="popular">Lượt chơi nhiều nhất</option>
                <option value="newest">Mới cập nhật</option>
              </select>
            </div>
          </div>

          {/* Search & Chips Card */}
          <div className="manabie-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo tên trò chơi, chủ đề AI, cảm xúc, AR..."
                  className="manabie-input pl-11"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setOnlyAR((prev) => !prev)}
                  className={cn(
                    "inline-flex h-11 items-center gap-1.5 rounded-2xl border px-4 text-xs font-bold transition-all",
                    onlyAR
                      ? "border-manabie-blue bg-manabie-blue text-white shadow-sm"
                      : "border-slate-200 bg-white text-manabie-ink hover:border-manabie-blue"
                  )}
                >
                  <Camera className="h-3.5 w-3.5" />
                  Chỉ AR Camera
                </button>
                <button
                  onClick={() => setOnlyLive((prev) => !prev)}
                  className={cn(
                    "inline-flex h-11 items-center gap-1.5 rounded-2xl border px-4 text-xs font-bold transition-all",
                    onlyLive
                      ? "border-manabie-mint bg-manabie-mint text-white shadow-sm"
                      : "border-slate-200 bg-white text-manabie-ink hover:border-manabie-mint"
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      onlyLive ? "bg-white" : "bg-manabie-mint"
                    )}
                  />
                  Chơi ngay (Live)
                </button>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {FILTER_TABS.map((tab) => {
                const count =
                  tab.value === "all"
                    ? games.length
                    : games.filter((g) => g.category === tab.value).length;
                const active = selectedCategory === tab.value;
                return (
                  <button
                    key={tab.value}
                    onClick={() => setSelectedCategory(tab.value)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all",
                      active
                        ? "bg-manabie-blue text-white shadow-sm"
                        : "bg-slate-100 text-manabie-muted hover:bg-slate-200/80 hover:text-manabie-ink"
                    )}
                  >
                    {tab.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px]",
                        active ? "bg-white/20 text-white" : "bg-white text-manabie-muted"
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}

              {(searchQuery || selectedCategory !== "all" || onlyAR || onlyLive) && (
                <button
                  onClick={resetFilters}
                  className="ml-auto inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-[380px] rounded-3xl border border-slate-200 bg-white/70 animate-pulse"
                />
              ))}
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="manabie-card flex flex-col items-center justify-center py-16 px-6 text-center">
              <img
                src="/mascot/mana-inspect.png"
                alt="Không tìm thấy"
                className="h-28 w-28 object-contain mb-4"
              />
              <h3 className="text-xl font-extrabold text-manabie-ink">
                Không tìm thấy trò chơi phù hợp
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-manabie-muted">
                Hãy thử từ khóa khác hoặc đặt lại bộ lọc danh mục để xem toàn bộ kho sản phẩm
                Manabie.
              </p>
              <button onClick={resetFilters} className="manabie-btn-primary mt-5">
                <RotateCcw className="h-4 w-4" />
                Xem tất cả trò chơi
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game, idx) => (
                <GameCard key={game.id} game={game} index={idx} onPlay={handlePlay} />
              ))}
            </div>
          )}

          {/* Virtual Gallery 3D AI Exhibition Spotlight */}
          <div className="mt-12 manabie-card overflow-hidden border-manabie-mint/40">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 relative aspect-video lg:aspect-auto lg:h-full min-h-[220px] bg-gradient-to-br from-manabie-blue-soft via-white to-manabie-mint-soft overflow-hidden">
                <img
                  src="/thumbnails/virtual-gallery-3d.jpg"
                  alt="Triển lãm số AI 3D — Manabie Virtual Gallery"
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-manabie-mint-dark shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-manabie-mint animate-pulse" />
                  Không gian 3D Trực tuyến
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-manabie-blue-soft px-3 py-1 text-xs font-extrabold text-manabie-blue">
                  <Sparkles className="h-3.5 w-3.5" />
                  Xưởng tranh AI &amp; Virtual Gallery 3D
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-manabie-ink">
                  Triển lãm số AI — Virtual Gallery 3D
                </h3>

                <p className="text-sm sm:text-base font-medium text-manabie-muted leading-relaxed">
                  Bước vào phòng triển lãm 3D tương tác (Three.js) theo chuẩn Manabie để trưng bày
                  tranh vẽ kỹ thuật số, sản phẩm AI, trang web học sinh (Link, HTML, ZIP) và tham
                  quan cùng cả lớp theo nhiều chủ đề mùa lễ hội.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={config.virtual_gallery_url || "https://virtual-gallery-five.vercel.app/"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="manabie-btn-mint"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Vào {config.virtual_gallery_label || "Triển lãm số AI"}
                  </a>
                  <a
                    href="https://github.com/hoang-tuannguyen-manabie/Virtual-gallery"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-manabie-ink shadow-sm transition hover:border-manabie-blue hover:text-manabie-blue"
                  >
                    <Github className="h-4 w-4" />
                    Mã nguồn GitHub
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Upload Callout */}
          <div className="mt-12 overflow-hidden rounded-3xl border border-manabie-blue-light/40 bg-gradient-to-r from-manabie-blue via-indigo-600 to-manabie-blue p-6 sm:p-10 text-white shadow-card">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                <img
                  src="/mascot/mana-nurture.png"
                  alt="Mana Mascot"
                  className="h-24 w-24 shrink-0 rounded-3xl bg-white/15 p-2 object-contain backdrop-blur-sm"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">
                    <Sparkles className="h-3 w-3" />
                    Dành cho Giáo viên &amp; Đội ngũ Sản phẩm
                  </span>
                  <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold">
                    Bạn có trò chơi giáo dục mới?
                  </h3>
                  <p className="mt-1.5 max-w-xl text-sm text-white/85">
                    Gửi đường dẫn trò chơi AR/Web hoặc tải lên gói sản phẩm mới để quản trị viên
                    xét duyệt và xuất bản lên kho chung Manabie.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <Link
                  href="/submit"
                  className="manabie-btn-orange whitespace-nowrap"
                >
                  <UploadCloud className="h-4 w-4" />
                  Gửi game ngay
                </Link>
                <Link
                  href="/admin/upload"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-manabie-blue shadow hover:bg-slate-50 transition whitespace-nowrap"
                >
                  Admin Upload
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <GamePlayerModal game={playingGame} onClose={() => setPlayingGame(null)} />
    </div>
  );
}
