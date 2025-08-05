import { ChatIcon } from "./chat-icon";
import { useAuth } from "@/hooks/useAuth";

export default function TopNavigation() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
      {/* Center - Logo/Title */}
      <div className="flex-1 text-center">
        <h1 className="text-xl font-bold">Balbu</h1>
      </div>

      {/* Right side - Chat (only for authenticated users) */}
      {isAuthenticated && <ChatIcon unreadCount={3} />}
    </div>
  );
}