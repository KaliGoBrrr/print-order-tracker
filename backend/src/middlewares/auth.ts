import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: string;
  };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Chưa đăng nhập (Thiếu Token Bearer)" });
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "default_secret") as any;
    req.user = {
      id: Number(decoded.id),
      role: String(decoded.role),
    };
    next();
  } catch (error) {
    res.status(401).json({ error: "Token không hợp lệ hoặc đã hết hạn" });
    return;
  }
};

export const authorizeStaff = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== "STAFF" && req.user?.role !== "ADMIN") {
    res.status(403).json({ error: "Quyền truy cập bị từ chối. Chỉ STAFF hoặc ADMIN mới có quyền này" });
    return;
  }
  next();
};

export const authorizeAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== "ADMIN") {
    res.status(403).json({ error: "Quyền truy cập bị từ chối. Cần quyền ADMIN tối cao" });
    return;
  }
  next();
};
