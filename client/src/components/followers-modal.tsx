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
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col fixed left-[50%] top-[10%] translate-x-[-50%] translate-y-0 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-top-48 data-[state=open]:slide-in-from-top-48 premium-gradient border-none shadow-2xl">
        <DialogHeader className="flex-shrink-0 border-b border-white/20 pb-4">
          <DialogTitle className="text-center text-lg font-semibold app-text-primary">{title}</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto min-h-0 space-y-3 pr-2 py-4">
          {users.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-white/50" />
              </div>
              <p className="text-white/70 text-sm">
                {type === "followers" ? "No tienes seguidores aún" : "No sigues a nadie aún"}
              </p>
            </div>
          ) : (
            users.map((user: any) => (
              <div key={user.id} className="glass-card p-4 hover:bg-white/15 transition-all duration-200 hover:scale-[1.02]">
                <div 
                  className="flex items-center space-x-3 flex-1 cursor-pointer"
                  onClick={() => {
                    onClose();
                    setLocation(`/user/${user.id}`);
                  }}
                >
                  <Avatar className="w-12 h-12 flex-shrink-0 ring-2 ring-white/20">
                    <AvatarImage src={user.profileImageUrl} alt={user.nombre} className="object-cover" />
                    <AvatarFallback className="bg-white/20 backdrop-blur-sm">
                      <User className="w-6 h-6 text-white/80" />
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium app-text-primary truncate">{user.nombre}</p>
                    <p className="text-sm text-white/70 capitalize truncate">{user.rol}</p>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAction(user.id);
                    }}
                    disabled={removeFollowerMutation.isPending || unfollowMutation.isPending}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/20 flex-shrink-0 transition-all duration-200"
                  >
                    {type === "followers" ? (
                      <UserX className="w-4 h-4" />
                    ) : (
                      <UserMinus className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}