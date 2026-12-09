// "Login" dummy: pilih user dari GET /portal/users. Pilihan disimpan di localStorage.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setApiUser } from './api.js';

const SessionContext = createContext(null);
const STORAGE_KEY = 'ml.userId';

export function SessionProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState(() => Number(localStorage.getItem(STORAGE_KEY)) || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setUsers(await api.users());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const user = users.find((u) => u.id === userId) ?? null;
  setApiUser(user?.id ?? null);

  const login = useCallback((id) => {
    localStorage.setItem(STORAGE_KEY, String(id));
    setApiUser(id);
    setUserId(id);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setApiUser(null);
    setUserId(null);
  }, []);

  const value = useMemo(
    () => ({ users, user, loading, error, login, logout, reload: loadUsers }),
    [users, user, loading, error, login, logout, loadUsers],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);

export const homePathFor = (user) => (user?.role === 'SUPER_ADMIN' ? '/admin' : '/merchant');
