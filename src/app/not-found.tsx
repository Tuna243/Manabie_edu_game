import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="container mx-auto flex-1 flex items-center justify-center py-16">
        <div className="manabie-card max-w-md w-full p-10 text-center space-y-4">
          <img
            src="/mascot/mana-inspect.png"
            alt="Mana"
            className="mx-auto h-28 w-28 object-contain"
          />
          <p className="text-5xl font-extrabold text-manabie-blue">404</p>
          <h1 className="text-xl font-extrabold text-manabie-ink">Không tìm thấy trang</h1>
          <p className="text-sm text-manabie-muted">
            Trang bạn tìm không tồn tại hoặc đã được di chuyển.
          </p>
          <Link href="/" className="manabie-btn-primary mt-2">
            <ArrowLeft className="h-4 w-4" />
            Về trang chủ
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
