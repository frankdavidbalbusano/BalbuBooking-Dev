import { Home, Search, Calendar, User, BarChart3, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useChatUnreadCount } from "@/hooks/useChatUnreadCount";
import { useState, useEffect } from "react";

export default function BottomNav() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();
  
  // Get unread messages count for chat notification badge
  const { unreadCount } = useChatUnreadCount();
  
  // State for hiding/showing nav on scroll
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;
    
    const handleScroll = (scrollY: number) => {
      if (!ticking) {
        requestAnimationFrame(() => {
          // Only hide/show if scrolled more than 20px to avoid jitter
          if (Math.abs(scrollY - lastScrollY) > 20) {
            if (scrollY > lastScrollY && scrollY > 60) {
              // Scrolling down & scrolled past 60px - hide nav
              setIsVisible(false);
            } else if (scrollY < lastScrollY || scrollY <= 20) {
              // Scrolling up or near top - show nav
              setIsVisible(true);
            }
            setLastScrollY(scrollY);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    // Enhanced scroll detection for various scenarios
    const handleWindowScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      handleScroll(scrollY);
    };

    const handleContainerScroll = (event: Event) => {
      const target = event.target as Element;
      if (target && target.scrollTop !== undefined) {
        handleScroll(target.scrollTop);
      }
    };

    // Touch handling for mobile devices
    let startY = 0;
    let currentY = 0;
    
    const handleTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      currentY = e.touches[0].clientY;
      const deltaY = startY - currentY;
      
      if (Math.abs(deltaY) > 10) {
        if (deltaY > 0) {
          // Scrolling down
          setIsVisible(false);
        } else {
          // Scrolling up
          setIsVisible(true);
        }
        startY = currentY;
      }
    };

    // Add all event listeners
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    
    // Observer to handle dynamically added scrollable elements
    const observer = new MutationObserver(() => {
      const scrollableElements = document.querySelectorAll('[class*="overflow"], [class*="scroll"], .max-h-screen, div[style*="overflow"]');
      scrollableElements.forEach(element => {
        element.removeEventListener('scroll', handleContainerScroll);
        element.addEventListener('scroll', handleContainerScroll, { passive: true });
      });
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
    
    // Initial scan for scrollable elements
    const scrollableElements = document.querySelectorAll('[class*="overflow"], [class*="scroll"], .max-h-screen, div[style*="overflow"]');
    scrollableElements.forEach(element => {
      element.addEventListener('scroll', handleContainerScroll, { passive: true });
    });
    
    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleWindowScroll);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      observer.disconnect();
      
      const elements = document.querySelectorAll('[class*="overflow"], [class*="scroll"], .max-h-screen, div[style*="overflow"]');
      elements.forEach(element => {
        element.removeEventListener('scroll', handleContainerScroll);
      });
    };
  }, [lastScrollY]);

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
    <div className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999] scale-85 transition-all duration-300 ease-in-out ${
      isVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
    }`}>
      <div className={`mx-auto ${visibleNavItems.length <= 3 ? 'max-w-48' : visibleNavItems.length === 4 ? 'max-w-64' : 'max-w-80'}`}>
        <div className="premium-nav-container">
          <div className="flex items-center justify-around px-3 py-3 pt-[0px] pb-[0px]">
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
                    <Icon className={`${visibleNavItems.length <= 3 ? 'w-7 h-7' : visibleNavItems.length === 4 ? 'w-7 h-7' : 'w-6 h-6'} transition-all duration-300 ${
                      isActive ? "text-black scale-110" : "text-gray-600 hover:text-black hover:scale-105"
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