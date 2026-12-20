"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { GameForm } from "@/components/games/GameForm";
import { createGame } from "@/lib/games-repository";
import { GameInput } from "@/types/game";

export default function AdminUploadPage() {
  const router = useRouter();

  const handleCreate = async (data: GameInput) => {
    try {
      const { game, source } = await createGame(data);
      toast.success(
        source === "supabase"
          ? `Đã tạo và đồng bộ "${game.title}" lên Supabase!`
          : `Đã thêm "${game.title}" vào kho trò chơi!`
      );
      router.push("/admin/games");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Tạo trò chơi thất bại");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink">
          Upload / Thêm trò chơi mới
        </h1>
        <p className="text-sm text-manabie-muted">
          Tạo hồ sơ trò chơi AR / Web mới, tải ảnh bìa 16:9 và xuất bản trực tiếp lên kho sản
          phẩm Manabie.
        </p>
      </div>

      <GameForm
        submitLabel="Xuất bản trò chơi"
        onSubmit={handleCreate}
        onCancel={() => router.push("/admin/games")}
      />
    </div>
  );
}
