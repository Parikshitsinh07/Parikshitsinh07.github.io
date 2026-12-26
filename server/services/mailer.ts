import nodemailer from "nodemailer";
import type { ContactMailer, ContactSubmission, MailerResult } from "../types.js";

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  toEmail: string;
  fromEmail: string;
}

export function resolveSmtpConfig(
  env: NodeJS.ProcessEnv = process.env
): SmtpConfig | null {
  const host = env.SMTP_HOST?.trim();
  const portRaw = env.SMTP_PORT?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  const toEmail = env.CONTACT_TO_EMAIL?.trim();

  if (!host || !portRaw || !user || !pass || !toEmail) {
    return null;
  }

  const port = Number(portRaw);
  if (!Number.isInteger(port) || port <= 0) {
    return null;
  }

  return {
    host,
    port,
    user,
    pass,
    toEmail,
    fromEmail: env.CONTACT_FROM_EMAIL?.trim() || user,
  };
}

export function createSmtpMailer(
  env: NodeJS.ProcessEnv = process.env
): ContactMailer {
  return {
    async sendContactNotification(
      submission: ContactSubmission
    ): Promise<MailerResult> {
      const config = resolveSmtpConfig(env);
      if (!config) {
        return { sent: false, reason: "unconfigured" };
      }

      try {
        const transporter = nodemailer.createTransport({
          host: config.host,
          port: config.port,
          secure: config.port === 465,
          auth: {
            user: config.user,
            pass: config.pass,
          },
          connectionTimeout: 5000,
          greetingTimeout: 5000,
          socketTimeout: 5000,
        });

        await transporter.sendMail({
          from: config.fromEmail,
          to: config.toEmail,
          replyTo: submission.email,
          subject: `[Portfolio Contact] ${submission.subject}`,
          text: [
            `Reference ID: ${submission.id}`,
            `From: ${submission.name} <${submission.email}>`,
            `Received At: ${submission.createdAt}`,
            "",
            submission.message,
          ].join("\n"),
        });

        return { sent: true };
      } catch (err) {
        console.warn("[mailer] Optional SMTP notification failed:", err);
        return { sent: false, reason: "error" };
      }
    },
  };
}
