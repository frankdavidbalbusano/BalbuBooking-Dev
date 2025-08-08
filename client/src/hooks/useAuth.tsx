
import React, { createContext, useContext, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "./use-toast";

interface User {
  id: string;
  nombre: string;
  email: string;
  telefono?: string;
  rol: string;
  profileImageUrl?: string;
  followersCount?: number;
  followingCount?: number;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API functions
const authApi = {
  getCurrentUser: async (): Promise<User | null> => {
    const sessionId = localStorage.getItem('sessionId');
    if (!sessionId) return null;
    
    const response = await fetch('/api/auth/user', {
      headers: {
        'x-session-id': sessionId,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('sessionId');
        localStorage.removeItem('user');
        return null;
      }
      throw new Error('Failed to fetch user');
    }
    
    return response.json();
  },

  login: async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }
    
    return response.json();
  },

  register: async (userData: any) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }
    
    return response.json();
  },

  logout: async () => {
    const sessionId = localStorage.getItem('sessionId');
    if (sessionId) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'x-session-id': sessionId,
          'Content-Type': 'application/json',
        },
      });
    }
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Check for existing session on mount
  useEffect(() => {
    const sessionId = localStorage.getItem('sessionId');
    const savedUser = localStorage.getItem('user');
    
    if (sessionId && savedUser) {
      try {
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('sessionId');
        localStorage.removeItem('user');
      }
    }
  }, []);

  // Get current user query
  const { 
    data: user, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ['/api/auth/user'],
    enabled: isAuthenticated,
    retry: false,
  });

  // Handle auth errors
  useEffect(() => {
    if (error) {
      console.error('Auth error:', error);
      setIsAuthenticated(false);
      localStorage.removeItem('sessionId');
      localStorage.removeItem('user');
    }
  }, [error]);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authApi.login(email, password),
    onSuccess: (data) => {
      localStorage.setItem('sessionId', data.sessionId);
      localStorage.setItem('user', JSON.stringify(data.user));
      setIsAuthenticated(true);
      queryClient.invalidateQueries();
      toast({
        title: "¡Bienvenido!",
        description: "Has iniciado sesión correctamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error al iniciar sesión",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      localStorage.setItem('sessionId', data.sessionId);
      localStorage.setItem('user', JSON.stringify(data.user));
      setIsAuthenticated(true);
      queryClient.invalidateQueries();
      toast({
        title: "¡Cuenta creada!",
        description: "Te has registrado exitosamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error al registrarse",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password });
  };

  const register = async (userData: any) => {
    await registerMutation.mutateAsync(userData);
  };

  const logout = () => {
    authApi.logout().catch(console.error);
    localStorage.removeItem('sessionId');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    queryClient.clear();
    toast({
      title: "Sesión cerrada",
      description: "Has cerrado sesión correctamente",
    });
  };

  const contextValue: AuthContextType = {
    user: user || null,
    login,
    register,
    logout,
    isAuthenticated,
    isLoading: isLoading || loginMutation.isPending || registerMutation.isPending,
  };

  return (
    <AuthContext.Provider value={contextValue}>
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
