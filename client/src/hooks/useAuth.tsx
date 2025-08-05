import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";

interface User {
  id: string;
  nombre: string;
  email: string;
  rol: "cliente" | "barbero" | "duenno";
  phone?: string;
  profileImageUrl?: string;
  followersCount: number;
  followingCount: number;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (userData: Partial<User>) => void;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Auto-login for testing

  // Check authentication status from localStorage first
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setIsAuthenticated(true);
    } else {
      // Auto-login with mock user for testing
      localStorage.setItem("user", JSON.stringify({ 
        id: "3b47c9b5-8f2a-4d3c-b1a7-9e6f8d5c2a1b",
        nombre: "Usuario Demo",
        email: "demo@example.com",
        rol: "cliente"
      }));
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch user data from API when authenticated
  const { data: userData, isLoading, refetch } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: isAuthenticated,
    retry: false,
    staleTime: 30000, // Consider data fresh for 30 seconds
  });

  const user = userData as User | undefined;

  const login = (userData: Partial<User>) => {
    setIsAuthenticated(true);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("user");
  };

  const refreshUser = () => {
    refetch();
  };

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        isLoading: isLoading || !isAuthenticated,
        isAuthenticated: isAuthenticated && !!user,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}