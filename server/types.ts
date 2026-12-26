export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_JSON"
  | "INVALID_QUERY"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export interface ApiErrorResponse {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, string[]>;
  };
}

export type ProjectStatus = "production" | "showcase" | "wip" | "prototype";

export type ProjectCategory =
  | "Enterprise Application"
  | "Creative Web Development"
  | "SaaS Product Concept"
  | "Creative Technology";

export type ProjectCategorySlug =
  | "enterprise"
  | "creative-web"
  | "saas-concept"
  | "creative-tech";

export interface ProjectSummary {
  id: string;
  number: "01" | "02" | "03" | "04";
  title: string;
  category: ProjectCategory;
  categorySlug: ProjectCategorySlug;
  status: ProjectStatus;
  statusLabel: string;
  summary: string;
  techStack: string[];
  role: string;
  company: string | null;
  period: string | null;
  highlights: string[];
  architecture: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  confidential: boolean;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  emailSent: boolean;
  ipHash: string;
}

export type PlaygroundAction =
  | "ping-architecture"
  | "optimize-query-demo"
  | "java-stack-check";

export interface PlaygroundInspectResponse {
  status: "ok";
  action: PlaygroundAction;
  simulatedController: string;
  latencyMs: number;
  architectureTrace: string[];
  result: Record<string, unknown>;
  timestamp: string;
}

export interface MailerResult {
  sent: boolean;
  reason?: "unconfigured" | "error";
}

export interface ContactMailer {
  sendContactNotification: (submission: ContactSubmission) => Promise<MailerResult>;
}

export interface CreateAppOptions {
  dbPath?: string;
  resumeDir?: string;
  clientDistDir?: string;
  serveClient?: boolean;
  corsOrigin?: string;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
  ipHashSalt?: string;
  mailer?: ContactMailer;
}
