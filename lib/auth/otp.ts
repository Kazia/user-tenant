import { randomInt } from 'crypto';
import { eq, and, isNull, sql } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { otps, type NewOTP } from '@/lib/db/schema';
import { getValidOtp, getLatestOtpForEmail } from '@/lib/db/queries';

const OTP_EXPIRY_MINUTES = 15;
const OTP_COOLDOWN_MINUTES = 3;
const MAX_VERIFY_ATTEMPTS = 5;

// In-memory attempt tracker (resets on server restart — acceptable for short-lived OTPs)
const attemptTracker = new Map<string, { count: number; firstAttempt: number }>();

function getAttemptKey(email: string, type: string): string {
  return `${email}:${type}`;
}

function checkAndRecordAttempt(
  email: string,
  type: string
): { blocked: true; error: string } | { blocked: false } {
  const key = getAttemptKey(email, type);
  const now = Date.now();
  const windowMs = OTP_EXPIRY_MINUTES * 60 * 1000;
  const record = attemptTracker.get(key);

  if (record) {
    // Reset if window has expired
    if (now - record.firstAttempt > windowMs) {
      attemptTracker.delete(key);
    } else if (record.count >= MAX_VERIFY_ATTEMPTS) {
      return {
        blocked: true,
        error: 'Too many failed attempts. Please request a new code.',
      };
    }
  }

  // Record this attempt
  const current = attemptTracker.get(key);
  if (current) {
    current.count += 1;
  } else {
    attemptTracker.set(key, { count: 1, firstAttempt: now });
  }

  return { blocked: false };
}

function clearAttempts(email: string, type: string): void {
  attemptTracker.delete(getAttemptKey(email, type));
}

/**
 * Generate a 6-digit OTP for the given email and type.
 * Invalidates any previous active OTPs for the same email/type.
 */
export async function generateOTP(
  email: string,
  type: string
): Promise<{ code: string } | { error: string }> {
  // Check cooldown — reject if last OTP was sent less than 3 minutes ago
  const latestOtp = await getLatestOtpForEmail(email, type);
  if (latestOtp) {
    const cooldownEnd = new Date(
      latestOtp.createdAt.getTime() + OTP_COOLDOWN_MINUTES * 60 * 1000
    );
    if (cooldownEnd > new Date()) {
      return { error: 'Please wait before requesting a new code.' };
    }
  }

  // Generate a random 6-digit code
  const code = String(randomInt(100000, 999999));

  // Invalidate previous active OTPs for this email/type
  await db
    .update(otps)
    .set({ usedAt: sql`CURRENT_TIMESTAMP` })
    .where(
      and(
        eq(otps.email, email),
        eq(otps.type, type),
        isNull(otps.usedAt)
      )
    );

  // Insert the new OTP
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  const newOtp: NewOTP = {
    email,
    code,
    type,
    expiresAt,
  };

  await db.insert(otps).values(newOtp);

  // Reset attempt counter on new OTP generation
  clearAttempts(email, type);

  return { code };
}

/**
 * Verify an OTP code for the given email and type.
 * Marks the OTP as used on success.
 * Locks out after 5 failed attempts within the OTP's lifetime.
 */
export async function verifyOTP(
  email: string,
  code: string,
  type: string
): Promise<{ success: true } | { error: string }> {
  // Check brute-force lockout
  const attemptCheck = checkAndRecordAttempt(email, type);
  if (attemptCheck.blocked) {
    return { error: attemptCheck.error };
  }

  const otp = await getValidOtp(email, code, type);

  if (!otp) {
    return { error: 'Invalid or expired verification code.' };
  }

  // Mark as used
  await db
    .update(otps)
    .set({ usedAt: sql`CURRENT_TIMESTAMP` })
    .where(eq(otps.id, otp.id));

  // Clear attempts on success
  clearAttempts(email, type);

  return { success: true };
}
