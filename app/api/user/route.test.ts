import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './route';
import { getUser } from '@/lib/db/queries';

vi.mock('@/lib/db/queries', () => ({
  getUser: vi.fn(),
}));

describe('User API GET Route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return user data if authenticated', async () => {
    const mockUser = { id: 1, name: 'Alice', email: 'alice@example.com' };
    vi.mocked(getUser).mockResolvedValue(mockUser as any);

    const res = await GET();

    expect(getUser).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json).toEqual(mockUser);
  });

  it('should return null if user is unauthenticated', async () => {
    vi.mocked(getUser).mockResolvedValue(null);

    const res = await GET();

    expect(getUser).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json).toBeNull();
  });
});
