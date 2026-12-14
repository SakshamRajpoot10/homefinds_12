'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './api';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  twoFactorEnabled?: boolean;
  city?: string | null;
  pincode?: string | null;
  bio?: string | null;
  contact?: string | null;
  address?: string | null;
}

export function useSession() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['auth-session'],
    queryFn: () => apiFetch<{ user: SessionUser | null }>('/auth/session'),
    staleTime: 30_000,
    retry: false,
  });

  return {
    data: data?.user ? { user: data.user } : null,
    isPending: isLoading,
    refetch,
  };
}

export const signIn = {
  email: async (payload: { email: string; password: string }) => {
    try {
      const data = await apiFetch<{ user: SessionUser; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return { data, error: null };
    } catch (err) {
      return {
        data: null,
        error: { message: err instanceof Error ? err.message : 'Sign in failed' },
      };
    }
  },
};

export const signUp = {
  email: async (payload: { name: string; email: string; password: string }) => {
    try {
      const data = await apiFetch<{ user: SessionUser; token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return { data, error: null };
    } catch (err) {
      return {
        data: null,
        error: { message: err instanceof Error ? err.message : 'Sign up failed' },
      };
    }
  },
};

export async function signOut() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } finally {
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }
}

export function useInvalidateSession() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['auth-session'] });
}
