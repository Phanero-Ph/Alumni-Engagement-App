import React, { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUserFromStorage } from '@/lib/storage';
import { authAPI } from '@/lib/api';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize user state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = getCurrentUserFromStorage();
        const token = localStorage.getItem('auth_token');
        
        if (storedUser && token) {
          // Verify token is still valid by calling the API
          try {
            const currentUser = await authAPI.getCurrentUser();
            setUser(currentUser);
          } catch (error) {
            // Token is invalid, clear storage
            localStorage.removeItem('auth_token');
            localStorage.removeItem('current_user');
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Listen for user updates (login/logout)
  useEffect(() => {
    const handleUserUpdate = () => {
      const storedUser = getCurrentUserFromStorage();
      setUser(storedUser);
    };

    window.addEventListener('userUpdate', handleUserUpdate);
    return () => window.removeEventListener('userUpdate', handleUserUpdate);
  }, []);

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      setUser(response.user);
      window.dispatchEvent(new CustomEvent('userUpdate'));
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    window.dispatchEvent(new CustomEvent('userUpdate'));
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      setUser(response.user);
      window.dispatchEvent(new CustomEvent('userUpdate'));
      return response;
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
