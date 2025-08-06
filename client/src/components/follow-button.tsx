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
      variant={isFollowing ? "outline" : "default"}
      size={size}
      disabled={disabled || isLoading}
      className={`
        rounded-full transition-colors
        ${isFollowing 
          ? "bg-white text-blue-600 border-blue-600 hover:bg-blue-50" 
          : "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
        }
        ${size === "sm" ? "h-6 px-3 text-xs" : size === "default" ? "py-3" : ""}
        ${className}
      `}
    >
      {isLoading ? "..." : isFollowing ? "Siguiendo" : "Seguir"}
    </Button>
  );
}