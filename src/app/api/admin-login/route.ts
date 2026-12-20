import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    const configuredEmail = (process.env.ADMIN_EMAIL || "admin@manabie.com").trim().toLowerCase();
    const configuredPassword = process.env.ADMIN_PASSWORD || "manabie-admin-2026";

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập đầy đủ email và mật khẩu" },
        { status: 400 }
      );
    }

    if (email === configuredEmail && password === configuredPassword) {
      return NextResponse.json({
        success: true,
        user: {
          email: configuredEmail,
          role: "admin",
        },
      });
    }

    return NextResponse.json(
      { success: false, error: "Email hoặc mật khẩu quản trị không đúng" },
      { status: 401 }
    );
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { success: false, error: "Có lỗi xảy ra khi đăng nhập" },
      { status: 500 }
    );
  }
}
