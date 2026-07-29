import { Router } from "express";
import { getAllUsers, createUser, updateUser, deleteUser, getAllOrders, updateOrderStatus } from "../controllers/adminController";
import { authorizeAdmin, authorizeStaff } from "../middlewares/auth";

const router = Router();

// Routes cho User (Chỉ ADMIN)
router.get("/users", authorizeAdmin, getAllUsers);
router.post("/users", authorizeAdmin, createUser);
router.put("/users/:id", authorizeAdmin, updateUser);
router.delete("/users/:id", authorizeAdmin, deleteUser);

// Routes cho Order (STAFF hoặc ADMIN)
router.get("/orders", authorizeStaff, getAllOrders);
router.put("/orders/:id", authorizeStaff, updateOrderStatus);

export default router;
