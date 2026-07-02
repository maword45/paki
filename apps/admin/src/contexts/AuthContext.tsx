'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '@paki/shared-types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for saved session
    const savedUser = localStorage.getItem('paki_operator_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('paki_operator_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    // Simulate API call for local testing/demo
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (password.length >= 6) {
      const mockUser: User = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email,
        phone: '+255712345678',
        firstName: 'Juma',
        lastName: 'Mwinyi',
        role: email.includes('admin') ? UserRole.SUPER_ADMIN : UserRole.OPERATOR,
        tenantId: '987f6543-e21b-32d1-b654-426614174111',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setUser(mockUser);
      localStorage.setItem('paki_operator_user', JSON.stringify(mockUser));
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('paki_operator_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
