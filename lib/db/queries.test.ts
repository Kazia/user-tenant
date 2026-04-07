import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getUser, getActivityLogs, getValidOtp, getLatestOtpForEmail } from './queries';
import { db } from './drizzle';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth/session';

vi.mock('./drizzle', () => {
  const dbMock = {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    leftJoin: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
  };
  return { db: dbMock };
});

vi.mock('next/headers', () => {
  const cookieStore = {
    get: vi.fn(),
  };
  return { cookies: vi.fn(() => cookieStore) };
});

vi.mock('@/lib/auth/session', () => ({
  verifyToken: vi.fn(),
}));

describe('Database Queries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getUser', () => {
    it('returns null if no session cookie', async () => {
      const cookieMock = await cookies();
      (cookieMock.get as any).mockReturnValue(undefined);

      const user = await getUser();
      expect(user).toBeNull();
    });

    it('returns null if token is invalid', async () => {
      const cookieMock = await cookies();
      (cookieMock.get as any).mockReturnValue({ value: 'invalid-token' });
      vi.mocked(verifyToken).mockResolvedValue(null as any);

      const user = await getUser();
      expect(user).toBeNull();
    });

    it('queries and returns user correctly if session is valid', async () => {
      const cookieMock = await cookies();
      (cookieMock.get as any).mockReturnValue({ value: 'valid-token' });
      
      const futureDate = new Date(Date.now() + 100000).toISOString();
      vi.mocked(verifyToken).mockResolvedValue({ user: { id: 1 }, expires: futureDate } as any);

      const mockDbResponse = [{ id: 1, email: 'test@test.com' }];
      const dbSelectMock = db.select() as any;
      dbSelectMock.limit.mockResolvedValue(mockDbResponse);

      const user = await getUser();
      
      expect(db.select).toHaveBeenCalled();
      expect(dbSelectMock.from).toHaveBeenCalled();
      expect(dbSelectMock.where).toHaveBeenCalled();
      expect(dbSelectMock.limit).toHaveBeenCalledWith(1);
      expect(user).toEqual(mockDbResponse[0]);
    });
  });

  describe('OTP queries', () => {
    it('getValidOtp should correctly execute db chain', async () => {
      const dbSelectMock = db.select() as any;
      dbSelectMock.limit.mockResolvedValue([{ id: 1, code: '123456' }]);
      
      const otp = await getValidOtp('test@example.com', '123456', 'login');
      
      expect(db.select).toHaveBeenCalled();
      expect(dbSelectMock.where).toHaveBeenCalled();
      expect(dbSelectMock.orderBy).toHaveBeenCalled();
      expect(otp).toEqual({ id: 1, code: '123456' });
    });
  });
});
