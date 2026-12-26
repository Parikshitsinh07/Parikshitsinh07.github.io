import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import type { ContactMailer } from "../types.js";

describe("Portfolio Backend API", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      fn?.();
    }
  });

  function setupTestApp(options?: {
    rateLimitMax?: number;
    rateLimitWindowMs?: number;
    mailer?: ContactMailer;
  }) {
    const instance = createApp({
      dbPath: ":memory:",
      serveClient: false,
      rateLimitMax: options?.rateLimitMax ?? 5,
      rateLimitWindowMs: options?.rateLimitWindowMs ?? 15 * 60 * 1000,
      mailer: options?.mailer,
    });
    cleanups.push(instance.close);
    return instance;
  }

  describe("GET /api/health", () => {
    it("returns 200 OK with expected service metadata", async () => {
      const { app } = setupTestApp();
      const res = await request(app).get("/api/health");

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/json");
      expect(res.body).toMatchObject({
        status: "ok",
        service: "parikshit-portfolio-api",
      });
      expect(typeof res.body.uptimeSeconds).toBe("number");
      expect(typeof res.body.timestamp).toBe("string");
      expect(typeof res.body.environment).toBe("string");
    });
  });

  describe("GET /api/projects", () => {
    it("returns all 4 verified featured projects", async () => {
      const { app } = setupTestApp();
      const res = await request(app).get("/api/projects");

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(4);
      expect(res.body.projects).toHaveLength(4);
      expect(res.body.projects.map((p: { number: string }) => p.number)).toEqual([
        "01",
        "02",
        "03",
        "04",
      ]);
      expect(res.body.projects[0].title).toBe(
        "International E-Tendering Platform"
      );
      expect(res.body.projects[0].confidential).toBe(true);
    });

    it("filters by valid category slug, category label, and status", async () => {
      const { app } = setupTestApp();

      const bySlug = await request(app).get("/api/projects?category=enterprise");
      expect(bySlug.status).toBe(200);
      expect(bySlug.body.count).toBe(1);
      expect(bySlug.body.projects[0].id).toBe(
        "international-e-tendering-platform"
      );

      const byLabel = await request(app).get(
        "/api/projects?category=Creative%20Web%20Development"
      );
      expect(byLabel.status).toBe(200);
      expect(byLabel.body.count).toBe(1);
      expect(byLabel.body.projects[0].id).toBe("bilaize-creative-website");

      const byStatus = await request(app).get("/api/projects?status=wip");
      expect(byStatus.status).toBe(200);
      expect(byStatus.body.count).toBe(1);
      expect(byStatus.body.projects[0].id).toBe("salespilot");

      const emptyCombo = await request(app).get(
        "/api/projects?category=enterprise&status=prototype"
      );
      expect(emptyCombo.status).toBe(200);
      expect(emptyCombo.body).toEqual({ count: 0, projects: [] });
    });

    it("returns 400 VALIDATION_ERROR on invalid or unknown query params", async () => {
      const { app } = setupTestApp();

      const invalidCategory = await request(app).get(
        "/api/projects?category=blockchain"
      );
      expect(invalidCategory.status).toBe(400);
      expect(invalidCategory.body.error.code).toBe("VALIDATION_ERROR");
      expect(invalidCategory.body.error.details).toHaveProperty("category");

      const unknownParam = await request(app).get("/api/projects?foo=bar");
      expect(unknownParam.status).toBe(400);
      expect(unknownParam.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("POST /api/playground/inspect", () => {
    it("executes all 3 valid actions and returns Spring Boot-style trace output", async () => {
      const { app } = setupTestApp();

      const pingRes = await request(app)
        .post("/api/playground/inspect")
        .send({ action: "ping-architecture", payload: { module: "tenders" } });
      expect(pingRes.status).toBe(200);
      expect(pingRes.body).toMatchObject({
        status: "ok",
        action: "ping-architecture",
        simulatedController: "TenderArchitectureController#pingArchitecture",
      });
      expect(Array.isArray(pingRes.body.architectureTrace)).toBe(true);
      expect(pingRes.body.result.echoPayload).toEqual({ module: "tenders" });

      const queryRes = await request(app)
        .post("/api/playground/inspect")
        .send({ action: "optimize-query-demo" });
      expect(queryRes.status).toBe(200);
      expect(queryRes.body.result).toMatchObject({
        beforeQueriesPerRequest: 50,
        afterQueriesPerRequest: 2,
        reductionPercent: 96,
      });

      const stackRes = await request(app)
        .post("/api/playground/inspect")
        .send({ action: "java-stack-check" });
      expect(stackRes.status).toBe(200);
      expect(stackRes.body.result.productionStack).toContain("Spring Boot");
    });

    it("returns 400 VALIDATION_ERROR on invalid action and 400 INVALID_JSON on malformed body", async () => {
      const { app } = setupTestApp();

      const invalidAction = await request(app)
        .post("/api/playground/inspect")
        .send({ action: "drop-database" });
      expect(invalidAction.status).toBe(400);
      expect(invalidAction.body.error.code).toBe("VALIDATION_ERROR");
      expect(invalidAction.body.error.details).toHaveProperty("action");

      const malformed = await request(app)
        .post("/api/playground/inspect")
        .set("Content-Type", "application/json")
        .send("{bad-json");
      expect(malformed.status).toBe(400);
      expect(malformed.body.error.code).toBe("INVALID_JSON");
    });
  });

  describe("POST /api/contact", () => {
    const validBody = {
      name: "Alex Rivera",
      email: "Alex.Rivera@Example.com",
      subject: "Backend engineering role",
      message: "Hi Parikshit, we loved your Spring Boot query optimization work.",
    };

    it("persists valid submission to SQLite and returns 201 with emailSent: false when SMTP is unconfigured", async () => {
      const { app, db } = setupTestApp();
      const res = await request(app).post("/api/contact").send(validBody);

      expect(res.status).toBe(201);
      expect(res.body.status).toBe("received");
      expect(res.body.emailSent).toBe(false);
      expect(typeof res.body.referenceId).toBe("string");
      expect(typeof res.body.receivedAt).toBe("string");
      expect(res.body.message).toContain(res.body.referenceId);

      const saved = db
        .prepare("SELECT * FROM contact_submissions WHERE id = ?")
        .get(res.body.referenceId) as Record<string, unknown>;
      expect(saved).toBeDefined();
      expect(saved.name).toBe("Alex Rivera");
      expect(saved.email).toBe("alex.rivera@example.com");
      expect(saved.email_sent).toBe(0);
      expect(typeof saved.ip_hash).toBe("string");
    });

    it("returns emailSent: true when configured mailer succeeds", async () => {
      const { app, db } = setupTestApp({
        mailer: {
          sendContactNotification: async () => ({ sent: true }),
        },
      });

      const res = await request(app).post("/api/contact").send(validBody);
      expect(res.status).toBe(201);
      expect(res.body.emailSent).toBe(true);

      const saved = db
        .prepare("SELECT email_sent FROM contact_submissions WHERE id = ?")
        .get(res.body.referenceId) as { email_sent: number };
      expect(saved.email_sent).toBe(1);
    });

    it("returns 400 VALIDATION_ERROR with field details when inputs violate schema", async () => {
      const { app } = setupTestApp();

      const res = await request(app).post("/api/contact").send({
        name: "A",
        email: "not-an-email",
        subject: "Hi",
        message: "Too short",
      });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
      expect(res.body.error.details).toHaveProperty("name");
      expect(res.body.error.details).toHaveProperty("email");
      expect(res.body.error.details).toHaveProperty("subject");
      expect(res.body.error.details).toHaveProperty("message");
    });

    it("returns 400 INVALID_JSON when body is malformed JSON", async () => {
      const { app } = setupTestApp();

      const res = await request(app)
        .post("/api/contact")
        .set("Content-Type", "application/json")
        .send('{"name": "Alex"');

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("INVALID_JSON");
    });

    it("enforces rate limit and returns 429 RATE_LIMITED with Retry-After", async () => {
      const { app } = setupTestApp({ rateLimitMax: 2 });

      const first = await request(app).post("/api/contact").send(validBody);
      const second = await request(app).post("/api/contact").send(validBody);
      const third = await request(app).post("/api/contact").send(validBody);

      expect(first.status).toBe(201);
      expect(second.status).toBe(201);
      expect(third.status).toBe(429);
      expect(third.body.error.code).toBe("RATE_LIMITED");
      expect(Number(third.headers["retry-after"])).toBeGreaterThan(0);
    });

    it("returns 500 INTERNAL_ERROR when database persistence fails", async () => {
      const { app, db } = setupTestApp();
      db.close();

      const res = await request(app).post("/api/contact").send(validBody);
      expect(res.status).toBe(500);
      expect(res.body.error.code).toBe("INTERNAL_ERROR");
    });
  });

  describe("Routing & Static Resume Asset", () => {
    it("returns 404 NOT_FOUND JSON for unknown /api/* routes", async () => {
      const { app } = setupTestApp();
      const res = await request(app).get("/api/nonexistent");

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe("NOT_FOUND");
    });

    it("serves /resume/Parikshitsinh_Vaghela_Resume.pdf as application/pdf and 404 for missing resume files", async () => {
      const { app } = setupTestApp();

      const pdfRes = await request(app).get(
        "/resume/Parikshitsinh_Vaghela_Resume.pdf"
      );
      expect(pdfRes.status).toBe(200);
      expect(pdfRes.headers["content-type"]).toContain("application/pdf");
      expect(pdfRes.headers["content-disposition"]).toContain(
        "Parikshitsinh_Vaghela_Resume.pdf"
      );

      const missingRes = await request(app).get("/resume/does-not-exist.pdf");
      expect(missingRes.status).toBe(404);
      expect(missingRes.body.error.code).toBe("NOT_FOUND");
    });
  });
});
