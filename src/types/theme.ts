export type SeasonalThemeId =
  | "default"
  | "christmas"
  | "tet"
  | "mid-autumn"
  | "teachers-day"
  | "national-day"
  | "summer"
  | "halloween"
  | "thanksgiving"
  | "new-year";

export type ThemeGroup = "classic" | "vietnam" | "world";

export type ParticleKind =
  | "none"
  | "snow"
  | "blossom"
  | "star"
  | "petal"
  | "sparkle"
  | "bubble"
  | "spooky"
  | "leaf"
  | "confetti";

export interface SeasonalThemeMeta {
  id: SeasonalThemeId;
  name: string;
  shortName: string;
  group: ThemeGroup;
  emoji: string;
  seasonLabel: string;
  defaultGreeting: string;
  description: string;
  bannerGradient: string;
  bannerAccent: string;
  pageBgGradient: string;
  headerTintClass: string;
  primaryColor: string;
  secondaryColor: string;
  waveColor: string;
  footerGradient: string;
  footerAccent: string;
  footerLightColors: string[];
  footerIcons: string[];
  footerCornerLeft: string;
  footerCornerRight: string;
  footerBadgeLabel: string;
  footerSpeechLeft: string;
  footerSpeechRight: string;
  isDarkFooter: boolean;
  particleKind: ParticleKind;
  particleChars: string[];
  badgeText: string;
  speechLeft: string;
  speechRight: string;
  isDarkBanner: boolean;
  /** Inclusive month/day window for auto-detection (month 1-12) */
  dateRange?: { startMonth: number; startDay: number; endMonth: number; endDay: number };
}

