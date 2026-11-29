import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vetshop_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('vetshop_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('vetshop_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('vetshop_token');
        localStorage.removeItem('vetshop_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function saveSession(token, userData) {
    localStorage.setItem('vetshop_token', token);
    localStorage.setItem('vetshop_user', JSON.stringify(userData));
    setUser(userData);
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local state even if token already expired
    } finally {
      localStorage.removeItem('vetshop_token');
      localStorage.removeItem('vetshop_user');
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
