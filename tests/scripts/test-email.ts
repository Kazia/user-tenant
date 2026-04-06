/**
 * Quick email test script.
 * Usage: npx tsx tests/scripts/test-email.ts <recipient-email>
 *
 * Sends a test email via Resend to verify the service is configured correctly.
 * Reads RESEND_API_KEY, RESEND_FROM_EMAIL, and BASE_URL from .env.
 */

import 'dotenv/config';
import { sendTestEmail } from '../../lib/email';

const to = process.argv[2];

if (!to) {
  console.error('❌ Usage: npx tsx scripts/test-email.ts <recipient-email>');
  process.exit(1);
}

console.log(`📧 Sending test email to ${to}...`);

async function main() {
  try {
    await sendTestEmail(to);
    console.log('✅ Email sent successfully!');
  } catch (err) {
    console.error('❌ Failed to send email:', err);
    process.exit(1);
  }
}

main();
