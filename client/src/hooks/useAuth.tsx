
import React, { createContext, useContext, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../lib/queryClient";

interface User {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  profileImageUrl?: string;
  telefono?: string;
  followersCount?: number;
  followingCount?: number;
}

interface AuthContextType {
  user: User | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  register: (userData: any) => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const queryClient = useQueryClient();

  // Check if we have a session ID
  const hasSession = () => {
    return !!localStorage.getItem('sessionId');
  };

  // Query for current user - only if we have a session
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: () => apiRequest("/api/auth/user"),
    enabled: hasSession(),
    retry: (failureCount, error: any) => {
      // Don't retry on auth errors
      if (error?.message?.includes('401') || 
          error?.message?.includes('Session expired')) {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (data) => {
      console.log("Login successful:", data);
      if (data.sessionId) {
        localStorage.setItem('sessionId', data.sessionId);
      }
      setIsAuthenticated(true);
      queryClient.setQueryData(["/api/auth/user"], data.user);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error) => {
      setIsAuthenticated(false);
      console.error("Login error:", error);
      localStorage.removeItem('sessionId');
      // Show user-friendly error
      throw new Error(error instanceof Error ? error.message : 'Error de login. Verifica tus credenciales.');
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: (userData: any) =>
      apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(userData),
      }),
    onSuccess: (data) => {
      console.log("Registration successful:", data);
      setIsAuthenticated(true);
      queryClient.setQueryData(["/api/auth/user"], data.user);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error) => {
      setIsAuthenticated(false);
      console.error("Registration error:", error);
      localStorage.removeItem('sessionId');
    },
  });

  // Logout function
  const logout = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsAuthenticated(false);
      localStorage.removeItem('sessionId');
      queryClient.clear();
      queryClient.removeQueries();
    }
  };

  // Update authentication state when user data changes
  useEffect(() => {
    if (user && user.id) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, [user]);

  const value: AuthContextType = {
    user: user || null,
    login: loginMutation.mutateAsync,
    logout,
    register: registerMutation.mutateAsync,
    isLoading: isLoading || loginMutation.isPending || registerMutation.isPending,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
