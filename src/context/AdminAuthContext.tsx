import React, { createContext, useCallback, useContext, useState } from 'react';

interface AdminUser {
  username: string;
  role: 'admin';
}

interface AdminAuthContextValue {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  setSession: (token: string, admin: AdminUser) => void;
  clearSession: () => void;
  adminFetch: (input: string, init?: RequestInit) => Promise<Response>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  // Held strictly in React memory (never persisted in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  const setSession = useCallback((nextToken: string, nextAdmin: AdminUser) => {
    setToken(nextToken);
    setAdmin(nextAdmin);
  }, []);

  const clearSession = useCallback(() => {
    setToken(null);
    setAdmin(null);
  }, []);

  const adminFetch = useCallback(
    async (input: string, init: RequestInit = {}): Promise<Response> => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (typeof init.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const response = await fetch(input, { ...init, headers });
      if (response.status === 401) {
        clearSession();
      }
      return response;
    },
    [token, clearSession]
  );

  const logout = useCallback(async () => {
    if (token) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Always clear client session state
      }
    }
    clearSession();
  }, [token, clearSession]);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(token && admin),
        setSession,
        clearSession,
        adminFetch,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
