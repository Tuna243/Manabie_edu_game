"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Database,
  Gamepad2,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Palette,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin-manabie-hub", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/games", label: "Quản lý game", icon: Gamepad2, exact: false },
  { href: "/admin/upload", label: "Upload game mới", icon: UploadCloud, exact: false },
  { href: "/admin/submissions", label: "Duyệt đề xuất", icon: Inbox, exact: false },
  { href: "/admin/appearance", label: "Giao diện lễ hội", icon: Palette, exact: false },
  { href: "/admin/settings", label: "Cơ sở dữ liệu & SQL", icon: Database, exact: false },
];

interface AdminShellProps {
  children: React.ReactNode;
  allowLoginForm?: boolean;
}

export function AdminShell({ children, allowLoginForm = false }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, isLoading, user, login, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isSecretLoginRoute = allowLoginForm || pathname === "/admin-manabie-hub";

  useEffect(() => {
    if (!isLoading && !isAdmin && !isSecretLoginRoute) {
      router.replace("/");
    }
  }, [isLoading, isAdmin, isSecretLoginRoute, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      toast.error(res.error || "Đăng nhập thất bại");
    } else {
      toast.success("Đăng nhập cổng quản trị thành công!");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-manabie-blue" />
      </div>
    );
  }

  if (!isAdmin) {
    if (!isSecretLoginRoute) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-manabie-blue" />
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-manabie-muted hover:text-manabie-blue transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay về trang kho game
        </Link>

        <div className="manabie-card w-full max-w-md p-8 space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-manabie-blue-soft border border-manabie-blue-light/40">
              <Lock className="h-7 w-7 text-manabie-blue" />
            </div>
            <h1 className="text-2xl font-extrabold text-manabie-ink">
              Quản Trị Kho Game Manabie
            </h1>
            <p className="mt-1.5 text-sm text-manabie-muted">
              Vui lòng nhập tài khoản quản trị để tiếp tục.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Email quản trị</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email quản trị"
                className="manabie-input"
                autoComplete="username"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Mật khẩu</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu quản trị"
                className="manabie-input"
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" disabled={submitting} className="manabie-btn-primary w-full">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Đăng nhập quản trị
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="flex h-full flex-col p-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 px-2 py-2 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-manabie-blue-soft border border-manabie-blue-light/40">
              <img src="/brand/manabie-app.svg" alt="Manabie" className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-manabie-ink">Manabie Hub</p>
              <p className="text-[11px] font-bold text-manabie-mint-dark">Admin Console</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href || pathname === "/admin"
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-all",
                    active
                      ? "bg-manabie-blue text-white shadow-sm"
                      : "text-manabie-muted hover:bg-slate-100 hover:text-manabie-ink"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="hidden lg:block mt-auto pt-6 space-y-2 border-t border-slate-100">
            <div className="rounded-2xl bg-slate-50 px-3.5 py-2.5">
              <p className="text-[11px] font-bold text-manabie-muted">Đang đăng nhập</p>
              <p className="truncate text-xs font-extrabold text-manabie-ink">{user?.email}</p>
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-manabie-muted hover:bg-slate-100 hover:text-manabie-blue transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Xem trang sản phẩm
            </Link>
            <button
              onClick={() => {
                logout();
                toast.info("Đã đăng xuất khỏi trang quản trị");
                router.push("/");
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
    </div>
  );
}
