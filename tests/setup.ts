import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock `next/server` cookies and general request/response behavior.
vi.mock('next/server', async () => {
  const originalModule = await vi.importActual<typeof import('next/server')>('next/server');
  
  return {
    ...originalModule,
    cookies: vi.fn(() => ({
      get: vi.fn(),
      set: vi.fn(),
      delete: vi.fn(),
      has: vi.fn(),
    })),
  };
});
