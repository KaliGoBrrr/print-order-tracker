import { Router } from "express";
import { createOrder, getOrders, updateOrderStatus, deleteOrder } from "../controllers/orderController";
import { authenticate, authorizeStaff } from "../middlewares/auth";

const router = Router();

// Tất cả API orders đều yêu cầu đăng ký/đăng nhập (có JWT token)
router.use(authenticate as any);

router.post("/", createOrder as any);
router.get("/", getOrders as any);
router.patch("/:id/status", authorizeStaff as any, updateOrderStatus as any);
router.delete("/:id", deleteOrder as any);

export default router;
