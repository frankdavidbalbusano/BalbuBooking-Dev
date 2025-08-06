import { useState, useEffect } from "react";
import { useLocation } from "wouter";

interface DynamicHeaderProps {
  title: string;
  scrollContainerRef?: React.RefObject<HTMLElement>;
  rightContent?: React.ReactNode;
}

export function DynamicHeader({ title, scrollContainerRef, rightContent }: DynamicHeaderProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = scrollContainerRef?.current?.scrollTop || window.scrollY;
      
      if (scrollY > lastScrollY && scrollY > 100) {
        // Scrolling down - hide header
        setIsVisible(false);
      } else {
        // Scrolling up - show header
        setIsVisible(true);
      }
      
      setLastScrollY(scrollY);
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
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900 flex-1 text-center">
            {title}
          </h1>
          {rightContent && (
            <div className="ml-2">
              {rightContent}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Hook to get page title based on current route
export function usePageTitle(): string {
  const [location] = useLocation();
  
  const getTitleForRoute = (path: string): string => {
    if (path === "/" || path === "/home") return "BALBU Community";
    if (path === "/profile") return "Perfil";
    if (path === "/search") return "Buscar";
    if (path === "/appointments" || path.startsWith("/book-appointment")) return "Citas";
    if (path === "/notifications" || path === "/chat") return "Notificaciones";
    if (path === "/my-feed") return "Mis Posts";
    if (path === "/create-post") return "Crear Post";
    if (path === "/my-services") return "Mis Servicios";
    if (path === "/business-setup") return "Configurar Negocio";
    if (path.startsWith("/barber/")) return "Perfil Barbero";
    return "BALBU";
  };
  
  return getTitleForRoute(location);
}

// Default export for compatibility
export default DynamicHeader;