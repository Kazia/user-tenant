import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateOTP, verifyOTP } from './otp';
import { db } from '@/lib/db/drizzle';
import { getValidOtp, getLatestOtpForEmail } from '@/lib/db/queries';

vi.mock('@/lib/db/drizzle', () => {
  const dbMock = {
    update: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
    where: vi.fn().mockResolvedValue([]),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockResolvedValue([]),
  };
  return { db: dbMock };
});

vi.mock('@/lib/db/queries', () => ({
  getValidOtp: vi.fn(),
  getLatestOtpForEmail: vi.fn(),
}));

describe('OTP Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers(); // Mock timers just in case
  });

  describe('generateOTP', () => {
    it('should generate an OTP successfully', async () => {
      vi.mocked(getLatestOtpForEmail).mockResolvedValue(null);

      const result = await generateOTP('test@example.com', 'login');
      
      expect(getLatestOtpForEmail).toHaveBeenCalledWith('test@example.com', 'login');
      expect(result).toHaveProperty('code');
      expect((result as any).code).toMatch(/^\d{6}$/); // Should be a 6 digit string
      expect(db.insert).toHaveBeenCalled();
    });

    it('should reject OTP generation if cooldown is active', async () => {
      vi.mocked(getLatestOtpForEmail).mockResolvedValue({
        id: 1,
        code: '123456',
        email: 'test@example.com',
        type: 'login',
        createdAt: new Date(), // Created just now
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        usedAt: null,
      });

      const result = await generateOTP('test@example.com', 'login');
      
      expect(result).toHaveProperty('error');
      expect((result as any).error).toBe('Please wait before requesting a new code.');
      expect(db.insert).not.toHaveBeenCalled();
    });
  });

  describe('verifyOTP', () => {
    it('should verify OTP successfully', async () => {
      vi.mocked(getValidOtp).mockResolvedValue({
        id: 1,
        code: '123456',
        email: 'test@example.com',
        type: 'login',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        usedAt: null,
      });

      const result = await verifyOTP('test@example.com', '123456', 'login');
      
      expect(result).toEqual({ success: true });
      expect(getValidOtp).toHaveBeenCalledWith('test@example.com', '123456', 'login');
      expect(db.update).toHaveBeenCalled();
    });

    it('should fail with invalid code', async () => {
      vi.mocked(getValidOtp).mockResolvedValue(null);

      const result = await verifyOTP('test@example.com', '000000', 'login');
      
      expect(result).toEqual({ error: 'Invalid or expired verification code.' });
      expect(db.update).not.toHaveBeenCalled();
    });
  });
});
