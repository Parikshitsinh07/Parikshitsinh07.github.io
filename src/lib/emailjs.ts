import { PROFILE } from '../data/profile';
import {
  ApiClientError,
  type ContactRequest,
  type ContactResponse,
  type TimedApiResponse,
} from './api';

export interface EmailJsConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export function getEmailJsConfig(): EmailJsConfig {
  const env = typeof import.meta !== 'undefined' ? import.meta.env : undefined;
  return {
    serviceId: (env?.VITE_EMAILJS_SERVICE_ID ?? '').trim(),
    templateId: (env?.VITE_EMAILJS_TEMPLATE_ID ?? '').trim(),
    publicKey: (env?.VITE_EMAILJS_PUBLIC_KEY ?? '').trim(),
  };
}

export function isEmailJsConfigured(config: EmailJsConfig = getEmailJsConfig()): boolean {
  return Boolean(config.serviceId && config.templateId && config.publicKey);
}

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';

export async function sendViaEmailJs(
  payload: ContactRequest,
  config: EmailJsConfig = getEmailJsConfig()
): Promise<TimedApiResponse<ContactResponse>> {
  if (!isEmailJsConfigured(config)) {
    throw new ApiClientError(
      'EmailJS is not configured yet (missing Service ID, Template ID, or Public Key).',
      400,
      'EMAILJS_NOT_CONFIGURED'
    );
  }

  const startedAt = performance.now();
  let response: Response;
  try {
    response = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: config.serviceId,
        template_id: config.templateId,
        user_id: config.publicKey,
        template_params: {
          name: payload.name,
          from_name: payload.name,
          email: payload.email,
          from_email: payload.email,
          reply_to: payload.email,
          subject: payload.subject,
          title: payload.subject,
          message: payload.message,
          to_email: PROFILE.email,
          to_name: PROFILE.name,
        },
      }),
    });
  } catch (err) {
    const msg =
      err instanceof Error && err.message
        ? `EmailJS network error: ${err.message}`
        : 'Unable to reach EmailJS right now. Please check your connection and try again.';
    throw new ApiClientError(msg, 0, 'NETWORK_ERROR');
  }

  const clientLatencyMs = Math.max(1, Math.round(performance.now() - startedAt));
  const responseText = await response.text();

  if (!response.ok) {
    throw new ApiClientError(
      responseText || `EmailJS request failed with status ${response.status}.`,
      response.status,
      'EMAILJS_ERROR',
      undefined,
      { raw: responseText }
    );
  }

  const refId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `EJS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
      : `EJS-${Date.now().toString(36).toUpperCase()}`;

  return {
    status: 201,
    clientLatencyMs,
    data: {
      status: 'received',
      referenceId: refId,
      receivedAt: new Date().toISOString(),
      emailSent: true,
      message: `Your message has been delivered via EmailJS to ${PROFILE.email}.`,
    },
  };
}
