import { useMemo, useState } from 'react';
import * as authApi from '../api/auth';
import { AuthContext } from './authContextObject';

/**
 * Provides the signed-in family's session (JWT + profile) and auth actions.
 * @param {{children: React.ReactNode}} props
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('fb_token_v1'));
  const [family, setFamily] = useState(() => {
    const raw = localStorage.getItem('fb_family_v1');
    return raw ? JSON.parse(raw) : null;
  });

  const persistSession = (session) => {
    localStorage.setItem('fb_token_v1', session.token);
    localStorage.setItem('fb_family_v1', JSON.stringify(session.family));
    setToken(session.token);
    setFamily(session.family);
  };

  const register = async (payload) => {
    const session = await authApi.register(payload);
    persistSession(session);
    return session;
  };

  const login = async (payload) => {
    const session = await authApi.login(payload);
    persistSession(session);
    return session;
  };

  const logout = () => {
    localStorage.removeItem('fb_token_v1');
    localStorage.removeItem('fb_family_v1');
    setToken(null);
    setFamily(null);
  };

  const value = useMemo(
    () => ({ token, family, isAuthenticated: !!token, register, login, logout }),
    [token, family]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
