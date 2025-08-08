import { Home, Search, Calendar, User, BarChart3 } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();

  // Navigation items - showing based on authentication status
  const navItems = isAuthenticated ? [
    // Authenticated navigation - full app
    {
      icon: Home,
      label: "Inicio",
      path: "/",
      showForAll: true,
    },
    {
      icon: Search,
      label: "Buscar", 
      path: "/search",
      showForAll: true,
    },
    {
      icon: Calendar,
      label: "Citas",
      path: "/appointments",
      showForAll: false,
    },
    {
      icon: BarChart3,
      label: "Dashboard",
      path: "/dashboard",
      showForAll: false,
      restrictedRoles: ["barbero", "duenno"],
    },
    {
      icon: User,
      label: "Perfil",
      path: "/profile",
      showForAll: true,
    },
  ] : [
    // Non-authenticated navigation - limited app
    {
      icon: Home,
      label: "Inicio",
      path: "/",
      showForAll: true,
    },
    {
      icon: Search,
      label: "Buscar",
      path: "/search", 
      showForAll: true,
    },
    {
      icon: User,
      label: "Ingresar",
      path: "/login",
      showForAll: true,
    },
  ];

  // Filter nav items based on authentication and role
  const visibleNavItems = navItems.filter(item => {
    if (item.showForAll) return true;
    
    if (!isAuthenticated) return false;
    
    if (item.restrictedRoles) {
      return item.restrictedRoles.includes(user?.rol || "");
    }
    
    return true;
  });

  return (
    <div className="fixed bottom-4 left-4 right-4 bg-white/90 backdrop-blur-lg border border-gray-200/50 rounded-2xl px-4 py-3 z-50 shadow-xl">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center py-2 px-3 min-w-0 flex-1 rounded-xl transition-all duration-200 ${
                isActive
                  ? "text-red-600 bg-red-50 scale-105"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Icon className={`w-6 h-6 mb-1 transition-transform duration-200 ${isActive ? "text-red-600 scale-110" : ""}`} />
              <span className={`text-xs font-medium transition-colors duration-200 ${isActive ? "text-red-600 font-semibold" : ""}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}