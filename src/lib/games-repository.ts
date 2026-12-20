import { SEED_GAMES } from "@/data/seed-games";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { slugify } from "@/lib/utils";
import {
  EduGame,
  GameInput,
  GameSubmission,
  SubmissionInput,
  SubmissionStatus,
} from "@/types/game";

const LOCAL_GAMES_KEY = "manabie_edu_hub_games_v1";
const LOCAL_SUBMISSIONS_KEY = "manabie_edu_hub_submissions_v1";
const LOCAL_PLAYS_KEY = "manabie_edu_hub_plays_v1";

export type DataSourceMode = "supabase" | "fallback";

export interface GamesFetchResult {
  games: EduGame[];
  source: DataSourceMode;
  tableMissing: boolean;
  error?: string;
}

export interface SubmissionsFetchResult {
  submissions: GameSubmission[];
  source: DataSourceMode;
  tableMissing: boolean;
}

function isTableMissingError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string; status?: number };
  return (
    e.code === "PGRST205" ||
    e.code === "42P01" ||
    e.status === 404 ||
    Boolean(e.message?.includes("does not exist")) ||
    Boolean(e.message?.includes("Could not find the table"))
  );
}

function readLocalGames(): EduGame[] {
  if (typeof window === "undefined") return SEED_GAMES;
  try {
    const raw = window.localStorage.getItem(LOCAL_GAMES_KEY);
    if (!raw) {
      window.localStorage.setItem(LOCAL_GAMES_KEY, JSON.stringify(SEED_GAMES));
      return SEED_GAMES;
    }
    const parsed = JSON.parse(raw) as EduGame[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_GAMES;
  } catch {
    return SEED_GAMES;
  }
}

function writeLocalGames(games: EduGame[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_GAMES_KEY, JSON.stringify(games));
  } catch {
    // ignore storage quota errors
  }
}

function readLocalSubmissions(): GameSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GameSubmission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSubmissions(submissions: GameSubmission[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(submissions));
  } catch {
    // ignore storage errors
  }
}

export async function checkSupabaseSchemaStatus(): Promise<{
  connected: boolean;
  gamesTableReady: boolean;
  submissionsTableReady: boolean;
  storageReady: boolean;
}> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured) {
    return {
      connected: false,
      gamesTableReady: false,
      submissionsTableReady: false,
      storageReady: false,
    };
  }

  let gamesTableReady = false;
  let submissionsTableReady = false;
  let storageReady = false;

  try {
    const { error } = await supabase.from("games").select("id").limit(1);
    gamesTableReady = !error;
  } catch {
    gamesTableReady = false;
  }

  try {
    const { error } = await supabase.from("game_submissions").select("id").limit(1);
    submissionsTableReady = !error;
  } catch {
    submissionsTableReady = false;
  }

  try {
    const { error } = await supabase.storage.from("game-assets").list("", { limit: 1 });
    storageReady = !error;
  } catch {
    storageReady = false;
  }

  return {
    connected: true,
    gamesTableReady,
    submissionsTableReady,
    storageReady,
  };
}

export async function fetchGames(options?: { includeDrafts?: boolean }): Promise<GamesFetchResult> {
  const includeDrafts = options?.includeDrafts ?? false;
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      let query = supabase
        .from("games")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!includeDrafts) {
        query = query.eq("status", "published");
      }

      const { data, error } = await query;

      if (error) {
        const missing = isTableMissingError(error);
        const local = readLocalGames();
        return {
          games: includeDrafts ? local : local.filter((g) => g.status === "published"),
          source: "fallback",
          tableMissing: missing,
          error: error.message,
        };
      }

      const games = (data || []) as EduGame[];
      if (games.length === 0 && !includeDrafts) {
        const local = readLocalGames();
        return {
          games: local.filter((g) => g.status === "published"),
          source: "fallback",
          tableMissing: false,
        };
      }

      return { games, source: "supabase", tableMissing: false };
    } catch (err) {
      const local = readLocalGames();
      return {
        games: includeDrafts ? local : local.filter((g) => g.status === "published"),
        source: "fallback",
        tableMissing: isTableMissingError(err),
        error: err instanceof Error ? err.message : "Failed to fetch from Supabase",
      };
    }
  }

  const local = readLocalGames();
  return {
    games: includeDrafts ? local : local.filter((g) => g.status === "published"),
    source: "fallback",
    tableMissing: true,
  };
}

export async function fetchGameBySlug(slug: string): Promise<{ game: EduGame | null; source: DataSourceMode }> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from("games").select("*").eq("slug", slug).single();
      if (!error && data) {
        return { game: data as EduGame, source: "supabase" };
      }
    } catch {
      // fall back to local
    }
  }

  const local = readLocalGames();
  return {
    game: local.find((g) => g.slug === slug) || null,
    source: "fallback",
  };
}

