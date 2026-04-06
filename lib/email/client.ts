import { Resend } from 'resend';

if (!process.env.RESEND_API_KEY) {
  throw new Error('RESEND_API_KEY environment variable is not set');
}

export const resend = new Resend(process.env.RESEND_API_KEY);

export const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@contact.kazdocs.com';
export const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
