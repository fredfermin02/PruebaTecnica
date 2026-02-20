import { Request, Response, NextFunction } from "express";
import { logger } from "../config";
import { AppError, ValidationError } from "../shared/errors";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ValidationError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
      statusCode: err.statusCode,
    });
    return;
  }

  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error("Non-operational error", {
        error: err.message,
        stack: err.stack,
      });
    }
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      statusCode: err.statusCode,
    });
    return;
  }

  logger.error("Unhandled error", { error: err.message, stack: err.stack });
  res.status(500).json({
    success: false,
    message: "Internal server error",
    statusCode: 500,
  });
}
