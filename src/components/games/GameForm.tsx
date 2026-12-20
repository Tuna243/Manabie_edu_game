"use client";

import { useState } from "react";
import { ImagePlus, Loader2, Save, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { uploadAssetFile } from "@/lib/games-repository";
import { slugify } from "@/lib/utils";
import {
  CATEGORY_META,
  CONTROL_MODE_META,
  ControlMode,
  EduGame,
  GAME_TYPE_META,
  GameCategory,
  GameInput,
  GameStatus,
  GameType,
} from "@/types/game";

interface GameFormProps {
  initialData?: EduGame | null;
  submitLabel?: string;
  onSubmit: (data: GameInput) => Promise<void>;
  onCancel?: () => void;
}

const ALL_CATEGORIES = Object.keys(CATEGORY_META) as GameCategory[];
const ALL_CONTROLS = Object.keys(CONTROL_MODE_META) as ControlMode[];
const ALL_TYPES = Object.keys(GAME_TYPE_META) as GameType[];

export function GameForm({
  initialData,
  submitLabel = "Lưu trò chơi",
  onSubmit,
  onCancel,
}: GameFormProps) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [category, setCategory] = useState<GameCategory>(initialData?.category || "ar-hand");
  const [gameType, setGameType] = useState<GameType>(initialData?.game_type || "ar");
  const [controlModes, setControlModes] = useState<ControlMode[]>(
    initialData?.control_modes || ["hand-ar"]
  );
  const [playUrl, setPlayUrl] = useState(initialData?.play_url || "");
  const [githubUrl, setGithubUrl] = useState(initialData?.github_url || "");
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialData?.thumbnail_url || "/thumbnails/keo-co-ai.jpg"
  );
  const [gradeLevel, setGradeLevel] = useState(
    initialData?.grade_level || "Giáo viên & Học sinh"
  );
  const [durationMinutes, setDurationMinutes] = useState(
    String(initialData?.duration_minutes || 5)
  );
  const [playerCount, setPlayerCount] = useState(
    initialData?.player_count || "1–2 đội / Cả lớp"
  );
  const [tagsText, setTagsText] = useState((initialData?.tags || ["AR Camera"]).join(", "));
  const [objectivesText, setObjectivesText] = useState(
    (initialData?.learning_objectives || []).join("\n")
  );
  const [instructionsText, setInstructionsText] = useState(
    (initialData?.instructions || []).join("\n")
  );
  const [techText, setTechText] = useState(
    (initialData?.tech_stack || ["React", "TypeScript", "MediaPipe"]).join(", ")
  );
  const [authorName, setAuthorName] = useState(initialData?.author_name || "Manabie AI Lab");
  const [status, setStatus] = useState<GameStatus>(initialData?.status || "published");
  const [isFeatured, setIsFeatured] = useState(initialData?.is_featured ?? false);
  const [embedAllowed, setEmbedAllowed] = useState(initialData?.embed_allowed ?? true);
  const [displayOrder, setDisplayOrder] = useState(String(initialData?.display_order ?? 10));

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!initialData) {
      setSlug(slugify(value));
    }
  };

  const toggleControl = (mode: ControlMode) => {
    setControlModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh (JPG, PNG, WebP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh vượt quá giới hạn 5MB");
      return;
    }
    setUploadingThumb(true);
    try {
      const { url, source } = await uploadAssetFile(file, "thumbnails");
      setThumbnailUrl(url);
      toast.success(
        source === "supabase"
          ? "Đã upload ảnh lên Supabase Storage!"
          : "Đã nạp ảnh xem trước cục bộ"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload ảnh thất bại");
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Vui lòng nhập tên trò chơi");
      return;
    }
    if (!description.trim()) {
      toast.error("Vui lòng nhập mô tả trò chơi");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        slug: slugify(slug || title),
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        description: description.trim(),
        category,
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        game_type: gameType,
        control_modes: controlModes.length > 0 ? controlModes : ["mouse"],
        play_url: playUrl.trim() || null,
        embed_allowed: embedAllowed,
        github_url: githubUrl.trim() || null,
        thumbnail_url: thumbnailUrl.trim() || null,
        grade_level: gradeLevel.trim() || "Giáo viên & Học sinh",
        duration_minutes: Math.max(1, Number(durationMinutes) || 5),
        player_count: playerCount.trim() || "Cả lớp",
        learning_objectives: objectivesText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        instructions: instructionsText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        tech_stack: techText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        status,
        is_featured: isFeatured,
        display_order: Number(displayOrder) || 10,
        author_name: authorName.trim() || "Manabie AI Lab",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-5">
          <div className="manabie-card p-6 space-y-4">
            <h3 className="text-base font-extrabold text-manabie-ink">Thông tin cơ bản</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">Tên trò chơi *</label>
                <input
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Ví dụ: Kéo Co Cùng AI"
                  className="manabie-input"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">Đường dẫn (slug)</label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  placeholder="keo-co-cung-ai"
                  className="manabie-input font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Mô tả ngắn (subtitle)</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="1 câu ngắn gọn giới thiệu điểm nổi bật của trò chơi"
                className="manabie-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Mô tả chi tiết *</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả gameplay, bối cảnh sư phạm, giá trị mang lại cho lớp học..."
                className="manabie-textarea"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">
                  URL chơi trực tuyến (Vercel / Netlify)
                </label>
                <input
                  value={playUrl}
                  onChange={(e) => setPlayUrl(e.target.value)}
                  placeholder="https://ten-game.vercel.app"
                  className="manabie-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">URL mã nguồn GitHub</label>
                <input
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="manabie-input"
                />
              </div>
            </div>
          </div>

          <div className="manabie-card p-6 space-y-4">
            <h3 className="text-base font-extrabold text-manabie-ink">
              Nội dung sư phạm &amp; Hướng dẫn
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">
                Mục tiêu học tập (mỗi dòng 1 ý)
              </label>
              <textarea
                rows={3}
                value={objectivesText}
                onChange={(e) => setObjectivesText(e.target.value)}
                placeholder={"Phân biệt AI và tự động hóa\nRèn phản xạ lớp học sôi nổi"}
                className="manabie-textarea"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">
                Hướng dẫn cách chơi (mỗi dòng 1 bước)
              </label>
              <textarea
                rows={4}
                value={instructionsText}
                onChange={(e) => setInstructionsText(e.target.value)}
                placeholder={"Bước 1: Cho phép quyền camera\nBước 2: Giơ tay chọn đáp án"}
                className="manabie-textarea"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">
                  Thẻ tags (cách nhau bằng dấu phẩy)
                </label>
                <input
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="AR Camera, Hand Tracking, AI"
                  className="manabie-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">
                  Công nghệ (cách nhau bằng dấu phẩy)
                </label>
                <input
                  value={techText}
                  onChange={(e) => setTechText(e.target.value)}
                  placeholder="React, TypeScript, MediaPipe"
                  className="manabie-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Thumbnail */}
          <div className="manabie-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-manabie-ink flex items-center gap-1.5">
              <ImagePlus className="h-4 w-4 text-manabie-blue" />
              Ảnh bìa (16:9)
            </h3>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-manabie-blue-soft aspect-video">
              {thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-manabie-muted">
                  Chưa có ảnh bìa
                </div>
              )}
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-manabie-blue-light bg-manabie-blue-soft/50 px-4 py-3 text-xs font-bold text-manabie-blue hover:bg-manabie-blue-soft transition">
              {uploadingThumb ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {uploadingThumb ? "Đang tải lên..." : "Upload ảnh từ máy"}
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailUpload}
                className="hidden"
                disabled={uploadingThumb}
              />
            </label>

            <input
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="Hoặc dán URL ảnh bìa..."
              className="manabie-input h-10 text-xs"
            />
          </div>

          {/* Classification */}
          <div className="manabie-card p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-manabie-ink">Phân loại &amp; Điều khiển</h3>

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

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Loại trò chơi</label>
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
              <label className="text-xs font-bold text-manabie-ink">Chế độ điều khiển</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CONTROLS.map((mode) => {
                  const active = controlModes.includes(mode);
                  return (
                    <button
                      type="button"
                      key={mode}
                      onClick={() => toggleControl(mode)}
                      className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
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

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">Thời lượng (phút)</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="manabie-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-manabie-ink">Thứ tự hiển thị</label>
                <input
                  type="number"
                  min={0}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  className="manabie-input"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Đối tượng</label>
              <input
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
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

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Tác giả / Nhóm phát triển</label>
              <input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="manabie-input"
              />
            </div>
          </div>

          {/* Publish Settings */}
          <div className="manabie-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-manabie-ink flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-manabie-orange" />
              Xuất bản
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-manabie-ink">Trạng thái</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as GameStatus)}
                className="manabie-input"
              >
                <option value="published">Công khai (Published)</option>
                <option value="draft">Bản nháp (Draft)</option>
                <option value="archived">Lưu trữ (Archived)</option>
              </select>
            </div>

            <label className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-manabie-ink cursor-pointer">
              <span>Đánh dấu Nổi bật</span>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-manabie-blue"
              />
            </label>

            <label className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-manabie-ink cursor-pointer">
              <span>Cho phép nhúng iframe</span>
              <input
                type="checkbox"
                checked={embedAllowed}
                onChange={(e) => setEmbedAllowed(e.target.checked)}
                className="h-4 w-4 accent-manabie-blue"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Footer Submit */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-manabie-ink hover:bg-slate-50"
          >
            Hủy
          </button>
        )}
        <button type="submit" disabled={submitting} className="manabie-btn-primary">
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
