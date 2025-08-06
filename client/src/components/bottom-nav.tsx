import { Home, Search, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function BottomNav() {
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
      showForAll: false, // Only for authenticated users
    },
    {
      icon: BarChart3,
      label: "Dashboard",
      path: "/dashboard",
      showForAll: false, // Only for barbers and owners
      restrictedRoles: ["barbero", "duenno"],
    },
    {
      icon: MessageCircle,
      label: "Chat",
      path: "/chat",
      showForAll: false, // Only for authenticated users
    },
    {
      icon: User,
      label: "Perfil",
      path: isAuthenticated ? "/profile" : "/login",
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
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-2 z-50">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center py-2 px-3 min-w-0 flex-1 ${
                isActive
                  ? "text-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 transition-all duration-300 ease-out ${
                isActive ? "text-primary transform scale-110" : "text-gray-500 transform scale-100"
              }`} />
              <span className={`text-xs font-medium transition-colors duration-300 ${
                isActive ? "text-primary font-semibold" : "text-gray-500"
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