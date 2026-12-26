import { isEmailJsConfigured, sendViaEmailJs } from './emailjs';

export interface ApiErrorEnvelope {
  error: {
    code:
      | 'VALIDATION_ERROR'
      | 'INVALID_JSON'
      | 'INVALID_QUERY'
      | 'NOT_FOUND'
      | 'RATE_LIMITED'
      | 'INTERNAL_ERROR'
      | 'STATIC_HOST_NO_API'
      | string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: Record<string, string[]>;
  rawBody?: unknown;

  constructor(
    message: string,
    status: number,
    code = 'NETWORK_ERROR',
    details?: Record<string, string[]>,
    rawBody?: unknown
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.rawBody = rawBody;
  }
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  uptimeSeconds: number;
  timestamp: string;
  environment: string;
}

export interface ApiProjectSummary {
  id: string;
  number: '01' | '02' | '03' | '04';
  title: string;
  category: string;
  categorySlug: string;
  status: 'production' | 'showcase' | 'wip' | 'prototype';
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

export interface ProjectsApiResponse {
  count: number;
  projects: ApiProjectSummary[];
}

export type PlaygroundAction = 'ping-architecture' | 'optimize-query-demo' | 'java-stack-check';

export interface PlaygroundInspectRequest {
  action: PlaygroundAction;
  payload?: Record<string, unknown>;
}

export interface PlaygroundInspectResponse {
  status: 'ok';
  action: string;
  simulatedController: string;
  latencyMs: number;
  architectureTrace: string[];
  result: Record<string, unknown>;
  timestamp: string;
}

export interface ContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  status: 'received';
  referenceId: string;
  receivedAt: string;
  emailSent: boolean;
  message: string;
}

export interface TimedApiResponse<T> {
  data: T;
  status: number;
  clientLatencyMs: number;
}

const API_BASE_URL =
  typeof import.meta.env !== 'undefined' && import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '')
    : '';

export function isStaticPagesWithoutApi(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('.github.io') &&
    !API_BASE_URL
  );
}

function buildApiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<TimedApiResponse<T>> {
  const startedAt = performance.now();

  if (isStaticPagesWithoutApi()) {
    throw new ApiClientError(
      'No live Express backend is connected on this static GitHub Pages deployment.',
      404,
      'STATIC_HOST_NO_API'
    );
  }

  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(buildApiUrl(path), {
      ...init,
      headers,
    });
  } catch (err) {
    const clientLatencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    const msg =
      err instanceof Error && err.message
        ? `Network error: ${err.message}`
        : 'Unable to reach the API server. Please check your connection and try again.';
    throw new ApiClientError(msg, 0, 'NETWORK_ERROR', undefined, {
      latencyMs: clientLatencyMs,
    });
  }

  const clientLatencyMs = Math.max(1, Math.round(performance.now() - startedAt));

  let parsedBody: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      parsedBody = JSON.parse(text);
    } catch {
      parsedBody = { raw: text };
    }
  }

  if (!response.ok) {
    const envelope = parsedBody as Partial<ApiErrorEnvelope> | null;
    const isNonJsonStatic404 =
      response.status === 404 && !envelope?.error?.code && typeof text === 'string' && text.includes('<html');
    if (isNonJsonStatic404) {
      throw new ApiClientError(
        'No live Express backend is connected on this static deployment.',
        404,
        'STATIC_HOST_NO_API',
        undefined,
        parsedBody
      );
    }
    const errCode = envelope?.error?.code ?? `HTTP_${response.status}`;
    const errMessage =
      envelope?.error?.message ??
      (response.status >= 500
        ? 'The server ran into an unexpected error. Please try again.'
        : `Request failed with status ${response.status}.`);
    throw new ApiClientError(errMessage, response.status, errCode, envelope?.error?.details, parsedBody);
  }

  return {
    data: parsedBody as T,
    status: response.status,
    clientLatencyMs,
  };
}

export const apiClient = {
  getHealth: () => requestJson<HealthResponse>('/api/health', { method: 'GET' }),

  getProjects: (params?: { category?: string; status?: string }) => {
    const search = new URLSearchParams();
    if (params?.category) search.set('category', params.category);
    if (params?.status) search.set('status', params.status);
    const qs = search.toString();
    return requestJson<ProjectsApiResponse>(`/api/projects${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  inspectPlayground: (body: unknown) =>
    requestJson<PlaygroundInspectResponse>('/api/playground/inspect', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  submitContact: (payload: ContactRequest) => {
    if (isEmailJsConfigured()) {
      return sendViaEmailJs(payload);
    }
    return requestJson<ContactResponse>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
