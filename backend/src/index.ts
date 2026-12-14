import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "./prisma";
import authRoutes from "./routes/authRoutes";
import orderRoutes from "./routes/orderRoutes";
import adminRoutes from "./routes/adminRoutes";
import { authenticate, authorizeStaff } from "./middlewares/auth";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Gắn các đường dẫn API chính
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", authenticate, adminRoutes);

// API kiểm tra Server hoạt động
app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    status: "OK",
    backend: "nodejs",
    label: "Node.js (Express + Prisma)",
    message: "Backend Node.js Print Order Tracker đang chạy!",
  });
});

// API kiểm tra kết nối Database
app.get("/api/users", async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Lỗi kết nối Database. Kiểm tra lại mật khẩu trong file .env" });
  }
});

app.listen(PORT, () => {
  console.log(`Server Backend đang chạy tại: http://localhost:${PORT}`);
});
