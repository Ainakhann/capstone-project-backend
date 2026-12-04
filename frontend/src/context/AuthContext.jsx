import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [currentWorkspace, setCurrentWorkspace] = useState(() => {
    const savedWs = localStorage.getItem('currentWorkspace');
    return savedWs ? JSON.parse(savedWs) : null;
  });
  const [loading, setLoading] = useState(true);

  // Fetch fresh profile on mount if token exists
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (res.data.user.currentWorkspace) {
              setCurrentWorkspace(res.data.user.currentWorkspace);
              localStorage.setItem('currentWorkspace', JSON.stringify(res.data.user.currentWorkspace));
            }
          }
        } catch (err) {
          console.error('Failed to load user profile:', err);
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (res.data.user.currentWorkspace) {
        setCurrentWorkspace(res.data.user.currentWorkspace);
        localStorage.setItem('currentWorkspace', JSON.stringify(res.data.user.currentWorkspace));
      }
      return res.data;
    }
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      return res.data;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setCurrentWorkspace(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('currentWorkspace');
  };

  const updateUserProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const setActiveWorkspace = (ws) => {
    setCurrentWorkspace(ws);
    localStorage.setItem('currentWorkspace', JSON.stringify(ws));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        currentWorkspace,
        loading,
        login,
        register,
        logout,
        updateUserProfile,
        setActiveWorkspace,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
