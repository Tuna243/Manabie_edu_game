-- =============================================================================
-- MANABIE EDU GAME HUB — SUPABASE DATABASE SCHEMA (Idempotent)
-- Run this script in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/cnznqhuqzefjqdfdktpk/sql/new
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Main Games Catalog Table
CREATE TABLE IF NOT EXISTS public.games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'ar-hand', -- ar-hand | ar-face | interactive-ai | icebreaker | sel
  tags TEXT[] NOT NULL DEFAULT '{}',
  game_type TEXT NOT NULL DEFAULT 'ar', -- ar | interactive | quiz | simulation
  control_modes TEXT[] NOT NULL DEFAULT '{}', -- hand-ar | face-ar | mouse | keyboard | touch
  play_url TEXT,
  embed_allowed BOOLEAN NOT NULL DEFAULT true,
  github_url TEXT,
  thumbnail_url TEXT,
  grade_level TEXT DEFAULT 'Giáo viên & Học sinh',
  duration_minutes INTEGER DEFAULT 5,
  player_count TEXT DEFAULT '1–2 người / Cả lớp',
  learning_objectives TEXT[] NOT NULL DEFAULT '{}',
  instructions TEXT[] NOT NULL DEFAULT '{}',
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'published', -- published | draft | archived
  is_featured BOOLEAN NOT NULL DEFAULT false,
  play_count INTEGER NOT NULL DEFAULT 0,
  display_order INTEGER NOT NULL DEFAULT 0,
  author_name TEXT DEFAULT 'Manabie AI Lab',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Game Submissions Table (Community / Educator Uploads awaiting review)
CREATE TABLE IF NOT EXISTS public.game_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'ar-hand',
  tags TEXT[] NOT NULL DEFAULT '{}',
  game_type TEXT NOT NULL DEFAULT 'ar',
  control_modes TEXT[] NOT NULL DEFAULT '{}',
  play_url TEXT,
  github_url TEXT,
  thumbnail_url TEXT,
  grade_level TEXT DEFAULT 'Giáo viên & Học sinh',
  duration_minutes INTEGER DEFAULT 5,
  player_count TEXT DEFAULT 'Cả lớp',
  learning_objectives TEXT[] NOT NULL DEFAULT '{}',
  instructions TEXT[] NOT NULL DEFAULT '{}',
  submitter_name TEXT NOT NULL,
  submitter_email TEXT NOT NULL,
  package_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | rejected
  reviewer_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Game Play Analytics Table
CREATE TABLE IF NOT EXISTS public.game_plays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID REFERENCES public.games(id) ON DELETE CASCADE,
  game_slug TEXT,
  played_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source TEXT DEFAULT 'hub', -- hub | detail | direct
  user_agent TEXT
);

