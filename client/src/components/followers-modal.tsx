import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User, UserX, UserMinus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface FollowersModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  users: any[];
  type: "followers" | "following";
  currentUserId?: string;
}

export default function FollowersModal({ 
  isOpen, 
  onClose, 
  title, 
  users, 
  type,
  currentUserId 
}: FollowersModalProps) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const removeFollowerMutation = useMutation({
    mutationFn: async (followerId: string) => {
      return apiRequest("DELETE", `/api/users/${followerId}/remove-follower`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUserId, "followers"] });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest("DELETE", `/api/users/${userId}/follow`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUserId, "following"] });
    },
  });

  const handleAction = (userId: string) => {
    if (type === "followers") {
      removeFollowerMutation.mutate(userId);
    } else {
      unfollowMutation.mutate(userId);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col fixed left-[50%] top-[10%] translate-x-[-50%] translate-y-0 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-top-48 data-[state=open]:slide-in-from-top-48">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-center text-lg font-semibold">{title}</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto min-h-0 space-y-3 pr-2">
          {users.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              {type === "followers" ? "No tienes seguidores aún" : "No sigues a nadie aún"}
            </p>
          ) : (
            users.map((user: any) => (
              <div key={user.id} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div 
                  className="flex items-center space-x-3 flex-1 cursor-pointer"
                  onClick={() => {
                    onClose();
                    setLocation(`/user/${user.id}`);
                  }}
                >
                  <Avatar className="w-12 h-12 flex-shrink-0">
                    <AvatarImage src={user.profileImageUrl} alt={user.nombre} className="object-cover" />
                    <AvatarFallback className="bg-gray-200">
                      <User className="w-6 h-6 text-gray-500" />
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{user.nombre}</p>
                    <p className="text-sm text-gray-500 capitalize truncate">{user.rol}</p>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAction(user.id);
                  }}
                  disabled={removeFollowerMutation.isPending || unfollowMutation.isPending}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                >
                  {type === "followers" ? (
                    <UserX className="w-4 h-4" />
                  ) : (
                    <UserMinus className="w-4 h-4" />
                  )}
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}