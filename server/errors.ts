import type { Response } from "express";
import type { ZodError } from "zod";
import type { ApiErrorCode, ApiErrorResponse } from "./types.js";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ApiErrorCode;
  public readonly details?: Record<string, string[]>;

  constructor(
    statusCode: number,
    code: ApiErrorCode,
    message: string,
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function formatZodFieldErrors(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key =
      issue.path.length > 0 ? issue.path.map(String).join(".") : "_request";
    if (!details[key]) {
      details[key] = [];
    }
    if (!details[key].includes(issue.message)) {
      details[key].push(issue.message);
    }
  }

  return details;
}

export function sendError(
  res: Response,
  statusCode: number,
  code: ApiErrorCode,
  message: string,
  details?: Record<string, string[]>
): Response {
  const payload: ApiErrorResponse = {
    error: {
      code,
      message,
      ...(details && Object.keys(details).length > 0 ? { details } : {}),
    },
  };
  return res.status(statusCode).json(payload);
}
