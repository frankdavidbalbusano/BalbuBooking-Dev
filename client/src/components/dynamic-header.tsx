import { useState, useEffect } from "react";
import { useLocation } from "wouter";

interface DynamicHeaderProps {
  title: string;
  scrollContainerRef?: React.RefObject<HTMLDivElement>;
}

export default function DynamicHeader({ title, scrollContainerRef }: DynamicHeaderProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = scrollContainerRef?.current?.scrollTop || window.scrollY;
      
      // Show header when scrolling up, hide when scrolling down
      if (currentScrollY < lastScrollY || currentScrollY < 50) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    if (scrollContainerRef?.current) {
      scrollContainerRef.current.addEventListener('scroll', handleScroll);
      return () => {
        scrollContainerRef.current?.removeEventListener('scroll', handleScroll);
      };
    } else {
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [lastScrollY, scrollContainerRef]);

  return (
    <div 
      className={`fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="max-w-md mx-auto px-4 py-3">
        <h1 className="text-lg font-semibold text-center text-gray-900">
          {title}
        </h1>
      </div>
    </div>
  );
}

// Hook to get page title based on current route
export function usePageTitle(): string {
  const [location] = useLocation();
  
  const getTitleForRoute = (path: string): string => {
    if (path === "/" || path === "/home") return "BALBU Community";
    if (path === "/appointments") return "Citas";
    if (path === "/dashboard") return "Dashboard";
    if (path === "/chat" || path.startsWith("/chat/")) return "Chats";
    if (path === "/profile" || path === "/profile-new") return "Profile";
    if (path === "/search") return "Buscar";
    if (path === "/create-post") return "Crear Post";
    if (path === "/my-services") return "Mis Servicios";
    if (path === "/business-management") return "Gestión";
    if (path.startsWith("/user/")) return "Perfil";
    return "Balbu";
  };
  
  return getTitleForRoute(location);
}