import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";

type role = "attendee" | "organizer";

const authenticate = (...roles: role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError(401, "Missing authorization header");
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;
    if (!token) {
      throw new AppError(401, "Missing authorization token");
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    } catch (error) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    if (roles.length && !roles.includes(decoded.role)) {
      return next(
        new AppError(403, "You do not have permission to access this resource"),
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
