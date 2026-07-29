# Xây dựng Hệ thống Quản trị (Admin Dashboard)

Kế hoạch này sẽ xây dựng giao diện và hệ thống API để quản trị viên có thể quản lý người dùng (tạo tài khoản nhân viên) và quản lý đơn hàng. Chúng ta sẽ sử dụng quyền `STAFF` làm quyền Quản trị (Admin) trong toàn bộ hệ thống.

## Open Questions

> [!IMPORTANT]
> 1. Hiện tại dự án có 2 Backend (Node.js và Rails). Bạn muốn tôi triển khai API Admin trên **cả hai Backend cùng lúc** hay chỉ tập trung làm **Node.js trước** cho nhanh?
> 2. Đối với giao diện Frontend, bạn có muốn dùng thư viện UI nào (như Tailwind CSS, Vuetify, hay Element Plus) không? Hiện tại project đang dùng Vanilla CSS. Tôi sẽ tự code CSS cực đẹp nếu bạn không chỉ định.

## Proposed Changes

### 1. Backend Node.js (`backend/src`)

#### [NEW] `routes/adminRoutes.ts`
- `GET /api/admin/users`: Lấy danh sách tất cả người dùng.
- `POST /api/admin/users`: Tạo người dùng mới (dùng để tạo tài khoản `STAFF` hoặc `CUSTOMER`).
- `PUT /api/admin/users/:id`: Chỉnh sửa thông tin/chức vụ người dùng.
- `DELETE /api/admin/users/:id`: Xóa tài khoản người dùng.
- `GET /api/admin/orders`: Lấy danh sách tất cả đơn hàng của mọi người.

#### [NEW] `controllers/adminController.ts`
- Cài đặt logic cho các API trên thông qua Prisma Client.

#### [MODIFY] `index.ts`
- Nhúng `adminRoutes` và bảo vệ bằng middleware `authenticate` + `authorizeStaff`.

### 2. Backend Ruby on Rails (`backend-ror/app`) *(Tùy chọn theo câu hỏi 1)*
- Tạo `Admin::UsersController` và cấu hình routes tương đương Node.js.
- Bổ sung kiểm tra quyền `STAFF` trong `ApplicationController`.

### 3. Frontend Vue 3 (`frontend/src`)

#### [MODIFY] `router/index.ts`
- Bổ sung các Route cho Dashboard.
- Cài đặt Navigation Guard (`beforeEach`): Nếu route có `meta: { requiresStaff: true }` mà `user.role !== 'STAFF'` thì đá về trang chủ.

#### [NEW] `views/AdminDashboard.vue`
- Layout chính của trang quản trị (Có Sidebar bên trái, Header bên trên).

#### [NEW] `views/admin/UsersManagement.vue`
- Giao diện bảng (Table) danh sách người dùng.
- Nút "Thêm nhân viên", "Sửa", "Xóa".

#### [NEW] `views/admin/OrdersManagement.vue`
- Giao diện bảng danh sách toàn bộ đơn hàng.
- Cho phép duyệt trạng thái đơn hàng (PENDING -> PRINTING -> COMPLETED).

## Verification Plan

### Manual Verification
1. Trực tiếp vào Database Supabase sửa thủ công tài khoản của bạn thành `role: "STAFF"`.
2. Đăng nhập vào Frontend, hệ thống sẽ tự động hiện nút "Admin Dashboard".
3. Truy cập vào Dashboard, thử tạo 1 tài khoản nhân viên mới và 1 tài khoản khách hàng.
4. Thử đăng nhập bằng tài khoản nhân viên mới để kiểm tra phân quyền.