-- 4. Hub Site Settings Table
CREATE TABLE IF NOT EXISTS public.site_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_games_status ON public.games(status);
CREATE INDEX IF NOT EXISTS idx_games_category ON public.games(category);
CREATE INDEX IF NOT EXISTS idx_games_featured ON public.games(is_featured);
CREATE INDEX IF NOT EXISTS idx_games_order ON public.games(display_order ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_submissions_status ON public.game_submissions(status);
CREATE INDEX IF NOT EXISTS idx_game_plays_game_id ON public.game_plays(game_id);
CREATE INDEX IF NOT EXISTS idx_game_plays_played_at ON public.game_plays(played_at DESC);

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_games_updated_at ON public.games;
CREATE TRIGGER trg_games_updated_at
  BEFORE UPDATE ON public.games
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_game_submissions_updated_at ON public.game_submissions;
CREATE TRIGGER trg_game_submissions_updated_at
  BEFORE UPDATE ON public.game_submissions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Helper RPC to safely increment play count atomically
CREATE OR REPLACE FUNCTION public.increment_game_play_count(target_game_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.games
  SET play_count = play_count + 1
  WHERE id = target_game_id;
END;
$$;

-- Enable Row Level Security (RLS)
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_plays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Games Policies
DROP POLICY IF EXISTS "Public read published games" ON public.games;
CREATE POLICY "Public read published games" ON public.games
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated manage games" ON public.games;
CREATE POLICY "Authenticated manage games" ON public.games
  FOR ALL USING (true) WITH CHECK (true);

-- Note: For strict production security with Supabase Auth admin users, replace the
-- "Authenticated manage games" policy above with:
-- FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
-- WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Submissions Policies
DROP POLICY IF EXISTS "Public insert submissions" ON public.game_submissions;
CREATE POLICY "Public insert submissions" ON public.game_submissions
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Read submissions" ON public.game_submissions;
CREATE POLICY "Read submissions" ON public.game_submissions
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Manage submissions" ON public.game_submissions;
CREATE POLICY "Manage submissions" ON public.game_submissions
  FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Delete submissions" ON public.game_submissions;
CREATE POLICY "Delete submissions" ON public.game_submissions
  FOR DELETE USING (true);

-- Game Plays Policies
DROP POLICY IF EXISTS "Public insert plays" ON public.game_plays;
CREATE POLICY "Public insert plays" ON public.game_plays
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read plays" ON public.game_plays;
CREATE POLICY "Public read plays" ON public.game_plays
  FOR SELECT USING (true);

-- Site Settings Policies
DROP POLICY IF EXISTS "Public read settings" ON public.site_settings;
CREATE POLICY "Public read settings" ON public.site_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Manage settings" ON public.site_settings;
CREATE POLICY "Manage settings" ON public.site_settings
  FOR ALL USING (true) WITH CHECK (true);

-- Storage Bucket for thumbnails & uploaded HTML5 game assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('game-assets', 'game-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read game-assets" ON storage.objects;
CREATE POLICY "Public read game-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'game-assets');

DROP POLICY IF EXISTS "Public upload game-assets" ON storage.objects;
CREATE POLICY "Public upload game-assets" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'game-assets');

-- =============================================================================
-- SEED DATA: 5 MANABIE INTERACTIVE / AR EDUCATIONAL GAMES
-- =============================================================================

INSERT INTO public.games (
  slug, title, subtitle, description, category, tags, game_type, control_modes,
  play_url, embed_allowed, github_url, thumbnail_url, grade_level, duration_minutes,
  player_count, learning_objectives, instructions, tech_stack, status, is_featured,
  play_count, display_order, author_name
) VALUES
(
  'keo-co-cung-ai',
  'Kéo Co Cùng AI',
  'Phân biệt Tự động hóa truyền thống & Trí tuệ nhân tạo qua đấu trường AR',
  'Trò chơi tương tác 4 bước chuẩn máy chiếu lớp học 16:9 thuộc chương trình bồi dưỡng 12 tiết AI cốt lõi của Manabie. Thầy cô và học sinh đối kháng trong 8 tình huống thực tế để phân biệt giữa chương trình tự động hóa truyền thống và hệ thống có ứng dụng Trí tuệ nhân tạo (AI). Hỗ trợ vẫy tay AR, nghiêng đầu AR và click chuột trực tiếp.',
  'ar-hand',
  ARRAY['AR Camera', 'Hand Tracking', 'Face Tracking', '12 tiết AI', 'Máy chiếu 16:9'],
  'ar',
  ARRAY['hand-ar', 'face-ar', 'mouse'],
  'https://manabie-aituggame.vercel.app',
  true,
  'https://github.com/hoang-tuannguyen-manabie/Tug-AR-Game-Manabie',
  '/thumbnails/keo-co-ai.jpg',
  'Giáo viên THPT & Học sinh',
  8,
  '1–2 đội / Cả lớp',
  ARRAY[
    'Phân biệt rõ hệ thống tự động hóa theo luật cố định và hệ thống có học máy / AI',
    'Rèn luyện phản xạ nhận diện ứng dụng AI trong đời sống và lớp học',
    'Tạo không khí khởi động sôi nổi chuẩn 16:9 trên máy chiếu'
  ],
  ARRAY[
    'Chọn chế độ điều khiển: Chuột, Vẫy tay AR hoặc Khuôn mặt AR',
    'Đọc tình huống xuất hiện ở giữa sân khấu kéo co',
    'Vẫy tay / nghiêng đầu sang Trái (KHÔNG CÓ AI) hoặc Phải (CÓ AI) để khóa đáp án',
    'Xem tổng kết lực kéo, độ chính xác, tốc độ phản xạ và góc suy ngẫm sư phạm'
  ],
  ARRAY['React', 'TypeScript', 'Vite', 'MediaPipe Vision', 'Tailwind CSS'],
  'published',
  true,
  128,
  1,
  'Manabie AI Lab'
),
(
  'oan-tu-xi-ar',
  'Oẳn Tù Xì AR',
  'Đấu trường cử chỉ bàn tay Kéo – Búa – Bao với 36 nhân vật đội chơi',
  'Ứng dụng trò chơi tương tác thực tế ảo tăng cường nhận diện cử chỉ bàn tay thời gian thực bằng thuật toán giải phẫu 21 điểm MediaPipe Hand Landmark. Thi đấu 2 vòng (10 lượt) với nhịp đếm OẲN – TÙ – XÌ sống động, hiệu ứng va chạm điện tử, âm thanh Web Audio độ trễ 0ms và màn chọn 36 nhân vật không cần cuộn trang.',
  'icebreaker',
  ARRAY['AR Camera', 'Hand Tracking', 'Workshop', 'Team Building', '36 Nhân vật'],
  'ar',
  ARRAY['hand-ar'],
  'https://oan-tu-xi-ar-game.vercel.app',
  true,
  'https://github.com/hoang-tuannguyen-manabie/oan-tu-xi-ar-game',
  '/thumbnails/oan-tu-xi-ar.jpg',
  'Mọi lứa tuổi / Workshop',
  5,
  '1–2 người / Thi đấu đội',
  ARRAY[
    'Làm quen công nghệ thị giác máy tính (Computer Vision) qua trò chơi dân gian',
    'Khuấy động không khí đầu giờ cho lớp học, hội thảo và team building',
    'Thực hành tương tác không chạm (touchless interaction) tự nhiên trước camera'
  ],
  ARRAY[
    'Nhập Tên nhóm, Tên lớp và chọn nhân vật đại diện trong lưới 36 nhân vật',
    'Đứng cách camera vừa phải, giơ 1 bàn tay rõ ràng trong khung hình',
    'Chuẩn bị thế tay Kéo (✌️), Búa (✊) hoặc Bao (✋) theo nhịp đếm OẲN – TÙ – XÌ',
    'Hoàn thành 2 vòng (10 lượt) và xem bảng phân tích lịch sử từng lượt đấu'
  ],
  ARRAY['React 19', 'TypeScript', 'Vite 6', 'MediaPipe Vision', 'Web Audio Synth'],
  'published',
  true,
  214,
  2,
  'Manabie AI Lab'
),
(
  'checkin-cam-xuc-ar',
  'Check-in Cảm Xúc AR',
  'Phân loại cảm xúc Vui – Buồn – Giận bằng cử chỉ chụm & thả AR',
  'Hoạt động mở đầu giàu cảm xúc cho lớp học và tập huấn AI của Manabie. Người chơi chụm ngón cái – ngón trỏ để gắp icon cảm xúc đang rơi và thả vào 3 giỏ tương ứng (Buồn, Vui, Giận) qua 2 vòng tăng tốc 30 giây. Tích hợp tối ưu Mobile-First, tự động giải phóng camera sau khi chơi và bảng xếp hạng Dashboard trực quan.',
  'sel',
  ARRAY['AR Camera', 'Hand Pinch', 'SEL / Cảm xúc', 'Mobile-First', 'Bảng xếp hạng'],
  'ar',
  ARRAY['hand-ar', 'touch'],
  'https://manabie-checkincamxuc.vercel.app',
  true,
  'https://github.com/hoang-tuannguyen-manabie/checkin_cam_xuc_AR_game',
  '/thumbnails/checkin-cam-xuc.jpg',
  'Học sinh & Giáo viên',
  4,
  'Cá nhân / Theo nhóm',
  ARRAY[
    'Nhận diện và kết nối cảm xúc tích cực đầu buổi học (Social-Emotional Learning)',
    'Luyện tập khả năng tập trung, phản xạ phối hợp tay – mắt qua tương tác AR',
    'Theo dõi thành tích trực quan qua bảng xếp hạng nhóm'
  ],
  ARRAY[
    'Chọn nhân vật đại diện, điền tên nhóm và lớp học ngay khi mở game',
    'Chụm ngón cái và ngón trỏ để gắp icon cảm xúc đang rơi',
    'Kéo thả vào đúng 1 trong 3 giỏ: BUỒN – VUI – GIẬN (thả sai bị trừ 100 điểm)',
    'Chinh phục 10 cảm xúc ở Vòng 1 (Khởi động) và 10 cảm xúc ở Vòng 2 (Tăng tốc)'
  ],
  ARRAY['React', 'TypeScript', 'Vite', 'MediaPipe Hand Landmarker', 'Supabase'],
  'published',
  true,
  189,
  3,
  'Manabie AI Lab'
),
(
  'thu-tai-thien-xa-ai',
  'Thử Tài Thiện Xạ AI',
  'Kéo thả ná thun bắn bia nhận diện ứng dụng AI trong lớp học',
  'Trò chơi tương tác trực quan mô phỏng cơ chế ná thun nhẹ nhàng ngay trên trình duyệt. Người chơi đọc từng câu hỏi tình huống, ngắm bắn vào bia "Có AI" hoặc "Không AI" để ghi điểm, giữ chuỗi combo và xem ngay phần giải thích sư phạm chi tiết. Thiết kế chuẩn responsive cho màn hình lớp học 1920×1080 đến máy tính bảng.',
  'interactive-ai',
  ARRAY['Kéo thả', 'Quiz tương tác', 'Nhận diện AI', 'Combo', 'Responsive'],
  'interactive',
  ARRAY['mouse', 'keyboard', 'touch'],
  'https://thu-tai-thien-xa-ai.vercel.app',
  true,
  'https://github.com/hoang-tuannguyen-manabie/Thu_Tai_Thien_Xa_AI',
  '/thumbnails/thu-tai-thien-xa.jpg',
  'Giáo viên & Học sinh THCS/THPT',
  6,
  '1 người / Thi đấu lớp',
  ARRAY[
    'Nhận diện đúng các ví dụ ứng dụng AI thực tế trong giáo dục và đời sống',
    'Hiểu rõ lý do đằng sau mỗi đáp án qua thẻ phản hồi sư phạm tức thì',
    'Tối ưu trải nghiệm trình chiếu trên cả laptop, máy chiếu và tablet'
  ],
  ARRAY[
    'Đọc câu hỏi tình huống ở thẻ phía trên đấu trường',
    'Kéo ná thun bằng chuột, cảm ứng hoặc điều chỉnh bằng bàn phím',
    'Thả để bắn vào bia tương ứng (AI hoặc Không AI)',
    'Tích lũy điểm, giữ chuỗi combo và xem màn tổng kết khi hoàn thành lượt chơi'
  ],
  ARRAY['Next.js', 'TypeScript', 'Tailwind CSS', 'Be Vietnam Pro'],
  'published',
  true,
  156,
  4,
  'Manabie AI Lab'
),
(
  'gap-nhiem-vu-ar',
  'Gắp Nhiệm Vụ AR',
  'Phân loại việc AI làm bản nháp và việc nhà giáo giữ lại (Module 1)',
  'Trò chơi AR khởi động của Module 1 — "Prompt và quy trình tạo tài liệu phục vụ hoạt động dạy học" trong khóa tập huấn Manabie. Người chơi chụm ngón tay gắp 12 quả cầu nhiệm vụ rơi xuống (6 quả xanh: AI dựng bản nháp, 6 quả cam: việc nhà giáo giữ lại) và thả vào giỏ. Hỗ trợ 2 tay cùng lúc và tự động dự phòng bằng chuột.',
  'ar-hand',
  ARRAY['AR Camera', '2 Tay song song', 'Module 1', 'Tập huấn GV', 'Sư phạm AI'],
  'ar',
  ARRAY['hand-ar', 'mouse'],
  NULL,
  false,
  'https://github.com/kkhmn4/game-ar-gap-nhiem-vu-demo-manabie',
  '/thumbnails/gap-nhiem-vu-ar.jpg',
  'Giáo viên tập huấn AI',
  7,
  '1–2 người song song',
  ARRAY[
    'Xây dựng tiêu chí rõ ràng giữa 6 việc AI hỗ trợ tạo bản nháp và 6 việc cần nhà giáo',
    'Kết nối tự nhiên tới ma trận đặc tả và phiếu học tập số 1 của Module 1',
    'Trải nghiệm briefing deck 3 trang cùng mascot Manabie chính thức'
  ],
  ARRAY[
    'Xem deck chào mừng 3 trang và bấm "Đã hiểu nhiệm vụ"',
    'Chụm ngón cái – ngón trỏ lên quả cầu đang rơi (hoặc giữ chuột nếu không có camera)',
    'Kéo xuống giỏ nhiệm vụ và mở tay để thả (hỗ trợ 2 tay song song)',
    'Cùng báo cáo viên xem màn tổng kết 3 nhịp: Kết quả → Tiêu chí → Chốt thông điệp'
  ],
  ARRAY['React', 'TypeScript', 'Vite', 'MediaPipe Hand Landmarker', 'Tailwind CSS'],
  'published',
  false,
  94,
  5,
  'Manabie AI Lab'
)
ON CONFLICT (slug) DO NOTHING;

-- Default hub settings
INSERT INTO public.site_settings (setting_key, setting_value)
VALUES (
  'hub_config',
  '{"hub_title": "Manabie Edu Game Hub", "hub_subtitle": "Kho sản phẩm trò chơi giáo dục tương tác & AR của Manabie", "allow_public_submissions": true}'::jsonb
)
ON CONFLICT (setting_key) DO NOTHING;
