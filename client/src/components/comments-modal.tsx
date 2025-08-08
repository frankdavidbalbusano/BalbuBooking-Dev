import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Send, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { apiRequest } from "@/lib/queryClient";

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
}

interface CommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  onAddComment: (postId: string, content: string) => void;
  postOwnerId?: string; // Add post owner ID to determine deletion rights
}

export default function CommentsModal({ 
  isOpen, 
  onClose, 
  postId, 
  onAddComment,
  postOwnerId 
}: CommentsModalProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  
  // Fetch comments from API
  const { data: comments = [], isLoading } = useQuery<Comment[]>({
    queryKey: [`/api/posts/${postId}/comments`],
    enabled: isOpen && !!postId,
  });

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este comentario?")) {
      return;
    }

    try {
      await apiRequest("DELETE", `/api/comments/${commentId}`);
      
      // Invalidate queries to refresh comments and post counts
      queryClient.invalidateQueries({ queryKey: [`/api/posts/${postId}/comments`] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      
    } catch (error) {
      console.error("Error deleting comment:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      console.log("💬 Submitting comment from modal:", newComment.trim());
      await onAddComment(postId, newComment.trim());
      setNewComment("");
      
      // Force immediate refetch of comments to show the new comment
      queryClient.refetchQueries({ queryKey: [`/api/posts/${postId}/comments`] });
      
    } catch (error) {
      console.error("💬 Error submitting comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] p-0">
        <DialogHeader className="p-4 pb-2 border-b border-gray-200">
          <DialogTitle className="text-lg font-semibold">Comentarios</DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 max-h-[400px]">
          <div className="space-y-4 py-4">
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Cargando comentarios...</p>
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No hay comentarios aún</p>
                <p className="text-gray-400 text-sm mt-1">Sé el primero en comentar</p>
              </div>
            ) : (
              comments.map((comment) => {
                const canDelete = user && (user.id === comment.userId || user.id === postOwnerId);
                
                return (
                  <div key={comment.id} className="flex space-x-3">
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarImage src={comment.userAvatar} alt={comment.userName} />
                      <AvatarFallback className="bg-gray-200">
                        <User className="w-4 h-4 text-gray-500" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="bg-gray-50 rounded-lg px-3 py-2 relative group">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm text-gray-900">
                              {comment.userName}
                            </h4>
                            <p className="text-sm text-gray-700 mt-1 break-words">
                              {comment.content}
                            </p>
                          </div>
                          {canDelete && (
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="opacity-0 group-hover:opacity-100 ml-2 p-1 hover:bg-gray-200 rounded transition-all"
                              title="Eliminar comentario"
                            >
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 ml-3">
                        {formatDistanceToNow(new Date(comment.createdAt), { 
                          addSuffix: true, 
                          locale: es 
                        })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>

        {/* Comment input */}
        {user && (
          <div className="p-4 border-t border-gray-200">
            <form onSubmit={handleSubmit} className="flex space-x-3">
              <Avatar className="w-8 h-8 flex-shrink-0">
                <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
                <AvatarFallback className="bg-gray-200">
                  <User className="w-4 h-4 text-gray-500" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex space-x-2">
                <Input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Escribe un comentario..."
                  className="flex-1"
                  disabled={isSubmitting}
                />
                <Button 
                  type="submit" 
                  size="sm"
                  disabled={!newComment.trim() || isSubmitting}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}