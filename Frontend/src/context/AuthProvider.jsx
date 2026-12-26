import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/Client.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api('/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshUser(); }, [refreshUser]);

  async function register(details) {
    return api('/auth/register', { method: 'POST', body: details instanceof FormData ? details : JSON.stringify(details) });
  }

  async function login(credentials) {
    const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    setUser(data.user);
    return data;
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
    }
  }

  const value = useMemo(() => ({ user, setUser, loading, register, login, logout, refreshUser }), [user, loading, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

export default AuthProvider;

