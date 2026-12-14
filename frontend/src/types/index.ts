export type UserRole = "CUSTOMER" | "STAFF" | "ADMIN";
export type OrderStatus = "PENDING" | "PRINTING" | "COMPLETED" | "DONE";

export interface UserSummary {
  id?: number;
  name: string;
  email: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  createdAt?: string;
  created_at?: string;
}

export interface Order {
  id: number;
  title: string;
  quantity: number;
  status: OrderStatus;
  imageUrl?: string | null;
  image_url?: string | null;
  userId?: number;
  user_id?: number;
  createdAt?: string;
  created_at?: string;
  user?: UserSummary;
}

export const PROTECTED_DEMO_EMAILS = [
  "admin@admin.com",
  "staff1@test.com",
  "khach1@test.com",
];

export const formatDate = (rawDate?: string | null): string => {
  if (!rawDate) return "—";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("vi-VN");
};

export const getOrderImage = (order: Order): string | undefined =>
  order.imageUrl || order.image_url || undefined;
