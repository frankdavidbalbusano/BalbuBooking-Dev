import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  MessageCircle, 
  Edit, 
  Trash2, 
  Plus,
  MoreHorizontal
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface Post {
  id: string;
  userId: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  user: {
    id: string;
    nombre: string;
    profileImageUrl?: string;
    rol: string;
  };
}

interface PostsGridProps {
  userId?: string;
  maxPosts?: number | null;
  showCreateButton?: boolean;
  onCreatePost?: () => void;
  gridCols?: number;
}

export default function PostsGrid({ 
  userId, 
  maxPosts = 9, 
  showCreateButton = true,
  onCreatePost,
  gridCols = 3
}: PostsGridProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Fetch posts
  const { data: postsResponse, isLoading } = useQuery({
    queryKey: ["/api/posts"],
    enabled: true
  });

  // Extract posts array from response - handle both array and object response formats
  const allPosts: Post[] = Array.isArray(postsResponse) ? postsResponse : ((postsResponse as any)?.posts || []);

  // Filter posts by user if userId provided, otherwise show current user's posts
  const targetUserId = userId || user?.id;
  const userPosts = allPosts.filter((post: Post) => post.userId === targetUserId);

  // Limit posts if maxPosts is specified
  const displayPosts = maxPosts ? userPosts.slice(0, maxPosts) : userPosts;

  // Delete post mutation
  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest("DELETE", `/api/posts/${postId}`, {});
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setShowDeleteDialog(false);
      setShowPostModal(false);
      setSelectedPost(null);
      toast({
        title: "Post eliminado",
        description: "Tu publicación ha sido eliminada exitosamente",
      });
    }
  });

  const handlePostClick = (post: Post) => {
    setSelectedPost(post);
    setShowPostModal(true);
  };

  const handleDeletePost = () => {
    if (selectedPost && selectedPost.id && typeof selectedPost.id === 'string') {
      deletePostMutation.mutate(selectedPost.id);
    } else {
      console.error('❌ Invalid selectedPost.id:', selectedPost);
      toast({
        title: "Error",
        description: "ID del post inválido",
        variant: "destructive",
      });
    }
  };

  const handleCreatePost = () => {
    if (onCreatePost) {
      onCreatePost();
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-square bg-white/5 animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Header */}


        {/* Posts Grid */}
        {displayPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No tienes publicaciones aún</p>
              <p className="text-sm mt-2">Comparte tu trabajo y conecta con clientes</p>
            </div>
            {showCreateButton && (
              <Button
                onClick={handleCreatePost}
                className="bg-red-600 hover:bg-red-700 text-white mt-4"
              >
                <Plus className="w-4 h-4 mr-2" />
                Crear tu primera publicación
              </Button>
            )}
          </div>
        ) : (
          <div className={`grid grid-cols-${gridCols} gap-1`}>
            {displayPosts.map((post: Post) => (
              <div
                key={post.id}
                onClick={() => handlePostClick(post)}
                className="aspect-square relative cursor-pointer group overflow-hidden rounded-lg"
              >
                {post.imageUrl ? (
                  <img
                    src={post.imageUrl}
                    alt="Post"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-red-500 to-purple-600 flex items-center justify-center">
                    <p className="text-white text-xs font-medium text-center p-2 line-clamp-3">
                      {post.content}
                    </p>
                  </div>
                )}
                
                {/* Hover overlay with stats */}
                <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                  <div className="flex items-center space-x-4 text-white">
                    <div className="flex items-center space-x-1">
                      <Heart className="w-5 h-5 fill-current" />
                      <span className="font-medium">{post.likesCount}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageCircle className="w-5 h-5 fill-current" />
                      <span className="font-medium">{post.commentsCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Detail Modal */}
      <Dialog open={showPostModal} onOpenChange={setShowPostModal}>
        <DialogContent className="max-w-lg bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white">Detalles de la publicación</DialogTitle>
          </DialogHeader>
          
          {selectedPost && (
            <div className="space-y-4">
              {/* User info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={selectedPost.user.profileImageUrl} />
                    <AvatarFallback className="bg-red-600 text-white">
                      {selectedPost.user.nombre?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-white">{selectedPost.user.nombre}</p>
                    <p className="text-sm text-gray-400">
                      {formatDistanceToNow(new Date(selectedPost.createdAt), { 
                        addSuffix: true, 
                        locale: es 
                      })}
                    </p>
                  </div>
                </div>
                
                {selectedPost.userId === user?.id && (
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-blue-400 border-blue-400 hover:bg-blue-400 hover:text-white"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-400 border-red-400 hover:bg-red-400 hover:text-white"
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Post image */}
              {selectedPost.imageUrl && (
                <div className="rounded-lg overflow-hidden">
                  <img
                    src={selectedPost.imageUrl}
                    alt="Post"
                    className="w-full h-64 object-cover"
                  />
                </div>
              )}

              {/* Post content */}
              <div className="text-white">
                <p>{selectedPost.content}</p>
              </div>

              {/* Post stats */}
              <div className="flex items-center space-x-6 pt-4 border-t border-gray-800">
                <div className="flex items-center space-x-2 text-gray-400">
                  <Heart className="w-5 h-5" />
                  <span>{selectedPost.likesCount} likes</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-400">
                  <MessageCircle className="w-5 h-5" />
                  <span>{selectedPost.commentsCount} comentarios</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-sm bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white">Eliminar publicación</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-gray-400">
              ¿Estás seguro de que quieres eliminar esta publicación? Esta acción no se puede deshacer.
            </p>
            
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteDialog(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleDeletePost}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                disabled={deletePostMutation.isPending}
              >
                {deletePostMutation.isPending ? "Eliminando..." : "Eliminar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}