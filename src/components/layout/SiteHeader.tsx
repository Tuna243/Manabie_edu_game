"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Gamepad2, LayoutDashboard, Menu, UploadCloud, X, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useHubTheme } from "@/contexts/ThemeContext";

const NAV_ITEMS = [
  { href: "/", label: "Kho Game", icon: Gamepad2 },
  { href: "/submit", label: "Gửi Game Mới", icon: UploadCloud },
  { href: "/admin", label: "Quản Lý", icon: LayoutDashboard },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAdmin } = useAuth();
  const { theme, config } = useHubTheme();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-xl transition-colors",
        theme.headerTintClass
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-manabie-blue-soft border border-manabie-blue-light/40 shadow-sm transition-transform group-hover:scale-105">
            <img
              src="/brand/manabie-app.svg"
              alt="Manabie"
              className="h-7 w-7 object-contain"
            />
            {theme.id !== "default" && (
              <span className="absolute -right-1.5 -top-1.5 text-xs drop-shadow">
                {theme.emoji}
              </span>
            )}
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-manabie-ink">
                Manabie
              </span>
              <span
                className="rounded-lg px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm"
                style={{
                  backgroundColor: theme.id === "default" ? "#3ACE85" : theme.primaryColor,
                }}
              >
                {theme.id === "default" ? "Edu Hub" : theme.footerBadgeLabel}
              </span>
            </div>
            <p className="text-[11px] font-medium text-manabie-muted hidden sm:block">
              Kho trò chơi giáo dục &amp; AR
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5 rounded-2xl bg-slate-100/80 p-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/games/")
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all",
                  active
                    ? "bg-white text-manabie-blue shadow-sm"
                    : "text-manabie-muted hover:text-manabie-ink hover:bg-white/60"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          {config.virtual_gallery_url && (
            <a
              href={config.virtual_gallery_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold text-manabie-mint-dark hover:bg-white/80 transition-all"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {config.virtual_gallery_label || "Triển lãm số AI"}
            </a>
          )}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {isAdmin && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-manabie-mint-soft px-3 py-1 text-xs font-bold text-manabie-mint-dark border border-manabie-mint/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </span>
          )}
          <Link href="/admin/upload" className="manabie-btn-primary py-2.5 px-4 text-xs">
            <UploadCloud className="h-4 w-4" />
            Upload Game
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-manabie-ink md:hidden"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/games/")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-bold transition-colors",
                    active
                      ? "bg-manabie-blue-soft text-manabie-blue"
                      : "text-manabie-muted hover:bg-slate-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            {config.virtual_gallery_url && (
              <a
                href={config.virtual_gallery_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-bold text-manabie-mint-dark hover:bg-slate-50"
              >
                <ExternalLink className="h-4 w-4" />
                {config.virtual_gallery_label || "Triển lãm số AI"}
              </a>
            )}
            <Link
              href="/admin/upload"
              onClick={() => setMobileOpen(false)}
              className="manabie-btn-primary mt-2 w-full"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Game Mới
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
