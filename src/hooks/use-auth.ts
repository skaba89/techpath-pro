'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  avatar?: string | null;
  lastActiveAt?: string;
  createdAt?: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
}

/**
 * Centralized auth hook using httpOnly JWT cookies.
 * The JWT is stored in an httpOnly cookie set by the server — no localStorage needed.
 * This hook calls /api/auth/me to verify the session.
 */
export function useAuth(requireAuth = true) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setState({ user: data.user, loading: false });
          return data.user;
        }
      }
      // Not authenticated
      setState({ user: null, loading: false });
      if (requireAuth) {
        router.push('/login');
      }
      return null;
    } catch {
      setState({ user: null, loading: false });
      if (requireAuth) {
        router.push('/login');
      }
      return null;
    }
  }, [router, requireAuth]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore errors
    }
    setState({ user: null, loading: false });
    router.push('/');
  }, [router]);

  const refreshUser = useCallback(async () => {
    await fetchUser();
  }, [fetchUser]);

  return {
    user: state.user,
    loading: state.loading,
    logout,
    refreshUser,
  };
}
