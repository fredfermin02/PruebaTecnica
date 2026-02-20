import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config, logger } from "../config";
import { UnauthorizedError } from "../shared/errors";

export interface JwtPayload {
  profileId: string;
  email: string;
  iat?: number;
  exp?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function generateToken(profileId: string, email: string): string {
  const payload: JwtPayload = { profileId, email };
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as string,
    issuer: config.jwt.issuer,
  } as jwt.SignOptions);
}

export function jwtAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    next(new UnauthorizedError("Missing or malformed authorization token"));
    return;
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
    }) as JwtPayload;

    req.user = decoded;
    logger.debug("JWT authentication successful", {
      profileId: decoded.profileId,
    });
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new UnauthorizedError("Token has expired"));
    } else if (error instanceof jwt.JsonWebTokenError) {
      next(new UnauthorizedError("Invalid token"));
    } else {
      next(error);
    }
  }
}
