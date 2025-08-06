import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: ("cliente" | "barbero" | "duenno")[];
}

export default function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Inicia sesión",
        description: "Necesitas iniciar sesión para acceder a esta página",
        variant: "default",
      });
      setLocation("/login");
      return;
    }

    if (!isLoading && isAuthenticated && requiredRoles && user) {
      if (!requiredRoles.includes(user.rol)) {
        toast({
          title: "Acceso denegado",
          description: "No tienes permisos para acceder a esta página",
          variant: "destructive",
        });
        setLocation("/");
        return;
      }
    }
  }, [isAuthenticated, isLoading, user, requiredRoles, setLocation, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (requiredRoles && user && !requiredRoles.includes(user.rol)) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}