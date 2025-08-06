import { Home, Search, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";

export default function BottomNav() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();
  
  // Get unread messages count for chat notification badge
  const { data: unreadCount = 0 } = useQuery<number>({
    queryKey: [`/api/chat/unread-count`],
    enabled: isAuthenticated,
  });

  const navItems = [
    {
      icon: Home,
      label: t("nav.home"),
      path: "/",
      showForAll: true,
    },

    {
      icon: Calendar,
      label: t("nav.appointments"),
      path: "/appointments",
      showForAll: false, // Only for authenticated users
    },
    {
      icon: BarChart3,
      label: t("nav.dashboard"),
      path: "/dashboard",
      showForAll: false, // Only for barbers and owners
      restrictedRoles: ["barbero", "duenno"],
    },
    {
      icon: MessageCircle,
      label: t("nav.chats"),
      path: "/chat",
      showForAll: false, // Only for authenticated users

    },
    {
      icon: User,
      label: t("nav.profile"),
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
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-2 z-50">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center py-2 px-3 min-w-0 flex-1 transition-all duration-200 relative ${
                isActive
                  ? "text-primary transform scale-110"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transform scale-100"
              }`}
            >
              <div className="relative">
                <Icon className={`w-6 h-6 transition-all duration-300 ease-out ${
                  isActive ? "text-primary transform scale-110" : "text-gray-500 dark:text-gray-400 transform scale-100"
                }`} />
                {/* Badge estilo Messenger para mensajes no leídos */}
                {item.path === "/chat" && unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center font-bold px-1 border-2 border-white dark:border-gray-800 shadow-lg animate-pulse">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}