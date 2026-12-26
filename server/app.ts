import fs from "node:fs";
import path from "node:path";
import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { createContactRepository, initDatabase } from "./db.js";
import { AppError, sendError } from "./errors.js";
import { createContactRouter } from "./routes/contact.js";
import { createHealthRouter } from "./routes/health.js";
import { createPlaygroundRouter } from "./routes/playground.js";
import { createProjectsRouter } from "./routes/projects.js";
import { createSmtpMailer } from "./services/mailer.js";
import type { CreateAppOptions } from "./types.js";

const DEFAULT_RATE_LIMIT_MAX = 5;
const DEFAULT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

export function createApp(options: CreateAppOptions = {}) {
  const app = express();
  app.set("trust proxy", 1);

  const db = initDatabase(options.dbPath);
  const contactRepo = createContactRepository(db);
  const mailer = options.mailer ?? createSmtpMailer();

  const corsRaw =
    options.corsOrigin ?? process.env.CORS_ORIGIN ?? "http://localhost:5173";
  const allowedOrigins = corsRaw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins.length <= 1 ? allowedOrigins[0] : allowedOrigins,
    })
  );

  app.use(express.json({ limit: "64kb" }));

  app.use(
    (err: unknown, _req: Request, res: Response, next: NextFunction): void => {
      if (
        err instanceof SyntaxError &&
        "status" in err &&
        (err as { status?: number }).status === 400 &&
        "body" in err
      ) {
        sendError(res, 400, "INVALID_JSON", "Malformed JSON request body.");
        return;
      }
      next(err);
    }
  );

  app.use("/api/health", createHealthRouter());
  app.use("/api/projects", createProjectsRouter());
  app.use("/api/playground", createPlaygroundRouter());
  app.use(
    "/api/contact",
    createContactRouter({
      repository: contactRepo,
      mailer,
      rateLimitMax: options.rateLimitMax ?? DEFAULT_RATE_LIMIT_MAX,
      rateLimitWindowMs:
        options.rateLimitWindowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS,
      ipHashSalt:
        options.ipHashSalt ??
        process.env.IP_HASH_SALT ??
        "parikshit-portfolio-rate-limit",
    })
  );

  app.use("/api", (_req, res) => {
    sendError(res, 404, "NOT_FOUND", "API endpoint not found.");
  });

  const resumeDir =
    options.resumeDir ?? path.resolve(process.cwd(), "public/resume");

  app.use(
    "/resume",
    express.static(resumeDir, {
      setHeaders(res, filePath) {
        if (filePath.toLowerCase().endsWith(".pdf")) {
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader(
            "Content-Disposition",
            `inline; filename="${path.basename(filePath)}"`
          );
        }
      },
    })
  );

  app.use("/resume", (_req, res) => {
    sendError(res, 404, "NOT_FOUND", "Resume asset not found.");
  });

  const serveClient =
    options.serveClient ?? process.env.NODE_ENV === "production";
  const clientDistDir =
    options.clientDistDir ?? path.resolve(process.cwd(), "dist");

  if (serveClient && fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));

    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/resume")) {
        next();
        return;
      }
      const indexFile = path.join(clientDistDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      next();
    });
  }

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
      if (err instanceof AppError) {
        sendError(res, err.statusCode, err.code, err.message, err.details);
        return;
      }
      console.error("[server] Unhandled error:", err);
      sendError(
        res,
        500,
        "INTERNAL_ERROR",
        "An unexpected server error occurred."
      );
    }
  );

  return {
    app,
    db,
    close: () => {
      try {
        db.close();
      } catch {
        // Ignore if already closed
      }
    },
  };
}
