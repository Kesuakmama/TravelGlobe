import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  signup: (data: { name: string; email: string; password: string; travelStyle?: string }) => Promise<void>;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
  demoLogin: (role: 'alex' | 'sarah' | 'admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('globetrotter_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getMe();
        setUser(res.user);
      } catch (err) {
        console.error('Session restore failed:', err);
        localStorage.removeItem('globetrotter_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [token]);

  const login = async (credentials: { email: string; password: string }) => {
    const res = await api.login(credentials);
    localStorage.setItem('globetrotter_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const signup = async (data: { name: string; email: string; password: string; travelStyle?: string }) => {
    const res = await api.signup(data);
    localStorage.setItem('globetrotter_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('globetrotter_token');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updatedUser });
    }
  };

  const demoLogin = async (role: 'alex' | 'sarah' | 'admin') => {
    const map = {
      alex: { email: 'alex@globetrotter.com', password: 'password123' },
      sarah: { email: 'sarah@globetrotter.com', password: 'password123' },
      admin: { email: 'admin@globetrotter.com', password: 'admin123' },
    };
    await login(map[role]);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateUser, demoLogin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
