import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { config, logger } from "../config";
import { UnauthorizedError } from "../shared/errors";

export function apiKeyAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const apiKey = req.headers["x-api-key"] as string | undefined;
  const apiSecret = req.headers["x-api-secret"] as string | undefined;

  if (!apiKey || !apiSecret) {
    logger.warn("Missing API key headers", {
      ip: req.ip,
      path: req.path,
    });
    next(new UnauthorizedError("Missing API key credentials"));
    return;
  }

  const keyValid = timingSafeEqual(apiKey, config.apiKeys.key);
  const secretValid = timingSafeEqual(apiSecret, config.apiKeys.secret);

  if (!keyValid || !secretValid) {
    logger.warn("Invalid API key pair", {
      ip: req.ip,
      path: req.path,
    });
    next(new UnauthorizedError("Invalid API key credentials"));
    return;
  }

  logger.debug("API key authentication successful");
  next();
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(a);
    crypto.timingSafeEqual(bufA, bufB);
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
