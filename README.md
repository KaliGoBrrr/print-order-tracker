# Print Order Tracker

[![Live Demo - Node.js](https://img.shields.io/badge/Live%20Demo-Node.js%20Backend-22c55e?style=for-the-badge)](https://print-order-tracker-eta.vercel.app/)
[![Live Demo - Ruby on Rails](https://img.shields.io/badge/Live%20Demo-Ruby%20on%20Rails%20Backend-f43f5e?style=for-the-badge)](https://print-order-tracker-g63q.vercel.app/)

---

## Live Demo Links / Link Trải Nghiệm

| Version / Phiên bản | Tech Stack | Live URL |
| :--- | :--- | :--- |
| **Backend 1: Node.js** | Vue 3 + TypeScript · Express + Prisma | https://print-order-tracker-eta.vercel.app/ |
| **Backend 2: Ruby on Rails** | Vue 3 + TypeScript · Rails 8 + ActiveRecord | https://print-order-tracker-g63q.vercel.app/ |

> **Note / Lưu ý:**
> - Both versions share the **exact same PostgreSQL database (Supabase)** — any order or account created on one link will immediately appear on the other. *(Cả 2 bản dùng chung 1 database PostgreSQL trên Supabase, dữ liệu đồng bộ trực tiếp giữa 2 link.)*
> - Backends are hosted on Render Free Tier, so the first request may take **30–50 seconds** to wake up. *(Backend chạy trên Render miễn phí nên lần truy cập đầu có thể mất 30–50 giây để khởi động.)*

---

## Demo Accounts / Tài Khoản Dùng Thử

| Role / Vai trò | Email | Password / Mật khẩu |
| :--- | :--- | :--- |
| **Admin** | `admin@admin.com` | `123456` |
| **Staff** | `staff1@test.com` | `123456` |
| **Customer** | `khach1@test.com` | `123456` |

*(Or register a new `CUSTOMER` account directly on the Login page / Hoặc tự đăng ký tài khoản `CUSTOMER` mới ngay trên trang đăng nhập.)*

---

## English

### About the Project
**Print Order Tracker** is a full-stack web application for managing and tracking print orders. It uses a single **Vue 3 + TypeScript** frontend connected to **two interchangeable backends** (**Node.js/Express + Prisma** and **Ruby on Rails + ActiveRecord**) sharing one **PostgreSQL (Supabase)** database and **Cloudinary** for design image storage.

### How to Use
1. **Open either Live Demo link** above and check the **`BE:` badge** at the top bar to see which backend is currently serving requests (`Node.js` or `Ruby on Rails`).
2. **Sign in** with one of the demo accounts (or register a new account):
   - **Customer (`khach1@test.com`):** Create a new print order (with design image upload), track order status, or cancel `PENDING` orders.
   - **Staff (`staff1@test.com`):** View all orders, update order status (`PENDING` → `PRINTING` → `COMPLETED`), or delete orders.
   - **Admin (`admin@admin.com`):** Access the Admin Panel to manage all users (create/edit/delete/change roles) and all orders.
3. **Test Dual-Backend Sync:** Create or update an order on the **Node.js** link, then open the **Ruby on Rails** link and log in — the same data will appear immediately.

---

## Tiếng Việt

### Giới Thiệu Dự Án
**Print Order Tracker** là ứng dụng web full-stack hỗ trợ đặt và theo dõi tiến độ đơn hàng in ấn. Dự án sử dụng chung một giao diện **Vue 3 + TypeScript** kết nối với **2 backend độc lập** (**Node.js/Express + Prisma** và **Ruby on Rails + ActiveRecord**), dùng chung 1 cơ sở dữ liệu **PostgreSQL (Supabase)** và lưu ảnh thiết kế trên **Cloudinary**.

### Hướng Dẫn Sử Dụng
1. **Mở một trong 2 đường link Live Demo** ở trên và xem nhãn **`BE:`** trên thanh điều hướng để biết đang chạy backend nào (`Node.js` hoặc `Ruby on Rails`).
2. **Đăng nhập** bằng các tài khoản dùng thử (hoặc tự đăng ký tài khoản mới):
   - **Customer (`khach1@test.com`):** Tạo đơn in mới (kèm tải ảnh thiết kế), theo dõi trạng thái đơn hoặc hủy đơn khi còn ở trạng thái `PENDING`.
   - **Staff (`staff1@test.com`):** Xem danh sách đơn hàng, cập nhật trạng thái xử lý (`PENDING` → `PRINTING` → `COMPLETED`) hoặc xóa đơn.
   - **Admin (`admin@admin.com`):** Truy cập trang Quản trị để quản lý toàn bộ người dùng (thêm/sửa/xóa/phân quyền) và toàn bộ đơn hàng.
3. **Kiểm tra đồng bộ 2 Backend:** Tạo hoặc cập nhật đơn hàng ở link **Node.js**, sau đó mở link **Ruby on Rails** đăng nhập lại sẽ thấy dữ liệu được đồng bộ ngay lập tức.
