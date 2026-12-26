import { Router } from "express";
import { z } from "zod";
import { formatZodFieldErrors, sendError } from "../errors.js";
import type { PlaygroundAction, PlaygroundInspectResponse } from "../types.js";

const PlaygroundInspectSchema = z.object({
  action: z.enum(
    ["ping-architecture", "optimize-query-demo", "java-stack-check"],
    {
      required_error: "Action is required.",
      invalid_type_error:
        "Action must be one of: ping-architecture, optimize-query-demo, java-stack-check.",
    }
  ),
  payload: z.record(z.unknown()).optional(),
});

function buildInspectResponse(
  action: PlaygroundAction,
  payload: Record<string, unknown> | undefined,
  startedAt: number
): PlaygroundInspectResponse {
  const timestamp = new Date().toISOString();

  switch (action) {
    case "ping-architecture": {
      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
      return {
        status: "ok",
        action,
        simulatedController: "TenderArchitectureController#pingArchitecture",
        latencyMs,
        architectureTrace: [
          "1. Client -> Angular HttpClient dispatches POST /api/playground/inspect",
          "2. API Gateway / Express Router -> Zod request schema validated",
          "3. Spring Boot Controller -> TenderArchitectureController#pingArchitecture",
          "4. Service Layer -> @Service orchestrates tender domain validation",
          "5. Repository Layer -> Hibernate/JPA executes parameterized query",
          "6. Database -> MySQL / Oracle returns committed projection",
          "7. ResponseEntity<ArchitectureHealth> -> 200 OK JSON serialized",
        ],
        result: {
          pipeline: [
            "Client",
            "Angular",
            "REST API",
            "Spring Boot",
            "Service Layer",
            "Repository",
            "Database",
          ],
          healthy: true,
          echoPayload: payload ?? null,
        },
        timestamp,
      };
    }

    case "optimize-query-demo": {
      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
      return {
        status: "ok",
        action,
        simulatedController: "QueryOptimizationController#inspectBatchFetch",
        latencyMs,
        architectureTrace: [
          "1. Client -> Angular UI triggers tender list request",
          "2. API Gateway / Express Router -> Zod request schema validated",
          "3. Spring Boot Controller -> QueryOptimizationController#inspectBatchFetch",
          "4. Service Layer -> @Transactional(readOnly = true) replaces N+1 lazy loop with JOIN FETCH + DTO projection",
          "5. Repository / SQL -> MySQL/Oracle roundtrips reduced from ~50 queries/req to 2 queries/req (~96% reduction)",
          "6. ResponseEntity<TraceReport> -> 200 OK JSON serialized",
        ],
        result: {
          beforeQueriesPerRequest: 50,
          afterQueriesPerRequest: 2,
          reductionPercent: 96,
          technique: "Hibernate/JPA JOIN FETCH + targeted SQL projection",
          echoPayload: payload ?? null,
        },
        timestamp,
      };
    }

    case "java-stack-check": {
      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
      return {
        status: "ok",
        action,
        simulatedController: "DeveloperStackController#inspectToolkit",
        latencyMs,
        architectureTrace: [
          "1. Client -> Playground Simulator dispatches stack inspection",
          "2. API Gateway / Express Router -> Zod request schema validated",
          "3. Spring Boot Controller -> DeveloperStackController#inspectToolkit",
          "4. Service Layer -> Aggregates verified production & exploring skill matrices",
          "5. ResponseEntity<StackSnapshot> -> 200 OK JSON serialized",
        ],
        result: {
          developer: "Parikshitsinh Vaghela",
          primaryRole: "Java Full Stack Developer",
          productionStack: [
            "Java",
            "Spring Boot",
            "Spring MVC",
            "Spring Security",
            "REST APIs",
            "Microservices",
            "Hibernate/JPA",
            "MySQL",
            "Oracle SQL",
            "Angular",
            "React",
            "JUnit",
          ],
          currentlyExploring: [
            "Advanced Microservices Architecture",
            "Apache Kafka",
            "Redis",
            "Java Virtual Threads (21+)",
            "Scalable Backend Systems",
          ],
          echoPayload: payload ?? null,
        },
        timestamp,
      };
    }
  }
}

export function createPlaygroundRouter(): Router {
  const router = Router();

  router.post("/inspect", (req, res) => {
    const startedAt = performance.now();
    const parsed = PlaygroundInspectSchema.safeParse(req.body);

    if (!parsed.success) {
      return sendError(
        res,
        400,
        "VALIDATION_ERROR",
        "Invalid playground inspect request.",
        formatZodFieldErrors(parsed.error)
      );
    }

    const responsePayload = buildInspectResponse(
      parsed.data.action,
      parsed.data.payload,
      startedAt
    );

    return res.status(200).json(responsePayload);
  });

  return router;
}
