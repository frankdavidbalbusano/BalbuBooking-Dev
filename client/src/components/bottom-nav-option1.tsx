import { Home, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useState } from "react";

// OPCIÓN 1: Círculo azul suave con escalado suave
export default function BottomNavOption1() {
  const [demoLocation, setDemoLocation] = useState("/");
  // Mock auth for demo
  const isAuthenticated = true;
  const user = { rol: "barbero" };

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
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-2 z-50">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = demoLocation === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setDemoLocation(item.path)}
              className={`relative flex flex-col items-center py-2 px-3 min-w-0 flex-1 transition-all duration-300 ease-out ${
                isActive
                  ? "transform scale-110"
                  : "transform scale-100 hover:scale-105"
              }`}
            >
              {/* Círculo azul claro suave */}
              {isActive && (
                <div className="absolute -top-1 -bottom-1 -left-2 -right-2 bg-blue-100 rounded-full opacity-60 animate-pulse"></div>
              )}
              
              <Icon className={`w-5 h-5 mb-1 relative z-10 transition-colors duration-300 ${
                isActive ? "text-blue-600" : "text-gray-500"
              }`} />
              <span className={`text-xs font-medium relative z-10 transition-colors duration-300 ${
                isActive ? "text-blue-600 font-semibold" : "text-gray-500"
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