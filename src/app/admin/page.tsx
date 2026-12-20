"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Database,
  Gamepad2,
  Inbox,
  Palette,
  Play,
  UploadCloud,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  checkSupabaseSchemaStatus,
  fetchGames,
  fetchSubmissions,
} from "@/lib/games-repository";
import { EduGame, GameSubmission } from "@/types/game";
import { formatNumber } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [games, setGames] = useState<EduGame[]>([]);
  const [submissions, setSubmissions] = useState<GameSubmission[]>([]);
  const [schemaStatus, setSchemaStatus] = useState({
    connected: false,
    gamesTableReady: false,
    submissionsTableReady: false,
    storageReady: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [gamesRes, subRes, status] = await Promise.all([
        fetchGames({ includeDrafts: true }),
        fetchSubmissions(),
        checkSupabaseSchemaStatus(),
      ]);
      setGames(gamesRes.games);
      setSubmissions(subRes.submissions);
      setSchemaStatus(status);
      setLoading(false);
    }
    load();
  }, []);

  const stats = useMemo(() => {
    const published = games.filter((g) => g.status === "published").length;
    const arCount = games.filter((g) => g.game_type === "ar").length;
    const totalPlays = games.reduce((sum, g) => sum + (g.play_count || 0), 0);
    const pendingSubs = submissions.filter((s) => s.status === "pending").length;
    return { total: games.length, published, arCount, totalPlays, pendingSubs };
  }, [games, submissions]);

  const chartData = useMemo(() => {
    return [...games]
      .sort((a, b) => (b.play_count || 0) - (a.play_count || 0))
      .slice(0, 6)
      .map((g) => ({
        name: g.title.length > 16 ? `${g.title.slice(0, 15)}…` : g.title,
        plays: g.play_count || 0,
      }));
  }, [games]);

  const needsSchemaSetup =
    !schemaStatus.gamesTableReady || !schemaStatus.submissionsTableReady;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink">
            Tổng quan kho trò chơi
          </h1>
          <p className="text-sm text-manabie-muted">
            Quản lý sản phẩm giáo dục AR, lượt tương tác và trạng thái cơ sở dữ liệu Supabase.
          </p>
        </div>

        <Link href="/admin/upload" className="manabie-btn-primary">
          <UploadCloud className="h-4 w-4" />
          Upload trò chơi mới
        </Link>
      </div>

      {/* Schema Status Banner */}
      {!loading && needsSchemaSetup ? (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-extrabold text-amber-900">
                Supabase chưa khởi tạo bảng dữ liệu
              </p>
              <p className="mt-0.5 text-xs text-amber-800 leading-relaxed">
                Hệ thống đang hiển thị 5 trò chơi AR mặc định và lưu tạm cục bộ. Hãy chạy file{" "}
                <code>supabase/schema.sql</code> trong Supabase SQL Editor để kích hoạt đồng bộ
                dữ liệu thời gian thực và upload ảnh Storage.
              </p>
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="shrink-0 rounded-2xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700 transition"
          >
            Mở hướng dẫn SQL
          </Link>
        </div>
      ) : !loading ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-manabie-mint/40 bg-manabie-mint-soft px-4 py-3 text-xs font-bold text-manabie-mint-dark">
          <CheckCircle2 className="h-4 w-4" />
          Đã kết nối và đồng bộ đầy đủ bảng dữ liệu với Supabase!
        </div>
      ) : null}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="manabie-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-manabie-muted">Tổng số game</span>
            <Gamepad2 className="h-4 w-4 text-manabie-blue" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-manabie-ink">{stats.total}</p>
          <p className="mt-1 text-[11px] font-semibold text-manabie-mint-dark">
            {stats.published} đang công khai
          </p>
        </div>

        <div className="manabie-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-manabie-muted">Game AR Camera</span>
            <Camera className="h-4 w-4 text-manabie-mint-dark" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-manabie-ink">{stats.arCount}</p>
          <p className="mt-1 text-[11px] font-semibold text-manabie-muted">
            Nhận diện tay &amp; khuôn mặt
          </p>
        </div>

        <div className="manabie-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-manabie-muted">Tổng lượt chơi</span>
            <Play className="h-4 w-4 text-manabie-orange-dark" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-manabie-ink">
            {formatNumber(stats.totalPlays)}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-manabie-muted">
            Tích lũy trên toàn kho
          </p>
        </div>

        <div className="manabie-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-manabie-muted">Đề xuất chờ duyệt</span>
            <Inbox className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-manabie-ink">{stats.pendingSubs}</p>
          <Link
            href="/admin/submissions"
            className="mt-1 inline-block text-[11px] font-bold text-manabie-blue hover:underline"
          >
            Xem danh sách →
          </Link>
        </div>
      </div>

      {/* Chart + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 manabie-card p-6">
          <h2 className="text-base font-extrabold text-manabie-ink mb-4">
            Thống kê lượt chơi theo sản phẩm
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#6B7894", fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6B7894", fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E2E8F0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="plays" name="Lượt chơi" fill="#395AD2" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 manabie-card p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-manabie-ink">Thao tác nhanh</h2>
            <Link
              href="/admin/upload"
              className="flex items-center gap-3 rounded-2xl bg-manabie-blue-soft p-3.5 text-sm font-bold text-manabie-blue hover:bg-indigo-100 transition"
            >
              <UploadCloud className="h-5 w-5" />
              Thêm / Upload game mới
            </Link>
            <Link
              href="/admin/appearance"
              className="flex items-center gap-3 rounded-2xl bg-amber-50 p-3.5 text-sm font-bold text-amber-800 hover:bg-amber-100 transition"
            >
              <Palette className="h-5 w-5 text-amber-600" />
              Đổi giao diện mùa lễ hội
            </Link>
            <Link
              href="/admin/games"
              className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 text-sm font-bold text-manabie-ink hover:bg-slate-100 transition"
            >
              <Gamepad2 className="h-5 w-5 text-manabie-mint-dark" />
              Chỉnh sửa danh mục game
            </Link>
            <Link
              href="/admin/settings"
              className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 text-sm font-bold text-manabie-ink hover:bg-slate-100 transition"
            >
              <Database className="h-5 w-5 text-manabie-orange-dark" />
              Kiểm tra Supabase &amp; SQL
            </Link>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3">
            <img
              src="/mascot/mana-action.png"
              alt="Mana"
              className="h-12 w-12 object-contain"
            />
            <p className="text-xs font-medium text-manabie-muted leading-snug">
              Mọi thay đổi đều ưu tiên đồng bộ lên Supabase khi bảng dữ liệu sẵn sàng.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
