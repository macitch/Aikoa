'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { UserModel } from '@/models/UserModel';

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  userData: UserModel | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [userData, setUserData] = useState<UserModel | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('access_token');
    setToken(storedToken);

    if (storedToken) {
      try {
        const payloadBase64 = storedToken.split('.')[1];
        const payloadJson = atob(payloadBase64);
        const payload = JSON.parse(payloadJson);

        setUserData({
          uid: payload.uid,
          firstName: payload.firstName,
          lastName: payload.lastName,
          email: payload.email,
          photoURL: payload.photoURL,
          emailVerified: payload.emailVerified,
          phoneNumber: payload.phoneNumber,
          createdAt: payload.createdAt,
          lastLogin: payload.lastLogin,
        });
      } catch (error) {
        console.error('Failed to decode JWT:', error);
        setUserData(null);
      }
    } else {
      setUserData(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!token, token, userData }}>
      {children}
    </AuthContext.Provider>
  );
};