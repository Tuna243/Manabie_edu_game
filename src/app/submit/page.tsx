"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ImagePlus, Loader2, Send, Upload } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createSubmission, uploadAssetFile } from "@/lib/games-repository";
import {
  CATEGORY_META,
  CONTROL_MODE_META,
  ControlMode,
  GAME_TYPE_META,
  GameCategory,
  GameType,
} from "@/types/game";

const ALL_CATEGORIES = Object.keys(CATEGORY_META) as GameCategory[];
const ALL_CONTROLS = Object.keys(CONTROL_MODE_META) as ControlMode[];
const ALL_TYPES = Object.keys(GAME_TYPE_META) as GameType[];

export default function SubmitGamePage() {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<GameCategory>("ar-hand");
  const [gameType, setGameType] = useState<GameType>("ar");
  const [controlModes, setControlModes] = useState<ControlMode[]>(["hand-ar"]);
  const [playUrl, setPlayUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [gradeLevel, setGradeLevel] = useState("Giáo viên & Học sinh");
  const [durationMinutes, setDurationMinutes] = useState("5");
  const [playerCount, setPlayerCount] = useState("Cả lớp");
  const [objectives, setObjectives] = useState("");
  const [instructions, setInstructions] = useState("");
  const [submitterName, setSubmitterName] = useState("");
  const [submitterEmail, setSubmitterEmail] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const toggleControl = (mode: ControlMode) => {
    setControlModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file hình ảnh");
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadAssetFile(file, "thumbnails");
      setThumbnailUrl(url);
      toast.success("Đã tải ảnh bìa lên!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !submitterName.trim() || !submitterEmail.trim()) {
      toast.error("Vui lòng điền đầy đủ các trường bắt buộc (*)");
      return;
    }

    setSubmitting(true);
    try {
      const { source } = await createSubmission({
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        description: description.trim(),
        category,
        tags: ["Đóng góp mới", gameType === "ar" ? "AR Camera" : "Web Interactive"],
        game_type: gameType,
        control_modes: controlModes.length > 0 ? controlModes : ["mouse"],
        play_url: playUrl.trim() || null,
        github_url: githubUrl.trim() || null,
        thumbnail_url: thumbnailUrl.trim() || null,
        grade_level: gradeLevel.trim() || "Giáo viên & Học sinh",
        duration_minutes: Math.max(1, Number(durationMinutes) || 5),
        player_count: playerCount.trim() || "Cả lớp",
        learning_objectives: objectives
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        instructions: instructions
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        submitter_name: submitterName.trim(),
        submitter_email: submitterEmail.trim(),
        package_url: null,
      });

      toast.success(
        source === "supabase"
          ? "Đã gửi trò chơi lên hệ thống Supabase chờ duyệt!"
          : "Đã ghi nhận đề xuất trò chơi thành công!"
      );
      setDone(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gửi đề xuất thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="container mx-auto flex-1 py-10 max-w-4xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-manabie-muted hover:bg-white hover:text-manabie-blue transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại kho game
        </Link>

        {done ? (
          <div className="manabie-card p-10 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-manabie-mint-soft text-manabie-mint-dark">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink">
              Cảm ơn bạn đã đóng góp!
            </h1>
            <p className="mx-auto max-w-lg text-sm text-manabie-muted">
              Trò chơi <strong>{title}</strong> đã được đưa vào hàng đợi xét duyệt của đội ngũ
              Manabie Edu Game Hub.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-3">
              <Link href="/" className="manabie-btn-primary">
                Về trang kho sản phẩm
              </Link>
              <button
                onClick={() => {
                  setDone(false);
                  setTitle("");
                  setSubtitle("");
                  setDescription("");
                  setPlayUrl("");
                  setGithubUrl("");
                }}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-manabie-ink hover:bg-slate-50"
              >
                Gửi thêm game khác
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="manabie-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-5 bg-gradient-to-r from-white to-manabie-blue-soft/60">
              <img
                src="/mascot/mana-explore.png"
                alt="Mana"
                className="h-24 w-24 shrink-0 object-contain"
              />
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink">
                  Đóng góp / Upload Trò Chơi Mới
                </h1>
                <p className="mt-1.5 text-sm text-manabie-muted">
                  Chia sẻ trò chơi tương tác, AR hoặc quiz giáo dục của bạn để đồng nghiệp và học
                  sinh Manabie cùng trải nghiệm trong lớp học.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="manabie-card p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-manabie-ink">Họ tên người gửi *</label>
                  <input
                    value={submitterName}
                    onChange={(e) => setSubmitterName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="manabie-input"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-manabie-ink">Email liên hệ *</label>
                  <input
                    type="email"
                    value={submitterEmail}
                    onChange={(e) => setSubmitterEmail(e.target.value)}
                    placeholder="ten@manabie.com"
                    className="manabie-input"
                    required
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">Tên trò chơi *</label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ví dụ: Đấu Trường Prompt AR"
                      className="manabie-input"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">Danh mục</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as GameCategory)}
                      className="manabie-input"
                    >
                      {ALL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {CATEGORY_META[c].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-manabie-ink">Mô tả ngắn</label>
                  <input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Tóm tắt 1 dòng hấp dẫn về trò chơi"
                    className="manabie-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-manabie-ink">
                    Mô tả chi tiết &amp; Giá trị sư phạm *
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả cách chơi, nội dung bài học tích hợp và lưu ý khi trình chiếu..."
                    className="manabie-textarea"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">
                      Link chơi trực tuyến (Live URL)
                    </label>
                    <input
                      value={playUrl}
                      onChange={(e) => setPlayUrl(e.target.value)}
                      placeholder="https://my-game.vercel.app"
                      className="manabie-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">Link GitHub</label>
                    <input
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="manabie-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">Loại game</label>
                    <select
                      value={gameType}
                      onChange={(e) => setGameType(e.target.value as GameType)}
                      className="manabie-input"
                    >
                      {ALL_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {GAME_TYPE_META[t].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">Thời lượng (phút)</label>
                    <input
                      type="number"
                      min={1}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      className="manabie-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">Số người chơi</label>
                    <input
                      value={playerCount}
                      onChange={(e) => setPlayerCount(e.target.value)}
                      className="manabie-input"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-manabie-ink">Chế độ điều khiển</label>
                  <div className="flex flex-wrap gap-2">
                    {ALL_CONTROLS.map((mode) => {
                      const active = controlModes.includes(mode);
                      return (
                        <button
                          type="button"
                          key={mode}
                          onClick={() => toggleControl(mode)}
                          className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                            active
                              ? "bg-manabie-blue text-white"
                              : "bg-slate-100 text-manabie-muted hover:bg-slate-200"
                          }`}
                        >
                          {CONTROL_MODE_META[mode].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-manabie-ink">Đối tượng phù hợp</label>
                  <input
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    className="manabie-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">
                      Mục tiêu sư phạm (mỗi dòng 1 ý)
                    </label>
                    <textarea
                      rows={3}
                      value={objectives}
                      onChange={(e) => setObjectives(e.target.value)}
                      className="manabie-textarea"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-manabie-ink">
                      Hướng dẫn chơi (mỗi dòng 1 bước)
                    </label>
                    <textarea
                      rows={3}
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      className="manabie-textarea"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-manabie-ink flex items-center gap-1.5">
                    <ImagePlus className="h-4 w-4 text-manabie-blue" />
                    Ảnh bìa xem trước (tùy chọn)
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-manabie-blue-light bg-manabie-blue-soft/60 px-4 py-2.5 text-xs font-bold text-manabie-blue hover:bg-manabie-blue-soft transition">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {uploading ? "Đang tải..." : "Upload ảnh"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      value={thumbnailUrl}
                      onChange={(e) => setThumbnailUrl(e.target.value)}
                      placeholder="Hoặc dán URL ảnh bìa..."
                      className="manabie-input flex-1"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" disabled={submitting} className="manabie-btn-orange">
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Gửi đề xuất trò chơi
                </button>
              </div>
            </form>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
