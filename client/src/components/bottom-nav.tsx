import { Home, Search, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useChatUnreadCount } from "@/hooks/useChatUnreadCount";

export default function BottomNav() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();
  
  // Get unread messages count for chat notification badge
  const { unreadCount } = useChatUnreadCount();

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
    <div className="fixed bottom-4 left-4 right-4 z-50">
      <div className="max-w-md mx-auto">
        <div className="premium-nav-container">
          <div className="flex items-center justify-around px-4 py-3">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <button
                  key={item.path}
                  onClick={() => setLocation(item.path)}
                  className={`premium-nav-item relative ${
                    isActive ? "premium-nav-active" : ""
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-6 h-6 transition-all duration-300 ${
                      isActive ? "text-white scale-110" : "text-white/70 hover:text-white hover:scale-105"
                    }`} />
                    {/* Badge for unread messages */}
                    {item.path === "/chat" && unreadCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center font-bold px-1 border-2 border-white shadow-lg animate-pulse">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}