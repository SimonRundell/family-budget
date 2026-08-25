import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { listMembers } from '../api/members';
import { listCategories } from '../api/categories';
import { FamilyContext } from './familyContextObject';

/**
 * Loads and shares the signed-in family's members and categories, plus the
 * currently-selected member tab, across the whole app.
 * @param {{children: React.ReactNode}} props
 */
export function FamilyProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [members, setMembers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('all');
  const [loading, setLoading] = useState(true);

  const refreshMembers = useCallback(async () => {
    setMembers(await listMembers());
  }, []);

  const refreshCategories = useCallback(async () => {
    setCategories(await listCategories());
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setMembers([]);
      setCategories([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all([refreshMembers(), refreshCategories()]).finally(() => setLoading(false));
  }, [isAuthenticated, refreshMembers, refreshCategories]);

  const value = useMemo(
    () => ({
      members,
      categories,
      loading,
      selectedMemberId,
      setSelectedMemberId,
      refreshMembers,
      refreshCategories,
    }),
    [members, categories, loading, selectedMemberId, refreshMembers, refreshCategories]
  );

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}
