import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    const token = localStorage.getItem('ft_token');
    if (!token) {
      setUser(null);
      setProfile(null);
      setUnreadNotifications(0);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      setUnreadNotifications(data.unreadNotifications || 0);
    } catch {
      localStorage.removeItem('ft_token');
      setUser(null);
      setProfile(null);
      setUnreadNotifications(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('ft_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    const me = await api.get('/auth/me');
    setUnreadNotifications(me.data.unreadNotifications || 0);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('ft_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    setUnreadNotifications(1);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('ft_token');
    setUser(null);
    setProfile(null);
    setUnreadNotifications(0);
  };

  const getHomePath = (targetUser = user) => {
    if (!targetUser) return '/';
    if (targetUser.role === 'job_seeker') return '/seeker/dashboard';
    if (targetUser.role === 'job_poster') return '/poster/dashboard';
    if (targetUser.role === 'admin') return '/admin';
    return '/';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        unreadNotifications,
        setUnreadNotifications,
        setProfile,
        setUser,
        loading,
        login,
        register,
        logout,
        refreshAuth,
        getHomePath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
