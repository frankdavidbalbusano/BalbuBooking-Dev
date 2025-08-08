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

  // Check authentication status from localStorage only
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const sessionId = localStorage.getItem("sessionId");
    
    if (savedUser && sessionId) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
    setHasCheckedAuth(true);
  }, []);

  // Fetch user data from API when authenticated
  const { data: userData, isLoading, refetch, error } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: isAuthenticated,
    retry: false,
    staleTime: 30000, // Consider data fresh for 30 seconds
  });

  // Handle 401 errors by clearing authentication state
  useEffect(() => {
    if (error && error.message.includes('401')) {
      setIsAuthenticated(false);
      localStorage.removeItem("user");
      localStorage.removeItem("sessionId");
    }
  }, [error]);

  const user = userData as User | undefined;

  const login = (userData: Partial<User>) => {
    console.log("🔐 useAuth.login called with:", userData);
    setIsAuthenticated(true);
    localStorage.setItem("user", JSON.stringify(userData));
    // Force immediate refetch of user data
    if (refetch) {
      refetch();
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint
      await apiRequest("POST", "/api/auth/logout");
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      // Always clear local state
      setIsAuthenticated(false);
      localStorage.removeItem("user");
      localStorage.removeItem("sessionId");
      
      // Clear React Query cache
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
        isLoading: !hasCheckedAuth,
        isAuthenticated,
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