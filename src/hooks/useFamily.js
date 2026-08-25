import { useContext } from 'react';
import { FamilyContext } from '../context/familyContextObject';

/**
 * Hook for consuming shared family data (members, categories, selected tab).
 * @returns {object}
 */
export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) {
    throw new Error('useFamily must be used within a FamilyProvider.');
  }
  return ctx;
}
