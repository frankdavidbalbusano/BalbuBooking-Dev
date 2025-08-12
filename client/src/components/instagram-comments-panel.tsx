import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useActionLoader } from "@/hooks/useActionLoader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Send, Trash2, Heart, MoreHorizontal, X, Reply } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { apiRequest } from "@/lib/queryClient";
import LoadingOverlay from "@/components/loading-overlay";

interface Reply {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
  likesCount?: number;
  isLiked?: boolean;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
  likesCount?: number;
  isLiked?: boolean;
  repliesCount?: number;
  replies?: Reply[];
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
  const actionLoader = useActionLoader();
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [showOptionsFor, setShowOptionsFor] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [showReplies, setShowReplies] = useState<Set<string>>(new Set());
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const queryClient = useQueryClient();
  const { sendMessage } = useWebSocket();
  const panelRef = useRef<HTMLDivElement>(null);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [panelHeight, setPanelHeight] = useState(0);
  
  // Add debug logging
  console.log("🐛 DEBUG InstagramCommentsPanel: postId type:", typeof postId, "value:", postId);
  
  // Ensure postId is a string
  if (!postId || typeof postId !== 'string') {
    console.error('❌ Invalid postId in InstagramCommentsPanel:', postId);
    return null;
  }
  
  // Fetch comments from API
  const { data: rawComments = [], isLoading, refetch } = useQuery<Comment[]>({
    queryKey: [`/api/posts/${postId}/comments`],
    enabled: isOpen && !!postId && typeof postId === 'string',
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    staleTime: 0, // Always fetch fresh data
    refetchInterval: 2000, // Refresh every 2 seconds when panel is open
  });

  // Debug raw comments data
  console.log("🐛 DEBUG Raw comments data:", rawComments);
  
  // Transform and sort comments: newest first, then most liked within same timeframe
  const comments = rawComments.map(comment => ({
    ...comment,
    createdAt: comment.creadoEn || comment.createdAt, // Handle both field names
  })).sort((a, b) => {
    // First sort by creation time (newest first)
    const timeDiff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    
    // If created within same hour, then sort by likes (most liked first)
    const hourDiff = Math.abs(timeDiff) / (1000 * 60 * 60);
    if (hourDiff < 1) {
      return (b.likesCount || 0) - (a.likesCount || 0);
    }
    
    return timeDiff;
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

  // The WebSocket updates are handled automatically by the useWebSocket hook
  // in the main App component and will invalidate queries when comments are added

  const handleTouchStart = (e: React.TouchEvent) => {
    // Don't handle touch events on input/form elements
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.closest('input, textarea, form')) {
      return;
    }
    setStartY(e.touches[0].clientY);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    // Don't handle touch events on input/form elements
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.closest('input, textarea, form')) {
      return;
    }
    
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

  const handleLikeComment = async (commentId: string) => {
    if (!user) {
      console.log("User not authenticated");
      return;
    }

    // Get current state to determine action for the loading message
    const currentData = queryClient.getQueryData([`/api/posts/${postId}/comments`]) as Comment[] | undefined;
    if (!currentData) return;

    let isCurrentlyLiked = false;
    
    // Find if this comment/reply is currently liked
    for (const comment of currentData) {
      if (comment.id === commentId) {
        isCurrentlyLiked = comment.isLiked || false;
        break;
      }
      if (comment.replies) {
        const reply = comment.replies.find(r => r.id === commentId);
        if (reply) {
          isCurrentlyLiked = reply.isLiked || false;
          break;
        }
      }
    }

    // Direct implementation without actionLoader for silent likes (like posts)
    try {
      // Optimistic update for nested structure (comments and replies)
      queryClient.setQueryData([`/api/posts/${postId}/comments`], (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.map((comment: Comment) => {
          // Check if it's a main comment
          if (comment.id === commentId) {
            return {
              ...comment,
              isLiked: !isCurrentlyLiked,
              likesCount: isCurrentlyLiked ? Math.max(0, (comment.likesCount || 0) - 1) : (comment.likesCount || 0) + 1
            };
          }
          // Check if it's a reply within this comment
          if (comment.replies) {
            const updatedReplies = comment.replies.map((reply: Reply) => {
              if (reply.id === commentId) {
                return {
                  ...reply,
                  isLiked: !isCurrentlyLiked,
                  likesCount: isCurrentlyLiked ? Math.max(0, (reply.likesCount || 0) - 1) : (reply.likesCount || 0) + 1
                };
              }
              return reply;
            });
            return {
              ...comment,
              replies: updatedReplies
            };
          }
          return comment;
        });
      });

      // Make API call - toggle like/unlike with single POST (silent, no toast)
      await apiRequest("POST", `/api/comments/${commentId}/like`, {});
    } catch (error) {
      // Revert optimistic update on error (silent failure)
      queryClient.invalidateQueries({ queryKey: [`/api/posts/${postId}/comments`] });
    }
  };

  const handleEditComment = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditContent(comment.content);
    setShowOptionsFor(null);
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim() || !editingCommentId) return;

