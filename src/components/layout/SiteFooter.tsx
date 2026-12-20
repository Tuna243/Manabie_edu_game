import Link from "next/link";
import { Sparkles } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/80 backdrop-blur-sm">
      <div className="container mx-auto py-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-manabie-blue-soft border border-manabie-blue-light/40">
            <img src="/brand/manabie-app.svg" alt="Manabie" className="h-6 w-6 object-contain" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-manabie-ink">Manabie Edu Game Hub</p>
            <p className="text-xs text-manabie-muted">
              Hệ sinh thái trò chơi tương tác &amp; AR phục vụ lớp học và tập huấn AI
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-manabie-muted">
          <Link href="/" className="hover:text-manabie-blue transition-colors">
            Kho sản phẩm AR
          </Link>
          <a
            href="https://virtual-gallery-five.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-manabie-mint-dark transition-colors"
          >
            Triển lãm số AI 3D
          </a>
          <Link href="/submit" className="hover:text-manabie-blue transition-colors">
            Đóng góp trò chơi
          </Link>
          <Link href="/admin" className="hover:text-manabie-blue transition-colors">
            Cổng quản trị
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-manabie-mint-soft px-2.5 py-1 text-manabie-mint-dark">
            <Sparkles className="h-3 w-3" />
            Manabie AI Lab
          </span>
        </div>
      </div>
    </footer>
  );
}
