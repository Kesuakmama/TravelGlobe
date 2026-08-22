import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { getCurrentUserId, getUserById, setCurrentUserId, getUsers, updateUserProfile } from '../services/db';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string) => Promise<boolean>;
  signup: (name: string, email: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  switchUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentId = getCurrentUserId();
    const fetched = getUserById(currentId) || getUsers()[0];
    if (fetched) {
      setUser(fetched);
    }
  }, []);

  const login = async (email: string): Promise<boolean> => {
    const allUsers = getUsers();
    const found = allUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setCurrentUserId(found.id);
      setUser(found);
      return true;
    }
    // Auto-create user for frictionless login if not exists
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0].replace('.', ' '),
      email,
      role: 'user',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      language: 'English (US)',
      currency: 'USD ($)',
      savedCityIds: [],
      createdAt: new Date().toISOString(),
    };
    const updated = [...allUsers, newUser];
    localStorage.setItem('gt_users', JSON.stringify(updated));
    setCurrentUserId(newUser.id);
    setUser(newUser);
    return true;
  };

  const signup = async (name: string, email: string): Promise<boolean> => {
    const allUsers = getUsers();
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: 'user',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      language: 'English (US)',
      currency: 'USD ($)',
      savedCityIds: [],
      createdAt: new Date().toISOString(),
    };
    setStorage('gt_users', [...allUsers, newUser]);
    setCurrentUserId(newUser.id);
    setUser(newUser);
    return true;
  };

  const setStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const logout = () => {
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updated = updateUserProfile(user.id, updates);
    setUser(updated);
  };

  const switchUser = (userId: string) => {
    const target = getUserById(userId);
    if (target) {
      setCurrentUserId(target.id);
      setUser(target);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        signup,
        logout,
        updateUser,
        switchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
