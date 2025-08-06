import { Home, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

// OPCIÓN 3: Círculo verde con gradiente y glow effect
export default function BottomNavOption3() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();

  const navItems = [
    {
      icon: Home,
      label: "Inicio",
      path: "/",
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
      icon: MessageCircle,
      label: "Chat",
      path: "/chat",
      showForAll: false,
    },
    {
      icon: User,
      label: "Perfil",
      path: isAuthenticated ? "/profile" : "/login",
      showForAll: true,
    },
  ];

  const visibleNavItems = navItems.filter(item => {
    if (item.showForAll) return true;
    if (!isAuthenticated) return false;
    if (item.restrictedRoles) {
      return item.restrictedRoles.includes(user?.rol || "");
    }
    return true;
  });

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 px-6 py-3 z-50">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`relative flex flex-col items-center py-2 px-3 min-w-0 flex-1 transition-all duration-300 ease-in-out ${
                isActive
                  ? "transform scale-115"
                  : "transform scale-100 hover:scale-105"
              }`}
            >
              {/* Círculo con gradiente y glow */}
              {isActive && (
                <>
                  <div className="absolute -top-2 -bottom-2 -left-3 -right-3 bg-gradient-to-br from-emerald-200 to-emerald-300 rounded-full opacity-70 blur-sm"></div>
                  <div className="absolute -top-1 -bottom-1 -left-2 -right-2 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full opacity-90 animate-pulse"></div>
                </>
              )}
              
              <Icon className={`w-5 h-5 mb-1 relative z-10 transition-all duration-300 ${
                isActive ? "text-emerald-700 drop-shadow-sm" : "text-gray-500"
              }`} />
              <span className={`text-xs font-medium relative z-10 transition-all duration-300 ${
                isActive ? "text-emerald-700 font-semibold drop-shadow-sm" : "text-gray-500"
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}