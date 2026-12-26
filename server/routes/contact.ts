import crypto from "node:crypto";
import type { Request } from "express";
import { Router } from "express";
import { z } from "zod";
import type { ContactRepository } from "../db.js";
import { formatZodFieldErrors, sendError } from "../errors.js";
import type { ContactMailer, ContactSubmission } from "../types.js";

const ContactSchema = z.object({
  name: z
    .string({ required_error: "Name is required." })
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string({ required_error: "Email is required." })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254, "Email must be 254 characters or fewer."),
  subject: z
    .string({ required_error: "Subject is required." })
    .trim()
    .min(3, "Subject must be at least 3 characters.")
    .max(150, "Subject must be 150 characters or fewer."),
  message: z
    .string({ required_error: "Message is required." })
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(2000, "Message must be 2000 characters or fewer."),
});

export interface ContactRouterDeps {
  repository: ContactRepository;
  mailer: ContactMailer;
  rateLimitMax: number;
  rateLimitWindowMs: number;
  ipHashSalt: string;
}

function extractClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim().length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

function hashIp(ip: string, salt: string): string {
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function createContactRouter(deps: ContactRouterDeps): Router {
  const router = Router();

  router.post("/", async (req, res) => {
    const parsed = ContactSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(
        res,
        400,
        "VALIDATION_ERROR",
        "Please check the highlighted fields and try again.",
        formatZodFieldErrors(parsed.error)
      );
    }

    const clientIp = extractClientIp(req);
    const ipHash = hashIp(clientIp, deps.ipHashSalt);
    const nowMs = Date.now();
    const windowStartIso = new Date(nowMs - deps.rateLimitWindowMs).toISOString();

    try {
      const recentCount = deps.repository.countRecentByIpHash(
        ipHash,
        windowStartIso
      );

      if (recentCount >= deps.rateLimitMax) {
        const oldestIso = deps.repository.getOldestRecentTimestamp(
          ipHash,
          windowStartIso
        );
        let retryAfterSeconds = Math.ceil(deps.rateLimitWindowMs / 1000);
        if (oldestIso) {
          const oldestMs = Date.parse(oldestIso);
          if (!Number.isNaN(oldestMs)) {
            const remainingMs = oldestMs + deps.rateLimitWindowMs - nowMs;
            retryAfterSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
          }
        }

        res.setHeader("Retry-After", String(retryAfterSeconds));
        return sendError(
          res,
          429,
          "RATE_LIMITED",
          "Too many messages sent recently. Please wait a moment or email vaghelaparikshitsinh257@gmail.com directly."
        );
      }

      const referenceId = crypto.randomUUID();
      const receivedAt = new Date(nowMs).toISOString();

      const draftSubmission: ContactSubmission = {
        id: referenceId,
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
        createdAt: receivedAt,
        emailSent: false,
        ipHash,
      };

      const mailResult = await deps.mailer.sendContactNotification(draftSubmission);
      const finalSubmission: ContactSubmission = {
        ...draftSubmission,
        emailSent: mailResult.sent,
      };

      deps.repository.insertSubmission(finalSubmission);

      const confirmationMessage = finalSubmission.emailSent
        ? `Your message has been saved and an email notification was sent. Reference ID: ${referenceId}.`
        : `Your message has been saved to the portfolio inbox. Reference ID: ${referenceId}.`;

      return res.status(201).json({
        status: "received",
        referenceId,
        receivedAt,
        emailSent: finalSubmission.emailSent,
        message: confirmationMessage,
      });
    } catch (err) {
      console.error("[contact] Failed to persist contact submission:", err);
      return sendError(
        res,
        500,
        "INTERNAL_ERROR",
        "Unable to save your message right now. Please try again shortly."
      );
    }
  });

  return router;
}
