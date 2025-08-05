import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Home, 
  Search, 
  BarChart3, 
  Calendar, 
  User 
} from "lucide-react";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/search", icon: Search, label: "Search" },
  { path: "/dashboard", icon: BarChart3, label: "Dashboard" },
  { path: "/appointments", icon: Calendar, label: "Appointments" },
  { path: "/profile", icon: User, label: "Profile" },
];

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  return (
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200">
      <div className="flex justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={cn(
                "flex flex-col items-center py-2 px-4 transition-colors",
                isActive ? "text-primary" : "text-gray-500"
              )}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
      
      {/* iOS Home Indicator */}
      <div className="flex justify-center py-2">
        <div className="w-32 h-1 bg-black rounded-full"></div>
      </div>
    </div>
  );
}
