"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Inbox, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  approveAndPublishSubmission,
  deleteSubmission,
  fetchSubmissions,
  updateSubmissionStatus,
} from "@/lib/games-repository";
import { CATEGORY_META, GameSubmission } from "@/types/game";
import { cn, formatDate } from "@/lib/utils";

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<GameSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetchSubmissions();
    setSubmissions(res.submissions);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleApprove = async (sub: GameSubmission) => {
    try {
      await approveAndPublishSubmission(sub);
      setSubmissions((prev) =>
        prev.map((s) => (s.id === sub.id ? { ...s, status: "approved" } : s))
      );
      toast.success(`Đã duyệt và xuất bản "${sub.title}" lên kho game!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Duyệt thất bại");
    }
  };

  const handleReject = async (sub: GameSubmission) => {
    const note = window.prompt("Lý do từ chối (tùy chọn):", "");
    if (note === null) return;
    try {
      await updateSubmissionStatus(sub.id, "rejected", note || "Chưa đạt tiêu chí xuất bản.");
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === sub.id ? { ...s, status: "rejected", reviewer_note: note } : s
        )
      );
      toast.info("Đã từ chối đề xuất");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cập nhật thất bại");
    }
  };

  const handleDelete = async (sub: GameSubmission) => {
    if (!window.confirm(`Xóa đề xuất "${sub.title}"?`)) return;
    await deleteSubmission(sub.id);
    setSubmissions((prev) => prev.filter((s) => s.id !== sub.id));
    toast.success("Đã xóa đề xuất");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-manabie-ink">
          Duyệt đề xuất trò chơi
        </h1>
        <p className="text-sm text-manabie-muted">
          Xem xét các trò chơi do giáo viên hoặc đội ngũ đóng góp trước khi xuất bản lên trang sản
          phẩm.
        </p>
      </div>

      {loading ? (
        <div className="manabie-card p-10 text-center text-sm text-manabie-muted">
          Đang tải danh sách đề xuất...
        </div>
      ) : submissions.length === 0 ? (
        <div className="manabie-card flex flex-col items-center justify-center p-14 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-manabie-blue-soft text-manabie-blue">
            <Inbox className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-extrabold text-manabie-ink">Chưa có đề xuất nào</h3>
          <p className="mt-1 text-sm text-manabie-muted">
            Khi giáo viên gửi trò chơi tại trang /submit, danh sách sẽ xuất hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => {
            const cat = CATEGORY_META[sub.category] || CATEGORY_META["ar-hand"];
            return (
              <div key={sub.id} className="manabie-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-extrabold text-manabie-ink">{sub.title}</h3>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                          cat.bgClass,
                          cat.textClass,
                          cat.borderClass
                        )}
                      >
                        {cat.shortLabel}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          sub.status === "pending"
                            ? "bg-amber-50 text-amber-700"
                            : sub.status === "approved"
                              ? "bg-manabie-mint-soft text-manabie-mint-dark"
                              : "bg-rose-50 text-rose-700"
                        )}
                      >
                        {sub.status === "pending"
                          ? "Chờ duyệt"
                          : sub.status === "approved"
                            ? "Đã duyệt"
                            : "Từ chối"}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-manabie-muted">
                      Người gửi: <strong>{sub.submitter_name}</strong> ({sub.submitter_email}) ·{" "}
                      {formatDate(sub.created_at)}
                    </p>
                    <p className="text-sm text-manabie-ink/90 leading-relaxed pt-1">
                      {sub.description}
                    </p>
                    {sub.play_url && (
                      <a
                        href={sub.play_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-manabie-blue hover:underline pt-1"
                      >
                        {sub.play_url}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {sub.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(sub)}
                          className="manabie-btn-mint py-2 px-4 text-xs"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Duyệt &amp; Xuất bản
                        </button>
                        <button
                          onClick={() => handleReject(sub)}
                          className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 transition"
                        >
                          <XCircle className="h-4 w-4" />
                          Từ chối
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(sub)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                      title="Xóa đề xuất"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
