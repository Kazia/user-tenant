/**
 * Email Templates — Pure Data Layer
 *
 * This file contains pure functions that return email content objects.
 * No side effects, no SDK calls, no env reads.
 * Every template function returns { subject, html } — easily testable in isolation.
 */

// ─── Shared Layout ──────────────────────────────────────────────────────────

const BRAND_COLOR = '#f97316';
const TEXT_COLOR = '#1a1a1a';
const MUTED_COLOR = '#6b7280';
const BG_COLOR = '#f9fafb';
const CARD_BG = '#ffffff';

function layout(content: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Ligue Connect</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: ${BG_COLOR}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${BG_COLOR};">
      <tr>
        <td align="center" style="padding: 40px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px; background-color: ${CARD_BG}; border-radius: 12px; border: 1px solid #e5e7eb; overflow: hidden;">
            <!-- Header -->
            <tr>
              <td style="padding: 32px 32px 0 32px;">
                <span style="font-size: 20px; font-weight: 700; color: ${TEXT_COLOR};">Ligue Connect</span>
              </td>
            </tr>
            <!-- Content -->
            <tr>
              <td style="padding: 24px 32px 32px 32px; color: ${TEXT_COLOR}; font-size: 15px; line-height: 1.6;">
                ${content}
              </td>
            </tr>
            <!-- Footer -->
            <tr>
              <td style="padding: 20px 32px; border-top: 1px solid #e5e7eb;">
                <p style="margin: 0; font-size: 12px; color: ${MUTED_COLOR}; line-height: 1.5;">
                  This email was sent by Ligue Connect. If you didn't expect this email, you can safely ignore it.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
}

function button(href: string, label: string): string {
  return `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin: 24px 0;">
  <tr>
    <td style="border-radius: 8px; background-color: ${BRAND_COLOR};">
      <a href="${href}" target="_blank" style="display: inline-block; padding: 12px 28px; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px;">
        ${label}
      </a>
    </td>
  </tr>
</table>`.trim();
}

// ─── Template Types ─────────────────────────────────────────────────────────

export type EmailContent = {
  subject: string;
  html: string;
};

// ─── Templates ──────────────────────────────────────────────────────────────

export function invitationTemplate(
  teamName: string,
  role: string,
  inviteUrl: string
): EmailContent {
  const content = `
    <p style="margin: 0 0 16px;">Hello,</p>
    <p style="margin: 0 0 16px;">
      You've been invited to join <strong>${teamName}</strong> as a
      <span style="display: inline-block; padding: 2px 8px; background-color: #fef3c7; color: #92400e; border-radius: 4px; font-size: 13px; font-weight: 600;">${role}</span>.
    </p>
    <p style="margin: 0 0 8px; color: ${MUTED_COLOR};">
      Click the button below to create your account and join the team:
    </p>
    ${button(inviteUrl, 'Accept Invitation')}
    <p style="margin: 0; font-size: 13px; color: ${MUTED_COLOR};">
      Or copy this link into your browser:<br/>
      <a href="${inviteUrl}" style="color: ${BRAND_COLOR}; word-break: break-all;">${inviteUrl}</a>
    </p>
  `;

  return {
    subject: `You've been invited to join ${teamName} on Ligue Connect`,
    html: layout(content),
  };
}

export function welcomeTemplate(
  userName: string,
  teamName: string,
  dashboardUrl: string
): EmailContent {
  const content = `
    <p style="margin: 0 0 16px;">Welcome, <strong>${userName}</strong>!</p>
    <p style="margin: 0 0 16px;">
      You've successfully joined <strong>${teamName}</strong> on Ligue Connect.
      Your account is ready to use.
    </p>
    ${button(dashboardUrl, 'Go to Dashboard')}
  `;

  return {
    subject: `Welcome to ${teamName} — Ligue Connect`,
    html: layout(content),
  };
}

export function testTemplate(): EmailContent {
  const content = `
    <p style="margin: 0 0 16px;">
      <span style="font-size: 24px;">🎉</span>
      <strong style="font-size: 18px;"> It works!</strong>
    </p>
    <p style="margin: 0 0 16px;">
      Your Resend email service is configured correctly for <strong>Ligue Connect</strong>.
    </p>
    <p style="margin: 0; font-size: 13px; color: ${MUTED_COLOR};">
      Sent at ${new Date().toISOString()}
    </p>
  `;

  return {
    subject: '✅ Ligue Connect — Email Service Test',
    html: layout(content),
  };
}

export function otpTemplate(code: string): EmailContent {
  const content = `
    <p style="margin: 0 0 16px;">Hello,</p>
    <p style="margin: 0 0 16px;">
      Use the following verification code to confirm your email address:
    </p>
    <div style="margin: 24px 0; text-align: center;">
      <span style="display: inline-block; padding: 16px 32px; background-color: #f3f4f6; border-radius: 8px; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: ${TEXT_COLOR}; font-family: 'Courier New', Courier, monospace;">${code}</span>
    </div>
    <p style="margin: 0 0 16px; color: ${MUTED_COLOR}; font-size: 13px;">
      This code expires in 15 minutes. If you didn't request this, you can safely ignore this email.
    </p>
  `;

  return {
    subject: 'Your Ligue Connect verification code',
    html: layout(content),
  };
}