export const SEASONAL_THEMES: Record<SeasonalThemeId, SeasonalThemeMeta> = {
  default: {
    id: "default",
    name: "Manabie Mặc định",
    shortName: "Mặc định",
    group: "classic",
    emoji: "💙",
    seasonLabel: "Quanh năm",
    defaultGreeting: "Khám phá kho trò chơi giáo dục tương tác & AR của Manabie",
    description: "Phong cách xanh – mint – cam hiện đại, tối giản theo nhận diện chuẩn Manabie.",
    bannerGradient: "linear-gradient(120deg, #395AD2 0%, #4F6FE5 55%, #3ACE85 100%)",
    bannerAccent: "#3ACE85",
    pageBgGradient:
      "radial-gradient(circle at 12% 10%, rgba(57,90,210,0.08), transparent 38%), radial-gradient(circle at 88% 8%, rgba(58,206,133,0.09), transparent 34%), radial-gradient(circle at 80% 90%, rgba(255,155,66,0.07), transparent 40%)",
    headerTintClass: "bg-white/90 border-slate-200/70",
    primaryColor: "#395AD2",
    secondaryColor: "#3ACE85",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #FFFFFF 0%, #F4F6FC 100%)",
    footerAccent: "#395AD2",
    footerLightColors: ["#395AD2", "#3ACE85", "#FF9B42"],
    footerIcons: ["🎮", "🤖", "✨", "🚀", "💙"],
    footerCornerLeft: "🎮 🤖",
    footerCornerRight: "✨ 💙",
    footerBadgeLabel: "Edu Hub",
    footerSpeechLeft: "Khám phá AR!",
    footerSpeechRight: "Chơi & Học!",
    isDarkFooter: false,
    particleKind: "none",
    particleChars: [],
    badgeText: "Manabie Edu Hub",
    speechLeft: "Chơi & Học!",
    speechRight: "AR Ready!",
    isDarkBanner: true,
  },
  christmas: {
    id: "christmas",
    name: "Giáng Sinh / Noel",
    shortName: "Noel",
    group: "world",
    emoji: "🎄",
    seasonLabel: "Tháng 12",
    defaultGreeting: "Giáng Sinh An Lành & Ấm Áp cùng Manabie Edu Game!",
    description: "Đỏ Giáng Sinh, dây đèn nhấp nháy, tuyết rơi dịu nhẹ, cây thông và ông già Noel.",
    bannerGradient: "linear-gradient(135deg, #B91C1C 0%, #DC2626 48%, #991B1B 100%)",
    bannerAccent: "#16A34A",
    pageBgGradient:
      "radial-gradient(circle at 10% 8%, rgba(220,38,38,0.08), transparent 36%), radial-gradient(circle at 90% 10%, rgba(22,163,74,0.08), transparent 36%), radial-gradient(circle at 50% 95%, rgba(245,158,11,0.06), transparent 42%)",
    headerTintClass: "bg-red-50/90 border-red-200/70",
    primaryColor: "#DC2626",
    secondaryColor: "#16A34A",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #14532D 0%, #0F3E22 100%)",
    footerAccent: "#DC2626",
    footerLightColors: ["#FDE047", "#4ADE80", "#F87171", "#FB923C"],
    footerIcons: ["🎄", "🎁", "⛄", "❄️", "🎅"],
    footerCornerLeft: "🎄 ⛄ 🎁",
    footerCornerRight: "🎁 🧸 🎄",
    footerBadgeLabel: "Noel 🎄",
    footerSpeechLeft: "Ho Ho Ho! 🎅",
    footerSpeechRight: "Bùm! ❄️✨",
    isDarkFooter: true,
    particleKind: "snow",
    particleChars: ["❄", "❅", "✨", "✦"],
    badgeText: "Merry Christmas 2026",
    speechLeft: "Ho ho ho! ❄️",
    speechRight: "Quà tới đây! 🎁",
    isDarkBanner: true,
    dateRange: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 27 },
  },
  tet: {
    id: "tet",
    name: "Tết Nguyên Đán",
    shortName: "Tết",
    group: "vietnam",
    emoji: "🧧",
    seasonLabel: "Tháng 1 – 2",
    defaultGreeting: "Chúc Mừng Năm Mới — An Khang Thịnh Vượng cùng Manabie!",
    description: "Sắc đỏ son & vàng kim, đèn lồng đung đưa, hoa đào – hoa mai rơi và phong bao lì xì.",
    bannerGradient: "linear-gradient(135deg, #991B1B 0%, #C81E1E 45%, #D97706 100%)",
    bannerAccent: "#FACC15",
    pageBgGradient:
      "radial-gradient(circle at 12% 10%, rgba(220,38,38,0.09), transparent 38%), radial-gradient(circle at 88% 12%, rgba(245,158,11,0.12), transparent 36%), radial-gradient(circle at 50% 95%, rgba(244,114,182,0.08), transparent 40%)",
    headerTintClass: "bg-amber-50/90 border-red-200/70",
    primaryColor: "#C81E1E",
    secondaryColor: "#F59E0B",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #7F1D1D 0%, #561111 100%)",
    footerAccent: "#F59E0B",
    footerLightColors: ["#FACC15", "#F87171", "#FBBF24", "#FB7185"],
    footerIcons: ["🏮", "🧧", "🌸", "🌼", "🧨"],
    footerCornerLeft: "🏮 🌸 🧧",
    footerCornerRight: "🧧 🌼 🏮",
    footerBadgeLabel: "Tết 🧧",
    footerSpeechLeft: "Lì xì nè! 🧧",
    footerSpeechRight: "An khang! 🌸",
    isDarkFooter: true,
    particleKind: "blossom",
    particleChars: ["🌸", "🌼", "🧧", "✨"],
    badgeText: "Xuân An Khang",
    speechLeft: "Lì xì nè! 🧧",
    speechRight: "Chúc Tết! 🌸",
    isDarkBanner: true,
    dateRange: { startMonth: 1, startDay: 15, endMonth: 2, endDay: 20 },
  },
  "mid-autumn": {
    id: "mid-autumn",
    name: "Tết Trung Thu",
    shortName: "Trung Thu",
    group: "vietnam",
    emoji: "🏮",
    seasonLabel: "Tháng 9",
    defaultGreeting: "Đêm Hội Trăng Rằm — Sáng Tạo & Vui Học cùng Manabie!",
    description: "Xanh đêm trăng rằm ánh vàng hổ phách, đèn ông sao và sao lấp lánh dịu mắt.",
    bannerGradient: "linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #B45309 100%)",
    bannerAccent: "#FBBF24",
    pageBgGradient:
      "radial-gradient(circle at 15% 10%, rgba(49,46,129,0.1), transparent 38%), radial-gradient(circle at 85% 8%, rgba(251,191,36,0.14), transparent 36%)",
    headerTintClass: "bg-indigo-50/90 border-amber-200/80",
    primaryColor: "#4338CA",
    secondaryColor: "#F59E0B",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #1E1B4B 0%, #0F172A 100%)",
    footerAccent: "#F59E0B",
    footerLightColors: ["#FBBF24", "#FDE047", "#818CF8", "#FB923C"],
    footerIcons: ["🌕", "🏮", "🥮", "🐰", "⭐"],
    footerCornerLeft: "🏮 🌕 🥮",
    footerCornerRight: "🐰 ⭐ 🏮",
    footerBadgeLabel: "Trung Thu 🏮",
    footerSpeechLeft: "Phá cỗ nào! 🥮",
    footerSpeechRight: "Rước đèn! 🏮",
    isDarkFooter: true,
    particleKind: "star",
    particleChars: ["⭐", "🏮", "✨", "🌕"],
    badgeText: "Trung Thu Đoàn Viên",
    speechLeft: "Phá cỗ thôi! 🥮",
    speechRight: "Rước đèn! 🏮",
    isDarkBanner: true,
    dateRange: { startMonth: 9, startDay: 10, endMonth: 9, endDay: 30 },
  },
  "teachers-day": {
    id: "teachers-day",
    name: "Ngày Nhà Giáo 20/11",
    shortName: "20/11",
    group: "vietnam",
    emoji: "🌻",
    seasonLabel: "Tháng 11",
    defaultGreeting: "Tri Ân Quý Thầy Cô — Chúc Mừng Ngày Nhà Giáo Việt Nam 20/11!",
    description: "Xanh học đường ấm áp hòa sắc cam – vàng tri ân, hoa hướng dương và cánh hoa nhẹ rơi.",
    bannerGradient: "linear-gradient(135deg, #1D4ED8 0%, #395AD2 50%, #EA580C 100%)",
    bannerAccent: "#FBBF24",
    pageBgGradient:
      "radial-gradient(circle at 15% 10%, rgba(57,90,210,0.09), transparent 38%), radial-gradient(circle at 85% 10%, rgba(255,155,66,0.12), transparent 36%)",
    headerTintClass: "bg-blue-50/90 border-orange-200/70",
    primaryColor: "#395AD2",
    secondaryColor: "#EA580C",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #1E3A8A 0%, #172554 100%)",
    footerAccent: "#FF9B42",
    footerLightColors: ["#FBBF24", "#93C5FD", "#FDBA74", "#4ADE80"],
    footerIcons: ["🌻", "💐", "📖", "🎓", "✨"],
    footerCornerLeft: "🌻 💐 📖",
    footerCornerRight: "🎓 ✨ 🌻",
    footerBadgeLabel: "20/11 🌻",
    footerSpeechLeft: "Tri ân! 💐",
    footerSpeechRight: "Cảm ơn Thầy Cô!",
    isDarkFooter: true,
    particleKind: "petal",
    particleChars: ["🌻", "🌸", "💐", "✨"],
    badgeText: "Tri Ân 20/11",
    speechLeft: "Tri ân! 💐",
    speechRight: "Yêu Thầy Cô! 🌻",
    isDarkBanner: true,
    dateRange: { startMonth: 11, startDay: 15, endMonth: 11, endDay: 22 },
  },
  "national-day": {
    id: "national-day",
    name: "Quốc Khánh 2/9",
    shortName: "2/9",
    group: "vietnam",
    emoji: "🇻🇳",
    seasonLabel: "Tháng 8 – 9",
    defaultGreeting: "Chào Mừng Quốc Khánh 2/9 — Tự Hào Trí Tuệ Việt!",
    description: "Sắc đỏ cờ – vàng sao rực rỡ, hiệu ứng sao vàng lấp lánh đầy khí thế.",
    bannerGradient: "linear-gradient(135deg, #B91C1C 0%, #DC2626 55%, #B45309 100%)",
    bannerAccent: "#FACC15",
    pageBgGradient:
      "radial-gradient(circle at 12% 10%, rgba(220,38,38,0.09), transparent 38%), radial-gradient(circle at 88% 12%, rgba(250,204,21,0.11), transparent 36%)",
    headerTintClass: "bg-red-50/90 border-amber-200/70",
    primaryColor: "#DC2626",
    secondaryColor: "#EAB308",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #991B1B 0%, #6D1212 100%)",
    footerAccent: "#EAB308",
    footerLightColors: ["#FACC15", "#F87171", "#FDE047", "#FB923C"],
    footerIcons: ["⭐", "🇻🇳", "✨", "🎉", "🔥"],
    footerCornerLeft: "⭐ 🎉 ✨",
    footerCornerRight: "✨ 🎉 ⭐",
    footerBadgeLabel: "2/9 🇻🇳",
    footerSpeechLeft: "Tự hào VN! ⭐",
    footerSpeechRight: "Vững bước! ✨",
    isDarkFooter: true,
    particleKind: "sparkle",
    particleChars: ["⭐", "✨", "🎉", "✦"],
    badgeText: "Quốc Khánh 2/9",
    speechLeft: "Tự hào VN! ⭐",
    speechRight: "Rạng rỡ! ✨",
    isDarkBanner: true,
    dateRange: { startMonth: 8, startDay: 28, endMonth: 9, endDay: 5 },
  },
  summer: {
    id: "summer",
    name: "Mùa Hè Sôi Động",
    shortName: "Mùa Hè",
    group: "vietnam",
    emoji: "🏖️",
    seasonLabel: "Tháng 5 – 8",
    defaultGreeting: "Hè Rực Rỡ — Khám Phá Thế Giới Game AR cùng Manabie!",
    description: "Xanh biển ngọc tươi mát kết hợp vàng nắng nhiệt đới, bong bóng và sóng biển vui nhộn.",
    bannerGradient: "linear-gradient(125deg, #0284C7 0%, #06B6D4 52%, #10B981 100%)",
    bannerAccent: "#FBBF24",
    pageBgGradient:
      "radial-gradient(circle at 10% 10%, rgba(6,182,212,0.1), transparent 38%), radial-gradient(circle at 90% 10%, rgba(251,191,36,0.12), transparent 36%)",
    headerTintClass: "bg-cyan-50/90 border-cyan-200/70",
    primaryColor: "#0284C7",
    secondaryColor: "#10B981",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #0369A1 0%, #0C4A6E 100%)",
    footerAccent: "#FBBF24",
    footerLightColors: ["#FDE047", "#38BDF8", "#34D399", "#FDBA74"],
    footerIcons: ["☀️", "🏖️", "🌴", "🏄", "🫧"],
    footerCornerLeft: "🌴 ☀️ 🌊",
    footerCornerRight: "🏄 🍹 🌴",
    footerBadgeLabel: "Mùa Hè ☀️",
    footerSpeechLeft: "Hè vui quá! ☀️",
    footerSpeechRight: "Sóng biển! 🌊",
    isDarkFooter: true,
    particleKind: "bubble",
    particleChars: ["☀️", "🌊", "🫧", "🌴"],
    badgeText: "Summer Camp AR",
    speechLeft: "Hè vui quá! ☀️",
    speechRight: "Ra biển thôi! 🏖️",
    isDarkBanner: true,
    dateRange: { startMonth: 6, startDay: 1, endMonth: 8, endDay: 15 },
  },
  halloween: {
    id: "halloween",
    name: "Halloween Huyền Bí",
    shortName: "Halloween",
    group: "world",
    emoji: "🎃",
    seasonLabel: "Tháng 10",
    defaultGreeting: "Happy Halloween — Bí Ngô & Thử Thách AR Ma Thuật!",
    description: "Tím đêm huyền ảo phối cam bí ngô rực rỡ, dơi bay nhẹ và emoji ma dễ thương.",
    bannerGradient: "linear-gradient(135deg, #2E1065 0%, #581C87 48%, #EA580C 100%)",
    bannerAccent: "#FB923C",
    pageBgGradient:
      "radial-gradient(circle at 12% 10%, rgba(88,28,135,0.1), transparent 38%), radial-gradient(circle at 88% 12%, rgba(234,88,12,0.12), transparent 36%)",
    headerTintClass: "bg-purple-50/90 border-orange-200/80",
    primaryColor: "#7C3AED",
    secondaryColor: "#EA580C",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #2E1065 0%, #19083A 100%)",
    footerAccent: "#EA580C",
    footerLightColors: ["#FB923C", "#C084FC", "#FACC15", "#4ADE80"],
    footerIcons: ["🎃", "👻", "🦇", "🍬", "🕸️"],
    footerCornerLeft: "🎃 👻 🍬",
    footerCornerRight: "🦇 🕸️ 🎃",
    footerBadgeLabel: "Halloween 🎃",
    footerSpeechLeft: "Bùùù! 👻",
    footerSpeechRight: "Cho kẹo nè! 🍬",
    isDarkFooter: true,
    particleKind: "spooky",
    particleChars: ["🎃", "🦇", "👻", "✨"],
    badgeText: "Trick or Treat",
    speechLeft: "Bùùù! 👻",
    speechRight: "Cho kẹo nè! 🍬",
    isDarkBanner: true,
    dateRange: { startMonth: 10, startDay: 20, endMonth: 10, endDay: 31 },
  },
  thanksgiving: {
    id: "thanksgiving",
    name: "Lễ Tạ Ơn (Thanksgiving)",
    shortName: "Tạ Ơn",
    group: "world",
    emoji: "🦃",
    seasonLabel: "Cuối tháng 11",
    defaultGreeting: "Happy Thanksgiving — Biết Ơn & Gắn Kết Yêu Thương!",
    description: "Tông nâu hổ phách, cam mùa thu và vàng mật ong ấm cúng với lá phong rơi dịu dàng.",
    bannerGradient: "linear-gradient(135deg, #78350F 0%, #B45309 50%, #D97706 100%)",
    bannerAccent: "#FDE68A",
    pageBgGradient:
      "radial-gradient(circle at 12% 10%, rgba(180,83,9,0.1), transparent 38%), radial-gradient(circle at 88% 10%, rgba(217,119,6,0.12), transparent 36%)",
    headerTintClass: "bg-amber-50/90 border-amber-300/70",
    primaryColor: "#B45309",
    secondaryColor: "#D97706",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #78350F 0%, #451A03 100%)",
    footerAccent: "#D97706",
    footerLightColors: ["#FDE68A", "#FB923C", "#FBBF24", "#FCA5A5"],
    footerIcons: ["🦃", "🍁", "🥧", "🍂", "🌾"],
    footerCornerLeft: "🍁 🦃 🌾",
    footerCornerRight: "🥧 🍂 🍁",
    footerBadgeLabel: "Tạ Ơn 🍁",
    footerSpeechLeft: "Biết ơn! 🍁",
    footerSpeechRight: "Ấm áp nhé! 🥧",
    isDarkFooter: true,
    particleKind: "leaf",
    particleChars: ["🍁", "🍂", "🌾", "✨"],
    badgeText: "Happy Thanksgiving",
    speechLeft: "Biết ơn! 🍁",
    speechRight: "Ấm áp nhé! 🥧",
    isDarkBanner: true,
    dateRange: { startMonth: 11, startDay: 23, endMonth: 11, endDay: 30 },
  },
  "new-year": {
    id: "new-year",
    name: "Năm Mới Quốc Tế",
    shortName: "New Year",
    group: "world",
    emoji: "🎆",
    seasonLabel: "Cuối T12 – Đầu T1",
    defaultGreeting: "Happy New Year — Khởi Đầu Bùng Nổ Cùng Công Nghệ AR!",
    description: "Xanh đêm sang trọng điểm vàng champagne, pháo giấy confetti và tia sao chúc mừng.",
    bannerGradient: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #B45309 100%)",
    bannerAccent: "#FACC15",
    pageBgGradient:
      "radial-gradient(circle at 15% 10%, rgba(30,58,138,0.1), transparent 38%), radial-gradient(circle at 85% 10%, rgba(250,204,21,0.12), transparent 36%)",
    headerTintClass: "bg-slate-50/95 border-amber-200/80",
    primaryColor: "#1E3A8A",
    secondaryColor: "#EAB308",
    waveColor: "#F4F6FC",
    footerGradient: "linear-gradient(180deg, #0F172A 0%, #1E293B 100%)",
    footerAccent: "#EAB308",
    footerLightColors: ["#FACC15", "#60A5FA", "#FDE047", "#34D399"],
    footerIcons: ["🎆", "🥂", "🎉", "✨", "🎊"],
    footerCornerLeft: "🎆 🎉 ✨",
    footerCornerRight: "🎊 ✨ 🎆",
    footerBadgeLabel: "New Year 🎆",
    footerSpeechLeft: "Chúc mừng! 🎆",
    footerSpeechRight: "Bứt phá! 🎉",
    isDarkFooter: true,
    particleKind: "confetti",
    particleChars: ["🎉", "🎊", "✨", "🎆"],
    badgeText: "Happy New Year",
    speechLeft: "Chúc mừng! 🎆",
    speechRight: "Bứt phá! 🎉",
    isDarkBanner: true,
    dateRange: { startMonth: 12, startDay: 28, endMonth: 1, endDay: 10 },
  },
};

export const THEME_LIST: SeasonalThemeMeta[] = Object.values(SEASONAL_THEMES);

export const THEME_GROUP_LABELS: Record<ThemeGroup, string> = {
  classic: "Mặc định",
  vietnam: "Lễ hội & Mùa Việt Nam",
  world: "Lễ hội lớn Thế giới",
};

export function isValidThemeId(value: unknown): value is SeasonalThemeId {
  return typeof value === "string" && value in SEASONAL_THEMES;
}

export function detectSeasonThemeByDate(date: Date = new Date()): SeasonalThemeId {
  const m = date.getMonth() + 1;
  const d = date.getDate();

  for (const theme of THEME_LIST) {
    if (!theme.dateRange) continue;
    const { startMonth, startDay, endMonth, endDay } = theme.dateRange;
    const val = m * 100 + d;
    const start = startMonth * 100 + startDay;
    const end = endMonth * 100 + endDay;

    if (start <= end) {
      if (val >= start && val <= end) return theme.id;
    } else {
      // wraps year end (e.g. Dec 28 -> Jan 10)
      if (val >= start || val <= end) return theme.id;
    }
  }
  return "default";
}
