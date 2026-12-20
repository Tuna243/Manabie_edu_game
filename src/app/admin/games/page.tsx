"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Edit3,
  ExternalLink,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { GameForm } from "@/components/games/GameForm";
import { deleteGame, fetchGames, updateGame } from "@/lib/games-repository";
import { CATEGORY_META, EduGame, GameInput } from "@/types/game";
import { cn, formatNumber } from "@/lib/utils";

export default function AdminGamesPage() {
  const [games, setGames] = useState<EduGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingGame, setEditingGame] = useState<EduGame | null>(null);

  const loadGames = async () => {
    setLoading(true);
    const res = await fetchGames({ includeDrafts: true });
    setGames(res.games);
    setLoading(false);
  };

  useEffect(() => {
    loadGames();
  }, []);

  const filtered = games.filter((g) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      g.title.toLowerCase().includes(q) ||
      g.slug.toLowerCase().includes(q) ||
      (g.author_name || "").toLowerCase().includes(q)
    );
  });

  const handleToggleFeatured = async (game: EduGame) => {
    try {
      const { game: updated } = await updateGame(game.id, {
        is_featured: !game.is_featured,
      });
      setGames((prev) => prev.map((g) => (g.id === game.id ? updated : g)));
      toast.success(
        updated.is_featured ? "Đã đánh dấu nổi bật" : "Đã bỏ đánh dấu nổi bật"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cập nhật thất bại");
    }
  };

  const handleDelete = async (game: EduGame) => {
    const ok = window.confirm(`Bạn chắc chắn muốn xóa trò chơi "${game.title}"?`);
    if (!ok) return;
    try {
      await deleteGame(game.id);
      setGames((prev) => prev.filter((g) => g.id !== game.id));
      toast.success("Đã xóa trò chơi");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xóa thất bại");
    }
  };

  const handleSaveEdit = async (data: GameInput) => {
    if (!editingGame) return;
    try {
      const { game: updated } = await updateGame(editingGame.id, data);
      setGames((prev) => prev.map((g) => (g.id === editingGame.id ? updated : g)));
      setEditingGame(null);
      toast.success("Đã cập nhật thông tin trò chơi!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cập nhật thất bại");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink">
            Quản lý trò chơi ({games.length})
          </h1>
          <p className="text-sm text-manabie-muted">
            Chỉnh sửa Live URL, ảnh bìa, trạng thái hiển thị hoặc đánh dấu trò chơi nổi bật.
          </p>
        </div>

        <Link href="/admin/upload" className="manabie-btn-primary">
          <UploadCloud className="h-4 w-4" />
          Thêm game mới
        </Link>
      </div>

      {/* Search */}
      <div className="manabie-card p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên game, slug hoặc tác giả..."
            className="manabie-input pl-11"
          />
        </div>
      </div>

      {/* Table */}
      <div className="manabie-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-extrabold uppercase tracking-wider text-manabie-muted">
              <tr>
                <th className="px-5 py-3.5">Trò chơi</th>
                <th className="px-4 py-3.5">Danh mục</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5">Live URL</th>
                <th className="px-4 py-3.5 text-center">Lượt chơi</th>
                <th className="px-4 py-3.5 text-center">Nổi bật</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-manabie-muted">
                    Đang tải danh sách trò chơi...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-manabie-muted">
                    Chưa có trò chơi phù hợp.
                  </td>
                </tr>
              ) : (
                filtered.map((game) => {
                  const meta = CATEGORY_META[game.category] || CATEGORY_META["ar-hand"];
                  return (
                    <tr key={game.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <img
                            src={game.thumbnail_url || "/thumbnails/keo-co-ai.jpg"}
                            alt={game.title}
                            className="h-12 w-20 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-extrabold text-manabie-ink truncate">
                              {game.title}
                            </p>
                            <p className="text-[11px] text-manabie-muted font-mono truncate">
                              /{game.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap",
                            meta.bgClass,
                            meta.textClass,
                            meta.borderClass
                          )}
                        >
                          {meta.shortLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold",
                            game.status === "published"
                              ? "bg-manabie-mint-soft text-manabie-mint-dark"
                              : game.status === "draft"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {game.status === "published"
                            ? "Công khai"
                            : game.status === "draft"
                              ? "Nháp"
                              : "Lưu trữ"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {game.play_url ? (
                          <a
                            href={game.play_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-manabie-blue hover:underline whitespace-nowrap"
                          >
                            Mở game
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">Chưa gắn URL</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center font-bold text-manabie-ink">
                        {formatNumber(game.play_count)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          onClick={() => handleToggleFeatured(game)}
                          className={cn(
                            "inline-flex h-8 w-8 items-center justify-center rounded-xl transition",
                            game.is_featured
                              ? "bg-manabie-orange text-white shadow-sm"
                              : "bg-slate-100 text-slate-400 hover:text-manabie-orange"
                          )}
                          title="Đổi trạng thái nổi bật"
                        >
                          <Sparkles className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingGame(game)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-manabie-blue-soft text-manabie-blue hover:bg-indigo-100 transition"
                            title="Chỉnh sửa"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(game)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                            title="Xóa"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingGame && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative my-8 w-full max-w-5xl rounded-3xl bg-manabie-paper p-5 sm:p-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-manabie-ink">
                  Chỉnh sửa: {editingGame.title}
                </h2>
                <p className="text-xs text-manabie-muted">Cập nhật thông tin và URL triển khai</p>
              </div>
              <button
                onClick={() => setEditingGame(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-manabie-ink hover:bg-slate-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <GameForm
              initialData={editingGame}
              submitLabel="Lưu thay đổi"
              onSubmit={handleSaveEdit}
              onCancel={() => setEditingGame(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
