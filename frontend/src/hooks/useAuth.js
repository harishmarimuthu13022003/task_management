'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import authService from '../services/auth.service';

const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => {},
  signup: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (storedToken && storedUser) {
          setUser(JSON.parse(storedUser));
          
          // Verify token against backend in background
          try {
            const data = await authService.getProfile();
            if (data.success) {
              setUser(data.data.user);
              localStorage.setItem('user', JSON.stringify(data.data.user));
            }
          } catch (err) {
            console.error('Session validation failed, logging out:', err);
            handleLogout();
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const handleLogin = async (email, password) => {
    try {
      const data = await authService.login(email, password);
      if (data.success && data.data) {
        const { user: loggedUser, token } = data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(loggedUser));
        setUser(loggedUser);
        if (loggedUser.role === 'Admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
        return { success: true };
      }
      return { success: false, error: 'Login failed' };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, error: msg };
    }
  };

  const handleSignup = async (name, email, password, role) => {
    try {
      const data = await authService.signup(name, email, password, role);
      if (data.success && data.data) {
        const { user: registeredUser, token } = data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(registeredUser));
        setUser(registeredUser);
        router.push('/dashboard');
        return { success: true };
      }
      return { success: false, error: 'Registration failed' };
    } catch (error) {
      const msg = error.response?.data?.message || 'Signup failed. Please try again.';
      return { success: false, error: msg };
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };

  const value = {
    user,
    loading,
    login: handleLogin,
    signup: handleSignup,
    logout: handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