    const result = await actionLoader.executeAction(
      async () => {
        await apiRequest("PUT", `/api/posts/${postId}/comments/${editingCommentId}`, {
          content: editContent.trim()
        });
        queryClient.invalidateQueries({ queryKey: [`/api/posts/${postId}/comments`] });
      },
      {
        loading: "Guardando cambios...",
        success: "Comentario actualizado",
        error: "Error al actualizar comentario"
      }
    );
    
    if (result !== null) {
      setEditingCommentId(null);
      setEditContent("");
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditContent("");
  };

  const handleReply = (commentId: string, userName: string) => {
    setReplyingTo(commentId);
    setReplyContent(`@${userName} `);
  };

  const handleCancelReply = () => {
    setReplyingTo(null);
    setReplyContent("");
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !replyingTo || isSubmittingReply) return;

    const result = await actionLoader.executeAction(
      async () => {
        await apiRequest("POST", `/api/posts/${postId}/comments/${replyingTo}/replies`, {
          content: replyContent.trim()
        });
        queryClient.invalidateQueries({ queryKey: [`/api/posts/${postId}/comments`] });
      },
      {
        loading: "Enviando respuesta...",
        success: "¡Respuesta enviada!",
        error: "Error al enviar respuesta"
      }
    );

    if (result !== null) {
      setReplyingTo(null);
      setReplyContent("");
    }
  };

  const toggleReplies = (commentId: string) => {
    const newShowReplies = new Set(showReplies);
    if (showReplies.has(commentId)) {
      newShowReplies.delete(commentId);
    } else {
      newShowReplies.add(commentId);
    }
    setShowReplies(newShowReplies);
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este comentario?")) {
      return;
    }

    const result = await actionLoader.executeAction(
      async () => {
        await apiRequest("DELETE", `/api/comments/${commentId}`, {});
        queryClient.invalidateQueries({ queryKey: [`/api/posts/${postId}/comments`] });
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
        return true;
      },
      {
        loading: "Eliminando comentario...",
        success: "Comentario eliminado",
        error: "Error al eliminar comentario"
      }
    );

    setShowOptionsFor(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    const commentContent = newComment.trim();
    console.log("📝 Submitting comment:", commentContent);

    // Optimistic update - add comment immediately to UI
    const optimisticComment = {
      id: `temp-${Date.now()}`,
      userId: user?.id || '',
      userName: user?.nombre || 'Usuario',
      userAvatar: user?.profileImageUrl || '',
      content: commentContent,
      createdAt: new Date(),
      likesCount: 0,
      isLiked: false,
      repliesCount: 0,
      replies: []
    };

    // Update cache optimistically
    queryClient.setQueryData([`/api/posts/${postId}/comments`], (oldData: any) => {
      return oldData ? [...oldData, optimisticComment] : [optimisticComment];
    });

    // Clear input immediately for better UX
    setNewComment("");

    try {
      // Make actual API call
      const result = await apiRequest("POST", `/api/posts/${postId}/comments`, {
        content: commentContent
      });
      
      console.log("💬 Comment API success:", result);
      
      // Replace optimistic comment with real one from server
      queryClient.setQueryData([`/api/posts/${postId}/comments`], (oldData: any) => {
        if (!oldData) return [result];
        
        // Remove optimistic comment and add real one
        const withoutOptimistic = oldData.filter((c: any) => c.id !== optimisticComment.id);
        return [...withoutOptimistic, result];
      });
      
    } catch (error) {
      console.error("💬 Comment submission failed:", error);
      
      // Revert optimistic update on error
      queryClient.setQueryData([`/api/posts/${postId}/comments`], (oldData: any) => {
        return oldData ? oldData.filter((c: any) => c.id !== optimisticComment.id) : [];
      });
      
      // Restore comment text
      setNewComment(commentContent);
      throw error;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col pointer-events-none">
      {/* Panel */}
      <div className="flex flex-col flex-1">
        {/* Empty space that can be clicked to close */}
        <div className="flex-1 pointer-events-auto" onClick={onClose} />
        
        {/* Comments Panel */}
        <div
          ref={panelRef}
          className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-800 dark:to-gray-900 rounded-t-3xl max-h-[70vh] flex flex-col animate-in slide-in-from-bottom duration-300 border-t border-slate-200 dark:border-gray-700 shadow-xl pointer-events-auto"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Handle bar */}
          <div className="w-12 h-1 bg-gray-400 dark:bg-gray-500 rounded-full mx-auto mt-3 mb-4" />
          
          {/* Header */}
          <div className="flex items-center justify-between px-4 pb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Comentarios</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
          </div>

          {/* Comments List */}
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-4 pb-4">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 dark:border-gray-300"></div>
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-300">No hay comentarios aún.</p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">¡Sé el primero en comentar!</p>
                </div>
              ) : (
                comments.map((comment) => {
                  const canEdit = user?.id === comment.userId;
                  const isEditing = editingCommentId === comment.id;
                  const isOwner = user?.id === comment.userId;
                  
                  return (
                    <div key={comment.id} className="flex space-x-3 group">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage src={comment.userAvatar} alt={comment.userName} />
                        <AvatarFallback className="bg-gray-200 dark:bg-gray-600">
                          <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            {isEditing ? (
                              <div className="space-y-2">
                                <Input
                                  value={editContent}
                                  onChange={(e) => setEditContent(e.target.value)}
                                  className="text-sm"
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onTouchMove={(e) => e.stopPropagation()}
                                  onTouchEnd={(e) => e.stopPropagation()}
                                />
                                <div className="flex space-x-2">
                                  <Button size="sm" onClick={handleSaveEdit} className="bg-red-600 hover:bg-red-700 text-white">
                                    Guardar
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                                    Cancelar
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <p className="text-sm">
                                  <span className="font-semibold text-gray-900 dark:text-gray-100">{comment.userName}</span>
                                  {isOwner && <span className="ml-1 text-xs text-red-500">• by author</span>}
                                  <span className="ml-2 text-gray-700 dark:text-gray-300">{comment.content}</span>
                                </p>
                                <div className="flex items-center space-x-4 mt-2">
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { 
                                      addSuffix: false, 
                                      locale: es 
                                    }).replace('aproximadamente ', '').replace(' minutos', 'min').replace(' horas', 'h').replace(' días', 'd').replace(' semanas', 'sem') : 'ahora'}
                                  </span>
                                  <button 
                                    onClick={() => handleReply(comment.id, comment.userName)}
                                    className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                                  >
                                    Responder
                                  </button>
                                </div>
                                
                                {/* Show/Hide Replies Button */}
                                {(comment.repliesCount || 0) > 0 && (
                                  <button 
                                    onClick={() => toggleReplies(comment.id)}
                                    className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mt-1"
                                  >
                                    {showReplies.has(comment.id) 
                                      ? `Ocultar respuestas` 
                                      : `Ver ${comment.repliesCount} ${comment.repliesCount === 1 ? 'respuesta' : 'respuestas'}`
                                    }
                                  </button>
                                )}
                                
                                {/* Replies Thread */}
                                {showReplies.has(comment.id) && comment.replies && (
                                  <div className="mt-3 space-y-3 pl-6 border-l-2 border-gray-200 dark:border-gray-600">
                                    {comment.replies.map((reply) => (
                                      <div key={reply.id} className="flex space-x-2">
                                        <Avatar className="w-6 h-6 flex-shrink-0">
                                          <AvatarImage src={reply.userAvatar} alt={reply.userName} />
                                          <AvatarFallback className="bg-gray-200 dark:bg-gray-600 text-xs">
                                            <User className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                                          </AvatarFallback>
                                        </Avatar>
                                        
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm">
                                            <span className="font-semibold text-gray-900 dark:text-gray-100">{reply.userName}</span>
                                            <span className="ml-2 text-gray-700 dark:text-gray-300">{reply.content}</span>
                                          </p>
                                          <div className="flex items-center space-x-3 mt-1">
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                              {reply.createdAt ? formatDistanceToNow(new Date(reply.createdAt), { 
                                                addSuffix: false, 
                                                locale: es 
                                              }).replace('aproximadamente ', '').replace(' minutos', 'min').replace(' horas', 'h').replace(' días', 'd').replace(' semanas', 'sem') : 'ahora'}
                                            </span>
                                          </div>
                                        </div>
                                        
                                        <div className="flex items-center space-x-1">
                                          <button 
                                            onClick={() => handleLikeComment(reply.id)}
                                            className={`p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-all ${
                                              reply.isLiked ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'
                                            }`}
                                          >
                                            <Heart className={`w-3 h-3 ${reply.isLiked ? 'fill-red-500' : ''}`} />
                                          </button>
                                          {(reply.likesCount || 0) > 0 && (
                                            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                              {reply.likesCount}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                          
                          {!isEditing && (
                            <div className="flex items-center space-x-1 ml-2">
                              <div className="flex items-center space-x-1">
                                <button 
                                  onClick={() => handleLikeComment(comment.id)}
                                  className={`p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-all ${
                                    comment.isLiked ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'
                                  }`}
                                >
                                  <Heart className={`w-4 h-4 ${comment.isLiked ? 'fill-red-500' : ''}`} />
                                </button>
                                {(comment.likesCount || 0) > 0 && (
                                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                    {comment.likesCount}
                                  </span>
                                )}
                              </div>
                              
                              {canEdit && (
                                <div className="relative">
                                  <button
                                    onClick={() => setShowOptionsFor(showOptionsFor === comment.id ? null : comment.id)}
                                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <MoreHorizontal className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                  </button>
                                  
                                  {showOptionsFor === comment.id && (
                                    <div className="absolute right-0 top-8 bg-white dark:bg-gray-800 border dark:border-gray-600 rounded-lg shadow-lg py-1 z-50">
                                      <button
                                        onClick={() => handleEditComment(comment)}
                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                                      >
                                        Editar
                                      </button>
                                      <button
                                        onClick={() => handleDeleteComment(comment.id)}
                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500"
                                      >
                                        Eliminar
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        
                        {/* Reply Form */}
                        {replyingTo === comment.id && (
                          <div className="mt-3 ml-11">
                            <form onSubmit={handleSubmitReply} className="flex space-x-2">
                              <Input
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                placeholder={`Responder a ${comment.userName}...`}
                                className="flex-1 text-sm"
                                onTouchStart={(e) => e.stopPropagation()}
                                onTouchMove={(e) => e.stopPropagation()}
                                onTouchEnd={(e) => e.stopPropagation()}
                                autoFocus
                              />
                              <Button 
                                type="submit" 
                                size="sm"
                                className="bg-red-600 hover:bg-red-700 text-white"
                                disabled={!replyContent.trim() || isSubmittingReply}
                              >
                                {isSubmittingReply ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                  <Reply className="w-4 h-4" />
                                )}
                              </Button>
                              <Button 
                                type="button" 
                                size="sm" 
                                variant="outline"
                                onClick={handleCancelReply}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </form>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>

          {/* Emoji Bar */}
          <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-600">
            <div className="flex space-x-3 overflow-x-auto">
              {["❤️", "🙌", "🔥", "👏", "😮", "😍", "😢", "😂"].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setNewComment(prev => prev + emoji)}
                  className="text-2xl hover:scale-110 transition-transform flex-shrink-0 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full p-1"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Comment Input */}
          {user && (
            <div 
              className="p-4 border-t border-gray-200 dark:border-gray-600"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
            >
              <form 
                onSubmit={handleSubmit} 
                className="flex space-x-3 items-center"
                onTouchStart={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
              >
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
                  <AvatarFallback className="bg-gray-200 dark:bg-gray-600">
                    <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 flex items-center space-x-2">
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Agregar un comentario..."
                    className="flex-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                    disabled={isSubmitting}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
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
                    className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                  >
                    <span className="text-sm">GIF</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
      
      {/* Loading Overlay */}
      <LoadingOverlay
        isVisible={actionLoader.isVisible}
        message={actionLoader.message}
        status={actionLoader.status}
        onClose={actionLoader.hide}
      />
    </div>
  );
}