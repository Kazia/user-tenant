/**
 * Email Service — Operations Layer (Public API)
 *
 * This file composes the client (client.ts) with templates (templates.ts)
 * to provide high-level send functions. Mirrors how actions.ts composes
 * the DB client with schema definitions.
 *
 * All functions are framework-agnostic (no next/* imports).
 */

import { resend, fromEmail, baseUrl } from './client';
import {
  welcomeTemplate,
  testTemplate,
  otpTemplate,
  type EmailContent,
} from './templates';

// ─── Core Send Function ─────────────────────────────────────────────────────

async function send(to: string, content: EmailContent): Promise<void> {
  await resend.emails.send({
    from: fromEmail,
    to,
    subject: content.subject,
    html: content.html,
  });
}

// ─── Public API ─────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(
  to: string,
  userName: string,
): Promise<void> {
  const dashboardUrl = `${baseUrl}/dashboard`;
  const content = welcomeTemplate(userName, dashboardUrl);
  await send(to, content);
}

export async function sendTestEmail(to: string): Promise<void> {
  const content = testTemplate();
  await send(to, content);
}

export async function sendOTPEmail(to: string, code: string): Promise<void> {
  const content = otpTemplate(code);
  await send(to, content);
}
