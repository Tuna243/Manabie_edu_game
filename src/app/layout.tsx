import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Manabie Edu Game Hub — Kho Trò Chơi Giáo Dục Tương Tác & AR",
  description:
    "Kho sản phẩm trò chơi giáo dục tương tác và thực tế ảo tăng cường (AR) của Manabie. Quản lý, trình chiếu lớp học và tải lên trò chơi mới dễ dàng.",
  keywords: [
    "Manabie",
    "AR Game",
    "Trò chơi giáo dục",
    "AI Education",
    "Game tương tác lớp học",
    "MediaPipe",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="font-sans min-h-screen flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
