import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import type { UserRole } from "../modules/auth/auth.interface";


const authenticate = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return next(new AppError(401, "Missing authorization header"));
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;
    if (!token) {
      return next(new AppError(401, "Missing token"));
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    } catch (error) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    if (roles.length && !roles.includes(decoded.role)) {
      return next(
        new AppError(403, "Access denied: Not authorized for this role"),
      );
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  };
};

export { authenticate };
