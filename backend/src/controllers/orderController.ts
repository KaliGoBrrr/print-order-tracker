import { Response } from "express";
import { AuthRequest } from "../middlewares/auth";
import prisma from "../prisma";

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, quantity, imageUrl } = req.body;
    const userId = req.user?.id;

    if (!title || !quantity) {
      res.status(400).json({ error: "Vui lòng nhập title và quantity" });
      return;
    }

    const newOrder = await prisma.order.create({
      data: {
        title,
        quantity: Number(quantity),
        imageUrl: imageUrl || null,
        userId: userId!,
      },
    });

    res.status(201).json({ message: "Tạo đơn đặt in thành công", order: newOrder });
  } catch (error) {
    res.status(500).json({ error: "Lỗi server khi tạo đơn đặt in" });
  }
};

export const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const role = req.user?.role;

    if (role === "STAFF" || role === "ADMIN") {
      const allOrders = await prisma.order.findMany({
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      });
      res.json(allOrders);
      return;
    }

    const myOrders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    res.json(myOrders);
  } catch (error) {
    res.status(500).json({ error: "Lỗi server khi lấy danh sách đơn hàng" });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (!["PENDING", "PRINTING", "COMPLETED", "DONE"].includes(status)) {
      res.status(400).json({ error: "Trạng thái không hợp lệ (Chỉ nhận PENDING, PRINTING, COMPLETED)" });
      return;
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    res.json({ message: "Cập nhật trạng thái thành công", order: updatedOrder });
  } catch (error) {
    res.status(500).json({ error: "Lỗi server khi cập nhật đơn hàng" });
  }
};

export const deleteOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orderId = Number(req.params.id);
    const userId = req.user?.id;
    const role = req.user?.role;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      res.status(404).json({ error: "Không tìm thấy đơn hàng" });
      return;
    }

    if (role === "CUSTOMER") {
      if (order.userId !== userId) {
        res.status(403).json({ error: "Không có quyền xóa đơn hàng này" });
        return;
      }
      if (order.status !== "PENDING") {
        res.status(400).json({ error: "Chỉ có thể hủy đơn hàng đang chờ xử lý" });
        return;
      }
    }

    await prisma.order.delete({ where: { id: orderId } });
    res.json({ message: "Xóa đơn hàng thành công" });
  } catch (error) {
    res.status(500).json({ error: "Lỗi server khi xóa đơn hàng" });
  }
};
