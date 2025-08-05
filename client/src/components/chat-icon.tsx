import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";

interface ChatIconProps {
  unreadCount?: number;
}

export function ChatIcon({ unreadCount = 0 }: ChatIconProps) {
  const [, setLocation] = useLocation();

  const handleChatClick = () => {
    setLocation("/chat");
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleChatClick}
      className="relative p-2 text-white hover:bg-blue-700"
    >
      <MessageCircle className="w-6 h-6" />
      {unreadCount > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-[20px]"
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </Badge>
      )}
    </Button>
  );
}