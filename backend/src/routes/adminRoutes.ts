import { Router } from "express";
import { getAllUsers, createUser, updateUser, deleteUser, getAllOrders, updateOrderStatus } from "../controllers/adminController";

const router = Router();

// Routes cho User
router.get("/users", getAllUsers);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Routes cho Order
router.get("/orders", getAllOrders);
router.put("/orders/:id", updateOrderStatus);

export default router;
