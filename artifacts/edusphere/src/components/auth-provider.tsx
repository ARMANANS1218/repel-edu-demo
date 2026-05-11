import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "@workspace/api-client-react";
import { getToken, getStoredUser, setToken, setStoredUser } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(getStoredUser() as User | null);
  const [token, setTokenState] = useState<string | null>(getToken());

  const login = (newUser: User, newToken: string) => {
    setUser(newUser);
    setTokenState(newToken);
    setStoredUser(newUser);
    setToken(newToken);
  };

  const logout = () => {
    setUser(null);
    setTokenState(null);
    setStoredUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
