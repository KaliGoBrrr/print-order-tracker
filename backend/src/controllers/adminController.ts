import { Request, Response } from "express";
import bcrypt from "bcrypt";
import prisma from "../prisma";

// --- Quản lý User ---
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Lỗi khi lấy danh sách nhân viên/khách hàng" });
  }
};

export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name || !role) {
      res.status(400).json({ error: "Vui lòng nhập đủ thông tin" });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(400).json({ error: "Email đã tồn tại" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role === "STAFF" || role === "ADMIN" ? role : "CUSTOMER",
      },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    res.status(201).json({ message: "Tạo tài khoản thành công", user: newUser });
  } catch (error) {
    res.status(500).json({ error: "Lỗi server khi tạo người dùng" });
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, role } = req.body;

    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: { name, role },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    res.json({ message: "Cập nhật thành công", user });
  } catch (error) {
    res.status(500).json({ error: "Lỗi server khi cập nhật người dùng" });
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // Chặn xoá chính mình (tuỳ chọn, nhưng nên có ở frontend)
    await prisma.user.delete({ where: { id: Number(id) } });
    res.json({ message: "Đã xóa tài khoản" });
  } catch (error) {
    res.status(500).json({ error: "Lỗi server khi xóa người dùng (Có thể do còn dính đơn hàng)" });
  }
};

// --- Quản lý Đơn hàng ---
export const getAllOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: { name: true, email: true }
        }
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Lỗi khi lấy danh sách đơn hàng" });
  }
};

export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // PENDING, PRINTING, COMPLETED
    const validStatuses = ["PENDING", "PRINTING", "COMPLETED"];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: "Trạng thái không hợp lệ" });
      return;
    }

    const order = await prisma.order.update({
      where: { id: Number(id) },
      data: { status },
      include: {
        user: { select: { name: true, email: true } }
      }
    });
    res.json({ message: "Cập nhật trạng thái thành công", order });
  } catch (error) {
    res.status(500).json({ error: "Lỗi khi cập nhật trạng thái đơn hàng" });
  }
};
