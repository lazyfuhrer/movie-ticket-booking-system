import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../config/jwt.js";

interface CustomRequest extends Request {
  userId?: string;
}

export const optionalAuthMiddleware = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);

      try {
        const decoded = verifyToken(token);

        req.userId = decoded.userId;
      } catch (error: any) {
      }
    }

    next();
  } catch (error) {
    next();
  }
};

export default optionalAuthMiddleware;
