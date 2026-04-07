import { describe, it, expect, vi, beforeEach } from 'vitest';
import { hashPassword, comparePasswords, signToken, verifyToken, getSession, setSession } from './session';
import { cookies } from 'next/headers';

vi.mock('next/headers', () => {
  const cookieStore = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
    has: vi.fn(),
  };
  return {
    cookies: vi.fn(() => cookieStore),
  };
});

describe('Session and Auth Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.AUTH_SECRET = 'test-secret';
  });

  describe('Password Hashing', () => {
    it('should hash and compare passwords', async () => {
      const password = 'my-secret-password';
      const hashed = await hashPassword(password);
      
      expect(hashed).not.toBe(password);
      
      const isMatch = await comparePasswords(password, hashed);
      expect(isMatch).toBe(true);
      
      const isWrongMatch = await comparePasswords('wrong-password', hashed);
      expect(isWrongMatch).toBe(false);
    });
  });

  describe('JWT Session Tokens', () => {
    it('should sign and verify valid token', async () => {
      const payload = {
        user: { id: 1 },
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      };
      
      const token = await signToken(payload);
      expect(typeof token).toBe('string');
      
      const verified = await verifyToken(token);
      expect(verified.user.id).toBe(1);
      expect(verified.expires).toBe(payload.expires);
    });
  });

  describe('Cookie Session Management', () => {
    it('getSession should return null if no cookie exists', async () => {
      const cookieMock = await cookies();
      (cookieMock.get as any).mockReturnValue(undefined);
      
      const session = await getSession();
      expect(session).toBeNull();
    });

    it('setSession should correctly sign token and call cookie set', async () => {
      const dbUser = { id: 123, email: 'test@example.com', name: 'Test', passwordHash: 'hashed' };
      await setSession(dbUser);
      
      const cookieMock = await cookies();
      expect(cookieMock.set).toHaveBeenCalledTimes(1);
      expect(cookieMock.set).toHaveBeenCalledWith(
        'session',
        expect.any(String), // Signed JWT
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
        })
      );
    });
  });
});
