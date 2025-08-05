import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ChatIcon } from "./chat-icon";

export default function TopNavigation() {
  const [, setLocation] = useLocation();

  return (
    <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
      {/* Left side - Home */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setLocation("/")}
        className="p-2 text-white hover:bg-blue-700"
      >
        <Home className="w-6 h-6" />
      </Button>

      {/* Center - Logo/Title */}
      <div className="flex-1 text-center">
        <h1 className="text-xl font-bold">Balbu</h1>
      </div>

      {/* Right side - Chat */}
      <ChatIcon unreadCount={3} />
    </div>
  );
}