export async function createGame(input: GameInput): Promise<{ game: EduGame; source: DataSourceMode }> {
  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.title);
  const uniqueSlug = slug || `game-${Date.now()}`;
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("games")
        .insert([
          {
            ...input,
            slug: uniqueSlug,
            play_count: input.play_count ?? 0,
          },
        ])
        .select()
        .single();

      if (!error && data) {
        return { game: data as EduGame, source: "supabase" };
      }
      if (error && !isTableMissingError(error)) {
        throw new Error(error.message);
      }
    } catch (err) {
      if (err instanceof Error && !isTableMissingError(err)) {
        // if Supabase table exists and rejected (e.g. duplicate slug), surface it
        if (!err.message.includes("Could not find the table")) {
          throw err;
        }
      }
    }
  }

  const now = new Date().toISOString();
  const local = readLocalGames();
  const exists = local.some((g) => g.slug === uniqueSlug);
  const newGame: EduGame = {
    ...input,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slug: exists ? `${uniqueSlug}-${Date.now().toString().slice(-4)}` : uniqueSlug,
    play_count: input.play_count ?? 0,
    created_at: now,
    updated_at: now,
  };
  writeLocalGames([newGame, ...local]);
  return { game: newGame, source: "fallback" };
}

export async function updateGame(
  id: string,
  updates: Partial<GameInput>
): Promise<{ game: EduGame; source: DataSourceMode }> {
  const supabase = getSupabaseClient();
  if (supabase && !id.startsWith("local-") && !id.startsWith("seed-")) {
    try {
      const { data, error } = await supabase
        .from("games")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (!error && data) {
        return { game: data as EduGame, source: "supabase" };
      }
      if (error && !isTableMissingError(error)) {
        throw new Error(error.message);
      }
    } catch (err) {
      if (err instanceof Error && !isTableMissingError(err)) {
        throw err;
      }
    }
  }

  const local = readLocalGames();
  let updatedGame: EduGame | null = null;
  const next = local.map((g) => {
    if (g.id === id) {
      updatedGame = {
        ...g,
        ...updates,
        updated_at: new Date().toISOString(),
      };
      return updatedGame;
    }
    return g;
  });
  if (!updatedGame) {
    throw new Error("Không tìm thấy trò chơi để cập nhật");
  }
  writeLocalGames(next);
  return { game: updatedGame, source: "fallback" };
}

export async function deleteGame(id: string): Promise<DataSourceMode> {
  const supabase = getSupabaseClient();
  if (supabase && !id.startsWith("local-") && !id.startsWith("seed-")) {
    try {
      const { error } = await supabase.from("games").delete().eq("id", id);
      if (!error) return "supabase";
      if (!isTableMissingError(error)) {
        throw new Error(error.message);
      }
    } catch (err) {
      if (err instanceof Error && !isTableMissingError(err)) {
        throw err;
      }
    }
  }

  const local = readLocalGames();
  writeLocalGames(local.filter((g) => g.id !== id));
  return "fallback";
}

export async function recordGamePlay(game: EduGame, source: "hub" | "detail" | "direct" = "hub"): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase && !game.id.startsWith("local-") && !game.id.startsWith("seed-")) {
    try {
      await supabase.from("game_plays").insert([
        {
          game_id: game.id,
          game_slug: game.slug,
          source,
          user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
        },
      ]);
      await supabase.rpc("increment_game_play_count", { target_game_id: game.id });
      return;
    } catch {
      // ignore analytics failure and update local
    }
  }

  const local = readLocalGames();
  const next = local.map((g) =>
    g.id === game.id ? { ...g, play_count: (g.play_count || 0) + 1 } : g
  );
  writeLocalGames(next);

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(LOCAL_PLAYS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({ game_slug: game.slug, played_at: new Date().toISOString(), source });
      window.localStorage.setItem(LOCAL_PLAYS_KEY, JSON.stringify(list.slice(0, 100)));
    } catch {
      // ignore
    }
  }
}

export async function uploadAssetFile(
  file: File,
  folder: "thumbnails" | "packages" = "thumbnails"
): Promise<{ url: string; source: DataSourceMode }> {
  const supabase = getSupabaseClient();
  const safeExt = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  if (supabase) {
    try {
      const { error } = await supabase.storage.from("game-assets").upload(path, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

      if (!error) {
        const { data } = supabase.storage.from("game-assets").getPublicUrl(path);
        return { url: data.publicUrl, source: "supabase" };
      }
    } catch {
      // fallback below for images
    }
  }

  if (folder === "thumbnails" && file.type.startsWith("image/")) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Không thể đọc file ảnh"));
      reader.readAsDataURL(file);
    });
    return { url: dataUrl, source: "fallback" };
  }

  throw new Error(
    "Bucket Storage 'game-assets' chưa được khởi tạo trên Supabase. Hãy chạy file supabase/schema.sql trước khi upload gói file."
  );
}

