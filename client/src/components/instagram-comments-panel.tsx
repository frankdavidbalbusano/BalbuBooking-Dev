import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Send, Trash2, Heart, MoreHorizontal, X } from "lucide-react";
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

interface InstagramCommentsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  onAddComment: (postId: string, content: string) => void;
  postOwnerId?: string;
}

export default function InstagramCommentsPanel({ 
  isOpen, 
  onClose, 
  postId, 
  onAddComment,
  postOwnerId 
}: InstagramCommentsPanelProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const panelRef = useRef<HTMLDivElement>(null);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [panelHeight, setPanelHeight] = useState(0);
  
  // Fetch comments from API
  const { data: comments = [], isLoading } = useQuery<Comment[]>({
    queryKey: [`/api/posts/${postId}/comments`],
    enabled: isOpen && !!postId,
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Hide bottom navigation when comments panel is open
      const bottomNav = document.querySelector('.fixed.bottom-4');
      if (bottomNav) {
        (bottomNav as HTMLElement).style.display = 'none';
      }
    } else {
      document.body.style.overflow = 'unset';
      // Show bottom navigation when comments panel is closed
      const bottomNav = document.querySelector('.fixed.bottom-4');
      if (bottomNav) {
        (bottomNav as HTMLElement).style.display = 'block';
      }
    }

    return () => {
      document.body.style.overflow = 'unset';
      const bottomNav = document.querySelector('.fixed.bottom-4');
      if (bottomNav) {
        (bottomNav as HTMLElement).style.display = 'block';
      }
    };
  }, [isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartY(e.touches[0].clientY);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    const deltaY = e.touches[0].clientY - startY;
    setCurrentY(deltaY);
    
    if (panelRef.current) {
      const newHeight = Math.max(0, panelHeight - deltaY);
      panelRef.current.style.transform = `translateY(${Math.max(0, deltaY)}px)`;
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    
    const threshold = 100; // Close if dragged down more than 100px
    
    if (currentY > threshold) {
      onClose();
    } else if (panelRef.current) {
      panelRef.current.style.transform = 'translateY(0)';
    }
    
    setIsDragging(false);
    setCurrentY(0);
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este comentario?")) {
      return;
    }

    try {
      await apiRequest("DELETE", `/api/comments/${commentId}`);
      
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
      await onAddComment(postId, newComment);
      setNewComment("");
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="flex flex-col flex-1">
        {/* Empty space that can be clicked to close */}
        <div className="flex-1" onClick={onClose} />
        
        {/* Comments Panel */}
        <div
          ref={panelRef}
          className="premium-glassmorphism-panel rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300 border-t border-white/20"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Handle bar */}
          <div className="w-12 h-1 bg-white/40 rounded-full mx-auto mt-3 mb-4" />
          
          {/* Header */}
          <div className="flex items-center justify-between px-4 pb-4">
            <h2 className="text-lg font-semibold text-white">Comments</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Comments List */}
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-4 pb-4">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-white/70">No hay comentarios aún.</p>
                  <p className="text-white/60 text-sm">¡Sé el primero en comentar!</p>
                </div>
              ) : (
                comments.map((comment) => {
                  const canDelete = user?.id === comment.userId || user?.id === postOwnerId;
                  
                  return (
                    <div key={comment.id} className="flex space-x-3 group">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage src={comment.userAvatar} alt={comment.userName} />
                        <AvatarFallback className="bg-white/20 backdrop-blur-sm">
                          <User className="w-4 h-4 text-white/70" />
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm">
                              <span className="font-semibold text-white">{comment.userName}</span>
                              <span className="ml-2 text-white/90">{comment.content}</span>
                            </p>
                            <div className="flex items-center space-x-4 mt-1">
                              <span className="text-xs text-white/60">
                                {formatDistanceToNow(new Date(comment.createdAt), { 
                                  addSuffix: true, 
                                  locale: es 
                                })}
                              </span>
                              <button className="text-xs font-semibold text-white/60 hover:text-white/80">
                                Reply
                              </button>
                              <button className="text-xs font-semibold text-white/60 hover:text-white/80">
                                See translation
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-1 ml-2">
                            <button className="p-1 hover:bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                              <Heart className="w-3 h-3 text-white/60" />
                            </button>
                            {canDelete && (
                              <button
                                onClick={() => handleDeleteComment(comment.id)}
                                className="p-1 hover:bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3 h-3 text-red-400" />
                              </button>
                            )}
                            <button className="p-1 hover:bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="w-3 h-3 text-white/60" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>

          {/* Emoji Bar */}
          <div className="px-4 py-2 border-t border-white/20">
            <div className="flex space-x-3 overflow-x-auto">
              {["❤️", "🙌", "🔥", "👏", "😮", "😍", "😢", "😂"].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setNewComment(prev => prev + emoji)}
                  className="text-2xl hover:scale-110 transition-transform flex-shrink-0 hover:bg-white/10 rounded-full p-1"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Comment Input */}
          {user && (
            <div className="p-4 border-t border-white/20">
              <form onSubmit={handleSubmit} className="flex space-x-3 items-center">
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
                  <AvatarFallback className="bg-white/20 backdrop-blur-sm">
                    <User className="w-4 h-4 text-white/70" />
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 flex items-center space-x-2">
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Agregar un comentario..."
                    className="flex-1 border-none bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm focus:ring-0 focus:outline-none text-white placeholder-white/60"
                    disabled={isSubmitting}
                  />
                  
                  {newComment.trim() && (
                    <Button 
                      type="submit" 
                      size="sm"
                      disabled={isSubmitting}
                      className="bg-red-600 hover:bg-red-700 text-white rounded-full px-4 py-2 text-sm font-semibold"
                    >
                      {isSubmitting ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      ) : (
                        "Enviar"
                      )}
                    </Button>
                  )}
                  
                  <button
                    type="button"
                    className="p-2 text-white/60 hover:text-white/80"
                  >
                    <span className="text-sm">GIF</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}