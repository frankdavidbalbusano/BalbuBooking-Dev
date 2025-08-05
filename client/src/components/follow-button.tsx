import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

interface FollowButtonProps {
  userId: string;
  isFollowing: boolean;
  onFollow: (userId: string) => void;
  disabled?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export default function FollowButton({ 
  userId, 
  isFollowing, 
  onFollow, 
  disabled = false,
  size = "sm",
  className = ""
}: FollowButtonProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Only show follow button for authenticated users and not for own profile
  if (!user || user.id === userId) {
    return null;
  }

  const handleFollow = async () => {
    if (disabled || isLoading) return;
    
    setIsLoading(true);
    try {
      await onFollow(userId);
    } catch (error) {
      console.error("Error in follow action:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleFollow}
      variant="outline"
      size={size}
      disabled={disabled || isLoading}
      className={`
        border rounded-full transition-colors
        ${isFollowing 
          ? "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100" 
          : "bg-transparent text-blue-600 border-blue-600 hover:bg-blue-50"
        }
        ${size === "sm" ? "h-6 px-3 text-xs" : ""}
        ${className}
      `}
    >
      {isLoading ? "..." : isFollowing ? "Following" : "Follow"}
    </Button>
  );
}