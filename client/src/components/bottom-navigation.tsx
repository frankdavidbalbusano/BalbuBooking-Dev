import { Home, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  
  // Only show navigation if we have determined auth state
  // For authenticated users, wait for user data to load before showing role-specific items
  const showNavigation = !isAuthenticated || (isAuthenticated && user);
  
  // Debug logging  
  console.log("🔍 BottomNavigation Debug:", { isAuthenticated, userRole: user?.rol, userLoaded: !!user, showNavigation });

  // Define all navigation items - orden específico según especificaciones
  const allNavItems = [
    {
      icon: Home,
      label: "Inicio",
      path: "/",
      showAlways: true,
    },
    {
      icon: Calendar,
      label: "Citas",
      path: "/appointments",
      requiresAuth: true,
    },
    {
      icon: BarChart3,
      label: "Dashboard",
      path: "/dashboard",
      requiresAuth: true,
      restrictedRoles: ["barbero", "duenno"],
    },
    {
      icon: MessageCircle,
      label: "Chat",
      path: "/chat",
      requiresAuth: true,
    },
    {
      icon: User,
      label: isAuthenticated ? "Perfil" : "Ingresar",
      path: isAuthenticated ? "/profile" : "/login",
      showAlways: true,
    },
  ];

  // Filter nav items based on authentication and role
  const visibleNavItems = allNavItems.filter(item => {
    // Debug each item
    const shouldShow = (() => {
      // Always show items marked as showAlways (Home and Profile only)
      if (item.showAlways) return true;
      
      // Skip items that require auth when not authenticated
      if (item.requiresAuth && !isAuthenticated) return false;
      
      // Only show role-restricted items if authenticated and has correct role
      if (item.restrictedRoles && isAuthenticated) {
        // If user data is still loading, don't show role-restricted items yet
        if (!user) return false;
        return item.restrictedRoles.includes(user.rol);
      }
      
      // For authenticated users, show items that require auth but have no role restrictions
      if (item.requiresAuth && isAuthenticated) return true;
      
      // Default: don't show the item
      return false;
    })();
    
    console.log(`🔍 Nav Item: ${item.label} - Show: ${shouldShow}`, {
      showAlways: item.showAlways,
      requiresAuth: item.requiresAuth,
      restrictedRoles: item.restrictedRoles,
      isAuthenticated,
      userRole: user?.rol
    });
    
    return shouldShow;
  });
  
  console.log("🔍 Visible nav items count:", visibleNavItems.length);

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999] scale-85">
      <div className="bg-white/95 backdrop-blur-[20px] border border-black/10 rounded-full shadow-2xl px-4 py-3 transition-all duration-300 ease-out">
        <div className={`flex items-center justify-center space-x-2 ${
          visibleNavItems.length <= 3 ? 'max-w-48' : 
          visibleNavItems.length === 4 ? 'max-w-64' : 'max-w-80'
        }`}>
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <button
                key={item.path}
                onClick={() => setLocation(item.path)}
                className={`relative p-3 rounded-full transition-all duration-300 ease-out ${
                  isActive
                    ? "scale-110 bg-black/10"
                    : "hover:scale-110 hover:bg-black/5"
                }`}
              >
                <Icon className={`${
                  visibleNavItems.length >= 5 ? 'w-6 h-6' : 'w-7 h-7'
                } transition-transform duration-200 ${
                  isActive ? "text-red-600" : "text-gray-700"
                }`} />
                
                {/* Badge para chat (ejemplo - se puede conectar con datos reales) */}
                {item.path === "/chat" && isAuthenticated && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center font-bold px-1 border-2 border-white shadow-lg animate-pulse">
                    3
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}