// ── Submissions ────────────────────────────────────────────────────────────────

export async function fetchSubmissions(): Promise<SubmissionsFetchResult> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("game_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return {
          submissions: data as GameSubmission[],
          source: "supabase",
          tableMissing: false,
        };
      }
      return {
        submissions: readLocalSubmissions(),
        source: "fallback",
        tableMissing: isTableMissingError(error),
      };
    } catch {
      return {
        submissions: readLocalSubmissions(),
        source: "fallback",
        tableMissing: true,
      };
    }
  }

  return {
    submissions: readLocalSubmissions(),
    source: "fallback",
    tableMissing: true,
  };
}

export async function createSubmission(
  input: SubmissionInput
): Promise<{ submission: GameSubmission; source: DataSourceMode }> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("game_submissions")
        .insert([{ ...input, status: "pending" }])
        .select()
        .single();

      if (!error && data) {
        return { submission: data as GameSubmission, source: "supabase" };
      }
      if (error && !isTableMissingError(error)) {
        throw new Error(error.message);
      }
    } catch (err) {
      if (err instanceof Error && !isTableMissingError(err)) {
        throw err;
      }
    }
  }

  const now = new Date().toISOString();
  const submission: GameSubmission = {
    ...input,
    id: `sub-local-${Date.now()}`,
    status: "pending",
    reviewer_note: null,
    created_at: now,
    updated_at: now,
  };
  const existing = readLocalSubmissions();
  writeLocalSubmissions([submission, ...existing]);
  return { submission, source: "fallback" };
}

export async function updateSubmissionStatus(
  id: string,
  status: SubmissionStatus,
  reviewerNote?: string
): Promise<DataSourceMode> {
  const supabase = getSupabaseClient();
  if (supabase && !id.startsWith("sub-local-")) {
    try {
      const { error } = await supabase
        .from("game_submissions")
        .update({
          status,
          reviewer_note: reviewerNote || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (!error) return "supabase";
      if (!isTableMissingError(error)) {
        throw new Error(error.message);
      }
    } catch (err) {
      if (err instanceof Error && !isTableMissingError(err)) {
        throw err;
      }
    }
  }

  const existing = readLocalSubmissions();
  writeLocalSubmissions(
    existing.map((s) =>
      s.id === id
        ? {
            ...s,
            status,
            reviewer_note: reviewerNote || null,
            updated_at: new Date().toISOString(),
          }
        : s
    )
  );
  return "fallback";
}

export async function approveAndPublishSubmission(submission: GameSubmission): Promise<EduGame> {
  const { game } = await createGame({
    slug: slugify(submission.title),
    title: submission.title,
    subtitle: submission.subtitle,
    description: submission.description,
    category: submission.category,
    tags: submission.tags || [],
    game_type: submission.game_type,
    control_modes: submission.control_modes || [],
    play_url: submission.play_url || null,
    embed_allowed: Boolean(submission.play_url),
    github_url: submission.github_url || null,
    thumbnail_url: submission.thumbnail_url || "/thumbnails/thu-tai-thien-xa.jpg",
    grade_level: submission.grade_level || "Giáo viên & Học sinh",
    duration_minutes: submission.duration_minutes || 5,
    player_count: submission.player_count || "Cả lớp",
    learning_objectives: submission.learning_objectives || [],
    instructions: submission.instructions || [],
    tech_stack: ["Web Interactive"],
    status: "published",
    is_featured: false,
    display_order: 50,
    author_name: submission.submitter_name,
  });

  await updateSubmissionStatus(submission.id, "approved", "Đã duyệt và xuất bản lên kho game Manabie.");
  return game;
}

export async function deleteSubmission(id: string): Promise<DataSourceMode> {
  const supabase = getSupabaseClient();
  if (supabase && !id.startsWith("sub-local-")) {
    try {
      const { error } = await supabase.from("game_submissions").delete().eq("id", id);
      if (!error) return "supabase";
    } catch {
      // fallback
    }
  }
  const existing = readLocalSubmissions();
  writeLocalSubmissions(existing.filter((s) => s.id !== id));
  return "fallback";
}

export function resetLocalDemoData() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_GAMES_KEY, JSON.stringify(SEED_GAMES));
  window.localStorage.removeItem(LOCAL_SUBMISSIONS_KEY);
}
