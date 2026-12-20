"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Camera,
  ExternalLink,
  RotateCcw,
  Search,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GameCard } from "@/components/games/GameCard";
import { FeaturedCarousel } from "@/components/games/FeaturedCarousel";
import { GamePlayerModal } from "@/components/games/GamePlayerModal";
import { SeasonalBanner } from "@/components/theme/SeasonalBanner";
import { useHubTheme } from "@/contexts/ThemeContext";
import { fetchGames, recordGamePlay } from "@/lib/games-repository";
import { EduGame, GameCategory } from "@/types/game";
import { cn } from "@/lib/utils";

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
    setGames((prev) =>
      prev.map((g) => (g.id === game.id ? { ...g, play_count: (g.play_count || 0) + 1 } : g))
    );
    recordGamePlay(game, "hub").catch(() => {});
  };

  const carouselGames = useMemo(() => {
    const featured = games.filter((g) => g.is_featured);
    if (featured.length > 0) return featured;
    return games.slice(0, 4);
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

        {/* ── Featured Games Carousel ───────────────────────────────────────── */}
        {loading ? (
          <section className="container mx-auto pt-6 pb-2 sm:pt-8">
            <div className="aspect-[16/10] sm:aspect-[21/9] w-full rounded-[2rem] bg-white/75 animate-pulse border border-slate-200" />
          </section>
        ) : (
          <FeaturedCarousel games={carouselGames} onPlay={handlePlay} />
        )}

        {/* ── Catalog Section ───────────────────────────────────────────────── */}
        <section id="catalog" className="container mx-auto py-8 md:py-10 space-y-6">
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
                    Gửi đường dẫn trò chơi AR/Web hoặc đóng góp sản phẩm mới để cùng lan tỏa lên
                    kho trò chơi Manabie.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <Link href="/submit" className="manabie-btn-orange whitespace-nowrap">
                  <UploadCloud className="h-4 w-4" />
                  Gửi game ngay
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
