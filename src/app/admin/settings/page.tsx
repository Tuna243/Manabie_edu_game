"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Copy, Database, ExternalLink, Palette, RefreshCw, RotateCcw, XCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { checkSupabaseSchemaStatus, resetLocalDemoData } from "@/lib/games-repository";
import { SUPABASE_URL } from "@/lib/supabase";

export default function AdminSettingsPage() {
  const [status, setStatus] = useState({
    connected: false,
    gamesTableReady: false,
    submissionsTableReady: false,
    storageReady: false,
  });
  const [sql, setSql] = useState("");
  const [checking, setChecking] = useState(true);

  const checkAll = async () => {
    setChecking(true);
    const [st, sqlText] = await Promise.all([
      checkSupabaseSchemaStatus(),
      fetch("/api/schema-sql")
        .then((r) => (r.ok ? r.text() : ""))
        .catch(() => ""),
    ]);
    setStatus(st);
    setSql(sqlText);
    setChecking(false);
  };

  useEffect(() => {
    checkAll();
  }, []);

  const copySql = async () => {
    if (!sql) return;
    try {
      await navigator.clipboard.writeText(sql);
      toast.success("Đã sao chép SQL Schema! Hãy dán vào Supabase SQL Editor.");
    } catch {
      toast.error("Không thể sao chép SQL");
    }
  };

  const StatusRow = ({ label, ok }: { label: string; ok: boolean }) => (
    <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
      <span className="text-sm font-bold text-manabie-ink">{label}</span>
      {ok ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-manabie-mint-soft px-3 py-1 text-xs font-bold text-manabie-mint-dark">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Sẵn sàng
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
          <XCircle className="h-3.5 w-3.5" />
          Chưa khởi tạo
        </span>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink">
            Cơ sở dữ liệu Supabase &amp; SQL Schema
          </h1>
          <p className="text-sm text-manabie-muted">
            Kiểm tra kết nối Supabase và sao chép script khởi tạo bảng, RLS, Storage &amp; dữ liệu
            mẫu 5 game AR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/appearance"
            className="inline-flex items-center gap-2 rounded-2xl bg-manabie-blue-soft px-4 py-2.5 text-xs font-bold text-manabie-blue hover:bg-indigo-100 transition"
          >
            <Palette className="h-4 w-4" />
            Giao diện lễ hội
          </Link>
          <button
            onClick={checkAll}
            disabled={checking}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-manabie-ink hover:border-manabie-blue transition"
          >
            <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} />
            Kiểm tra lại
          </button>
        </div>
      </div>

      {/* Status Card */}
      <div className="manabie-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-manabie-blue" />
            <div>
              <p className="text-sm font-extrabold text-manabie-ink">Project URL</p>
              <p className="text-xs font-mono text-manabie-muted">{SUPABASE_URL}</p>
            </div>
          </div>

          <a
            href="https://supabase.com/dashboard/project/cnznqhuqzefjqdfdktpk/sql/new"
            target="_blank"
            rel="noopener noreferrer"
            className="manabie-btn-primary py-2.5 px-4 text-xs"
          >
            Mở Supabase SQL Editor
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <StatusRow label="Kết nối Supabase API" ok={status.connected} />
          <StatusRow label="Bảng dữ liệu games" ok={status.gamesTableReady} />
          <StatusRow label="Bảng dữ liệu game_submissions" ok={status.submissionsTableReady} />
          <StatusRow label="Storage Bucket game-assets" ok={status.storageReady} />
        </div>
      </div>

      {/* SQL Viewer */}
      <div className="manabie-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-manabie-ink">
              Script khởi tạo (supabase/schema.sql)
            </h2>
            <p className="text-xs text-manabie-muted">
              Chạy 1 lần trong SQL Editor để tạo bảng, RLS, RPC tăng lượt chơi, Storage bucket và
              nạp sẵn 5 trò chơi AR của Manabie.
            </p>
          </div>
          <button onClick={copySql} className="manabie-btn-mint py-2.5 px-4 text-xs">
            <Copy className="h-4 w-4" />
            Sao chép SQL
          </button>
        </div>

        <pre className="max-h-96 overflow-auto rounded-2xl bg-slate-900 p-4 text-[11px] leading-relaxed text-slate-100 font-mono">
          {sql || "Đang tải nội dung schema.sql..."}
        </pre>
      </div>

      {/* Reset Local Demo */}
      <div className="manabie-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-manabie-ink">Đặt lại dữ liệu xem trước cục bộ</p>
          <p className="text-xs text-manabie-muted">
            Khôi phục 5 trò chơi AR gốc trong bộ nhớ trình duyệt (không ảnh hưởng dữ liệu Supabase).
          </p>
        </div>
        <button
          onClick={() => {
            resetLocalDemoData();
            toast.success("Đã khôi phục dữ liệu mặc định cục bộ!");
          }}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-manabie-ink hover:bg-slate-50 transition"
        >
          <RotateCcw className="h-4 w-4" />
          Khôi phục mặc định
        </button>
      </div>
    </div>
  );
}
