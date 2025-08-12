import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: ("cliente" | "barbero" | "duenno")[];
  allowBusinessSetup?: boolean; // Allow access to business setup page
}

export default function ProtectedRoute({ children, requiredRoles, allowBusinessSetup = false }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if barber/owner has business setup - only fetch for barber/duenno roles
  const { data: userBusiness, isLoading: businessLoading } = useQuery({
    queryKey: ["/api/user/business"],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno"),
    retry: false,
    staleTime: 0 // Always refetch to ensure fresh business data
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Log In Required",
        description: "You need to log in to access this page",
        variant: "default",
      });
      setLocation("/login");
      return;
    }

    if (!isLoading && isAuthenticated && requiredRoles && user) {
      if (!requiredRoles.includes(user.rol as "cliente" | "barbero" | "duenno")) {
        toast({
          title: "Access Denied",
          description: "You don't have permissions to access this page",
          variant: "destructive",
        });
        setLocation("/");
        return;
      }
    }

    // CRITICAL: Force barbers and owners to complete business setup
    if (!isLoading && !businessLoading && isAuthenticated && user && 
        (user.rol === "barbero" || user.rol === "duenno") && 
        !allowBusinessSetup) {
      
      // If no business found, redirect to business setup
      if (!userBusiness) {
        toast({
          title: "Business Setup Required",
          description: "You must complete your business information to continue",
          variant: "default",
        });
        setLocation("/business-setup");
        return;
      }
      
      // Check if business has essential information
      if (!userBusiness.nombre || !userBusiness.direccion) {
        toast({
          title: "Complete Business Setup",
          description: "Please complete your business information",
          variant: "default",
        });
        setLocation("/business-setup");
        return;
      }
    }
  }, [isAuthenticated, isLoading, businessLoading, user, userBusiness, requiredRoles, allowBusinessSetup, setLocation, toast]);

  if (isLoading || (user && (user.rol === "barbero" || user.rol === "duenno") && businessLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center premium-gradient">
        <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (requiredRoles && user && !requiredRoles.includes(user.rol as "cliente" | "barbero" | "duenno")) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}