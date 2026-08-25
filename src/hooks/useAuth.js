import { useContext } from 'react';
import { AuthContext } from '../context/authContextObject';

/**
 * Hook for consuming the auth session and actions.
 * @returns {{token:string|null,family:object|null,isAuthenticated:boolean,register:Function,login:Function,logout:Function}}
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
