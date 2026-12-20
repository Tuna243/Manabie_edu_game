export type GameCategory =
  | "ar-hand"
  | "ar-face"
  | "interactive-ai"
  | "icebreaker"
  | "sel";

export type GameType = "ar" | "interactive" | "quiz" | "simulation";

export type ControlMode = "hand-ar" | "face-ar" | "mouse" | "keyboard" | "touch";

export type GameStatus = "published" | "draft" | "archived";

export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface EduGame {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  description: string;
  category: GameCategory;
  tags: string[];
  game_type: GameType;
  control_modes: ControlMode[];
  play_url?: string | null;
  embed_allowed: boolean;
  github_url?: string | null;
  thumbnail_url?: string | null;
  grade_level?: string | null;
  duration_minutes?: number | null;
  player_count?: string | null;
  learning_objectives: string[];
  instructions: string[];
  tech_stack: string[];
  status: GameStatus;
  is_featured: boolean;
  play_count: number;
  display_order: number;
  author_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface GameSubmission {
  id: string;
  title: string;
  subtitle?: string | null;
  description: string;
  category: GameCategory;
  tags: string[];
  game_type: GameType;
  control_modes: ControlMode[];
  play_url?: string | null;
  github_url?: string | null;
  thumbnail_url?: string | null;
  grade_level?: string | null;
  duration_minutes?: number | null;
  player_count?: string | null;
  learning_objectives: string[];
  instructions: string[];
  submitter_name: string;
  submitter_email: string;
  package_url?: string | null;
  status: SubmissionStatus;
  reviewer_note?: string | null;
  created_at: string;
  updated_at: string;
}

export interface HubStats {
  totalGames: number;
  publishedGames: number;
  arGames: number;
  totalPlays: number;
  pendingSubmissions: number;
}

export type GameInput = Omit<EduGame, "id" | "created_at" | "updated_at" | "play_count"> & {
  play_count?: number;
};

export type SubmissionInput = Omit<GameSubmission, "id" | "created_at" | "updated_at" | "status" | "reviewer_note">;

export const CATEGORY_META: Record<
  GameCategory,
  { label: string; shortLabel: string; color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  "ar-hand": {
    label: "AR Cử Chỉ Tay",
    shortLabel: "AR Tay",
    color: "#395AD2",
    bgClass: "bg-[#EEF2FF]",
    textClass: "text-[#395AD2]",
    borderClass: "border-[#C7D2FE]",
  },
  "ar-face": {
    label: "AR Khuôn Mặt",
    shortLabel: "AR Mặt",
    color: "#6366F1",
    bgClass: "bg-indigo-50",
    textClass: "text-indigo-700",
    borderClass: "border-indigo-200",
  },
  "interactive-ai": {
    label: "Tương Tác AI",
    shortLabel: "AI Quiz",
    color: "#FF9B42",
    bgClass: "bg-[#FFF3E8]",
    textClass: "text-[#C86614]",
    borderClass: "border-[#FFD8B5]",
  },
  icebreaker: {
    label: "Khởi Động Lớp Học",
    shortLabel: "Khởi động",
    color: "#3ACE85",
    bgClass: "bg-[#E8FBF1]",
    textClass: "text-[#1E8A55]",
    borderClass: "border-[#B4F0D0]",
  },
  sel: {
    label: "Cảm Xúc & SEL",
    shortLabel: "Cảm xúc",
    color: "#EC4899",
    bgClass: "bg-pink-50",
    textClass: "text-pink-700",
    borderClass: "border-pink-200",
  },
};

export const CONTROL_MODE_META: Record<
  ControlMode,
  { label: string; icon: string }
> = {
  "hand-ar": { label: "Cử chỉ tay AR", icon: "hand" },
  "face-ar": { label: "Khuôn mặt AR", icon: "scan-face" },
  mouse: { label: "Chuột", icon: "mouse-pointer-2" },
  keyboard: { label: "Bàn phím", icon: "keyboard" },
  touch: { label: "Cảm ứng", icon: "smartphone" },
};

export const GAME_TYPE_META: Record<GameType, { label: string }> = {
  ar: { label: "AR Camera" },
  interactive: { label: "Tương tác Web" },
  quiz: { label: "Trắc nghiệm" },
  simulation: { label: "Mô phỏng" },
};
