import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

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
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  // Check authentication status from localStorage first
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const sessionId = localStorage.getItem("sessionId");
    
    if (savedUser && sessionId) {
      setIsAuthenticated(true);
    } else {
      // Only auto-login if user hasn't explicitly logged out
      const hasLoggedOut = localStorage.getItem("hasLoggedOut");
      if (!hasLoggedOut) {
        // Auto-login with demo user for first time
        const demoSessionId = 'default-session';
        localStorage.setItem('sessionId', demoSessionId);
        localStorage.setItem("user", JSON.stringify({ 
          id: "3b47c9b5-8f2a-4d3c-b1a7-9e6f8d5c2a1b",
          nombre: "Usuario Demo",
          email: "demo@example.com",
          rol: "cliente"
        }));
        setIsAuthenticated(true);
      }
    }
    setHasCheckedAuth(true);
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
    localStorage.removeItem("hasLoggedOut"); // Clear logout flag
    // SessionId should already be set by the login mutation
  };

  const logout = async () => {
    try {
      // Call logout endpoint
      await apiRequest("POST", "/api/auth/logout");
      
      // Clear local state
      setIsAuthenticated(false);
      localStorage.removeItem("user");
      localStorage.removeItem("sessionId");
      localStorage.setItem("hasLoggedOut", "true"); // Mark that user has logged out
      
      // Clear React Query cache
      queryClient.clear();
    } catch (error) {
      console.error("Error during logout:", error);
      
      // Even if the request fails, clear local state
      setIsAuthenticated(false);
      localStorage.removeItem("user");
      localStorage.removeItem("sessionId");
      localStorage.setItem("hasLoggedOut", "true");
      queryClient.clear();
    }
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