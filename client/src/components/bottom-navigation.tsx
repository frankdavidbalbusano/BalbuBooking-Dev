import { useState, useEffect } from "react";
import { Home, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useChatUnreadCount } from "@/hooks/useChatUnreadCount";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const { unreadCount } = useChatUnreadCount();
  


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

  // Scroll hide/show behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY < lastScrollY || currentScrollY < 10) {
        // Scrolling up or near top - show navigation
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down and past threshold - hide navigation
        setIsVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Filter nav items based on authentication and role
  const visibleNavItems = allNavItems.filter(item => {
    // Always show items marked as showAlways (Home and Profile/Login)
    if (item.showAlways) return true;
    
    // IMPORTANT: Only show authenticated items when user is authenticated AND user data is loaded
    if (item.requiresAuth) {
      // Must be authenticated
      if (!isAuthenticated) return false;
      
      // If user data hasn't loaded yet, don't show any auth-required items
      if (!user) return false;
      
      // Check role restrictions if any
      if (item.restrictedRoles) {
        return item.restrictedRoles.includes(user.rol);
      }
      
      // Show auth-required items without role restrictions
      return true;
    }
    
    // Default: don't show the item
    return false;
  });


  return (
    <div className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999] scale-85 transition-all duration-300 ease-out ${
      isVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
    }`}>
      <div className="bg-white/95 backdrop-blur-[20px] border border-black/10 rounded-full shadow-2xl px-4 py-3 transition-all duration-300 ease-out hover:scale-110">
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
                
                {/* Badge para chat con datos reales de mensajes no leídos */}
                {item.path === "/chat" && isAuthenticated && unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center font-bold px-1 border-2 border-white shadow-lg animate-pulse">
                    {unreadCount > 99 ? "99+" : unreadCount}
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