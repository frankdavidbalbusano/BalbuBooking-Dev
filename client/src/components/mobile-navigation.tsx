import { useLocation } from "wouter";
import { Home, Search, Calendar, MessageCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMobileFeatures } from "./mobile-optimization";
import { ImpactStyle } from "@capacitor/haptics";

interface MobileNavigationProps {
  className?: string;
}

const navigationItems = [
  { icon: Home, label: "Inicio", href: "/" },
  { icon: Search, label: "Buscar", href: "/search" },
  { icon: Calendar, label: "Citas", href: "/appointments" },
  { icon: MessageCircle, label: "Chat", href: "/chat" },
  { icon: User, label: "Perfil", href: "/profile" },
];

export function MobileNavigation({ className }: MobileNavigationProps) {
  const [location, setLocation] = useLocation();
  const { triggerHaptic, isNative } = useMobileFeatures();

  const handleNavigation = (href: string) => {
    if (isNative) {
      triggerHaptic(ImpactStyle.Light);
    }
    setLocation(href);
  };

  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700",
      "safe-area-bottom", // Use safe area for mobile devices
      isNative && "native-bottom-nav",
      className
    )}>
      <div className="flex items-center justify-around py-2 px-4">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href || 
            (item.href !== "/" && location.startsWith(item.href));

          return (
            <button
              key={item.href}
              onClick={() => handleNavigation(item.href)}
              className={cn(
                "flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200",
                "min-w-[60px] min-h-[60px]", // Larger touch targets for mobile
                "touchable", // Class for haptic feedback
                isActive 
                  ? "text-red-600 bg-red-50 dark:bg-red-900/20" 
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100",
                isNative && "android-ripple" // Add ripple effect for Android
              )}
              aria-label={item.label}
            >
              <Icon 
                size={20} 
                className={cn(
                  "mb-1 transition-transform duration-200",
                  isActive && "scale-110"
                )} 
              />
              <span className={cn(
                "text-xs font-medium transition-all duration-200",
                isActive && "font-semibold"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Safe area spacer for devices with home indicator */}
      {isNative && (
        <div className="h-[env(safe-area-inset-bottom)] bg-inherit" />
      )}
    </nav>
  );
}

// Mobile-optimized header component
interface MobileHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  className?: string;
}

export function MobileHeader({ 
  title, 
  showBack = false, 
  onBack, 
  rightAction,
  className 
}: MobileHeaderProps) {
  const { triggerHaptic, isNative } = useMobileFeatures();

  const handleBack = () => {
    if (isNative) {
      triggerHaptic(ImpactStyle.Light);
    }
    onBack?.();
  };

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-40 bg-white dark:bg-gray-900",
      "border-b border-gray-200 dark:border-gray-700",
      "safe-area-top", // Use safe area for mobile devices
      isNative && "native-header",
      className
    )}>
      {/* Safe area spacer for status bar */}
      {isNative && (
        <div className="h-[env(safe-area-inset-top)] bg-inherit" />
      )}
      
      <div className="flex items-center justify-between px-4 h-16">
        <div className="flex items-center space-x-3">
          {showBack && (
            <button
              onClick={handleBack}
              className={cn(
                "p-2 rounded-lg transition-colors",
                "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100",
                "touchable",
                isNative && "android-ripple"
              )}
              aria-label="Volver"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          )}
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
            {title}
          </h1>
        </div>
        
        {rightAction && (
          <div className="flex items-center space-x-2">
            {rightAction}
          </div>
        )}
      </div>
    </header>
  );
}