import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await api.get('/auth/me');
          if (response.data.success && response.data.user) {
            setUser(response.data.user);
          }
        }
      } catch (error) {
        console.error('Auth check failed (keeping token):', error?.response?.data || error.message);
        // Do not remove token on transient errors; allow retry later
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const refreshUser = async () => {
    const res = await api.get('/auth/me');
    if (res.data?.success && res.data?.user) {
      setUser(res.data.user);
      return res.data.user;
    }
    return null;
  };

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    const { token } = response.data;
    localStorage.setItem('token', token);
    // Fetch full, fresh user payload
    await refreshUser();
    return response.data;
  };

  const signup = async (userData) => {
    // Check if userData is FormData or regular object
    const config = userData instanceof FormData ? {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    } : {};
    
    const response = await api.post('/auth/signup', userData, config);
    const { token } = response.data;
    localStorage.setItem('token', token);
    await refreshUser();
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
  };

  const value = {
    user,
    login,
    signup,
    logout,
    refreshUser,
    updateUser,
    loading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
