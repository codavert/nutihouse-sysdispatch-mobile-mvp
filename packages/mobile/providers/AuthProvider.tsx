import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as api from "@/lib/api";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  locale: string;
}

interface Apartment {
  id: string;
  unitNumber: string;
  floor: number;
  type: string;
  area: number | null;
  section: string | null;
}

interface AuthState {
  user: User | null;
  profile: Profile | null;
  apartment: Apartment | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    apartment: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const loadProfile = useCallback(async () => {
    try {
      const data = await api.getMe();
      setState({
        user: data.user,
        profile: data.profile,
        apartment: data.apartment,
        isLoading: false,
        isAuthenticated: true,
      });
    } catch {
      setState({
        user: null,
        profile: null,
        apartment: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  useEffect(() => {
    // Check for existing session on mount by calling /me directly
    // (api.ts reads the token from SecureStore internally)
    loadProfile();
  }, [loadProfile]);

  const signIn = async (email: string, password: string) => {
    await api.signIn(email, password);
    await loadProfile();
  };

  const signOut = async () => {
    await api.signOut();
    setState({
      user: null,
      profile: null,
      apartment: null,
      isLoading: false,
      isAuthenticated: false,
    });
  };

  const refreshProfile = loadProfile;

  return (
    <AuthContext.Provider
      value={{ ...state, signIn, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
