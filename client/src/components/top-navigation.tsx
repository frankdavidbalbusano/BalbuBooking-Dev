import { ChatIcon } from "./chat-icon";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function TopNavigation() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();

  return (
    <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
      {/* Left side - Profile photo (only for authenticated users) */}
      {isAuthenticated && user && (
        <button
          onClick={() => setLocation("/profile")}
          className="hover:opacity-80 transition-opacity"
        >
          <Avatar className="w-8 h-8 border-2 border-white/20">
            <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
            <AvatarFallback className="bg-white/20 text-white text-sm">
              <User className="w-4 h-4" />
            </AvatarFallback>
          </Avatar>
        </button>
      )}

      {/* Center - Logo/Title */}
      <div className="flex-1 text-center">
        <h1 className="text-xl font-bold">Balbu</h1>
      </div>

      {/* Right side - Chat (only for authenticated users) */}
      {isAuthenticated && <ChatIcon unreadCount={3} />}
    </div>
  );
}