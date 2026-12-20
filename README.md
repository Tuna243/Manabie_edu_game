# Manabie Edu Game Hub

Kho sản phẩm trò chơi giáo dục tương tác &amp; thực tế ảo tăng cường (AR) của **Manabie**. Hệ thống được thiết kế mới theo nhận diện thương hiệu Manabie, hỗ trợ trình chiếu trực tiếp trên lớp học, đóng góp trò chơi mới và quản lý tập trung với **Supabase**.

> Dự án **chỉ** gom các trò chơi tương tác / AR của Manabie và **không** bao gồm bất kỳ sản phẩm mẫu hay thương hiệu nào của bên thứ ba.

## 🎮 Danh sách 5 trò chơi AR / Tương tác tích hợp

| Trò chơi | Thể loại | Điều khiển | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Kéo Co Cùng AI** | AR Cử chỉ tay / Mặt | Vẫy tay AR, Nghiêng đầu AR, Chuột | [Live](https://manabie-aituggame.vercel.app) |
| **Oẳn Tù Xì AR** | Khởi động lớp học | Cử chỉ tay AR (MediaPipe 21 điểm) | [Live](https://oan-tu-xi-ar-game.vercel.app) |
| **Check-in Cảm Xúc AR** | Cảm xúc &amp; SEL | Chụm &amp; thả tay AR | [Live](https://manabie-checkincamxuc.vercel.app) |
| **Thử Tài Thiện Xạ AI** | Tương tác AI | Kéo thả chuột / Cảm ứng / Bàn phím | [Live](https://thu-tai-thien-xa-ai.vercel.app) |
| **Gắp Nhiệm Vụ AR** | AR Cử chỉ tay (Module 1) | 2 tay AR / Chuột | [GitHub Repo](https://github.com/kkhmn4/game-ar-gap-nhiem-vu-demo-manabie) (sẵn sàng gắn Live URL trong Admin) |

## 🚀 Tính năng chính

- **Kho sản phẩm (`/`)**: Tìm kiếm, lọc theo danh mục (`AR Cử chỉ tay`, `Tương tác AI`, `Khởi động`, `Cảm xúc & SEL`), lọc nhanh chỉ AR Camera / chỉ Live, sắp xếp theo lượt chơi.
- **Trình chơi trực tiếp (Player Modal)**: Nhúng iframe hỗ trợ `camera; microphone; fullscreen`, reload nhanh, mở tab mới toàn màn hình và hướng dẫn cấp quyền camera.
- **Trang chi tiết trò chơi (`/games/[slug]`)**: Mục tiêu sư phạm, hướng dẫn chơi từng bước, chế độ điều khiển, công nghệ sử dụng, chia sẻ đường dẫn và game liên quan.
- **Gửi / Đóng góp trò chơi mới (`/submit`)**: Form cho giáo viên và đội ngũ gửi trò chơi mới kèm ảnh bìa chờ xét duyệt.
- **Cổng quản trị (`/admin`)**:
  - Tổng quan KPI, biểu đồ lượt chơi (Recharts), trạng thái Supabase.
  - Quản lý danh sách trò chơi (`/admin/games`): chỉnh sửa Live URL, ảnh bìa, trạng thái công khai/nháp, nổi bật, xóa.
  - Upload trò chơi mới (`/admin/upload`): tải ảnh bìa trực tiếp lên Supabase Storage `game-assets` và xuất bản ngay.
  - Duyệt đề xuất (`/admin/submissions`): duyệt và tự động xuất bản lên kho game hoặc từ chối.
  - Cấu hình cơ sở dữ liệu (`/admin/settings`): kiểm tra kết nối Supabase &amp; sao chép `supabase/schema.sql`.

## 🗄️ Thiết lập Supabase

1. Mở Supabase SQL Editor của dự án.
2. Dán toàn bộ nội dung file [`supabase/schema.sql`](./supabase/schema.sql) và nhấn **Run**.
3. Script sẽ tự động tạo:
   - Bảng `games`, `game_submissions`, `game_plays`, `site_settings`
   - RLS policies &amp; hàm RPC `increment_game_play_count`
   - Storage bucket công khai `game-assets`
   - Dữ liệu mẫu của 5 trò chơi AR Manabie

*(Trước khi chạy SQL, hệ thống vẫn hiển thị đầy đủ 5 trò chơi AR bằng cơ chế fallback cục bộ và tự động chuyển sang đồng bộ Supabase ngay khi bảng sẵn sàng.)*

## ⚙️ Biến môi trường

```env
NEXT_PUBLIC_SUPABASE_URL=https://cnznqhuqzefjqdfdktpk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key
ADMIN_EMAIL=admin@manabie.com
ADMIN_PASSWORD=your-secure-password
```

## 🛠️ Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).
