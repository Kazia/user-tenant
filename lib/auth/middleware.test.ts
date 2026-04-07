import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validatedAction, validatedActionWithUser } from './middleware';
import { getUser } from '@/lib/db/queries';
import { z } from 'zod';

vi.mock('@/lib/db/queries', () => ({
  getUser: vi.fn(),
}));

describe('Auth Middleware Helpers', () => {
  const TestSchema = z.object({
    name: z.string().min(3),
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('validatedAction', () => {
    it('returns error if schema parsing fails', async () => {
      const mockAction = vi.fn();
      const fn = validatedAction(TestSchema, mockAction);
      
      const formData = new FormData();
      formData.append('name', 'a');

      const result = await fn({}, formData);
      expect(result).toHaveProperty('error');
      expect(mockAction).not.toHaveBeenCalled();
    });

    it('executes action if validation passes', async () => {
      const mockAction = vi.fn().mockResolvedValue({ success: 'yes' });
      const fn = validatedAction(TestSchema, mockAction);
      
      const formData = new FormData();
      formData.append('name', 'Alice');

      const result = await fn({}, formData);
      expect(result).toEqual({ success: 'yes' });
      expect(mockAction).toHaveBeenCalledWith({ name: 'Alice' }, formData);
    });
  });

  describe('validatedActionWithUser', () => {
    it('throws error if user is not authenticated', async () => {
      vi.mocked(getUser).mockResolvedValue(null);
      
      const mockAction = vi.fn();
      const fn = validatedActionWithUser(TestSchema, mockAction);
      
      const formData = new FormData();
      formData.append('name', 'Alice');

      await expect(fn({}, formData)).rejects.toThrow('User is not authenticated');
    });

    it('returns error if schema parsing fails', async () => {
      vi.mocked(getUser).mockResolvedValue({ id: 1, name: 'Alice' } as any);

      const mockAction = vi.fn();
      const fn = validatedActionWithUser(TestSchema, mockAction);
      
      const formData = new FormData();
      formData.append('name', 'a');

      const result = await fn({}, formData) as any;
      expect(result).toHaveProperty('error');
    });

    it('executes action and passes user if valid', async () => {
      const mockUser = { id: 1, name: 'Alice' };
      vi.mocked(getUser).mockResolvedValue(mockUser as any);

      const mockAction = vi.fn().mockResolvedValue({ success: 'yes' });
      const fn = validatedActionWithUser(TestSchema, mockAction);
      
      const formData = new FormData();
      formData.append('name', 'Bob');

      const result = await fn({}, formData);
      
      expect(result).toEqual({ success: 'yes' });
      expect(mockAction).toHaveBeenCalledWith({ name: 'Bob' }, formData, mockUser);
    });
  });
});
