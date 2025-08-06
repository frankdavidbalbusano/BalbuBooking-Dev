import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Grid3X3, 
  Heart, 
  MessageCircle, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye,
  Plus,
  User,
  Settings
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";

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

export default function MyFeedGrid() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const pageTitle = "Mi Feed";
  usePageTitle(pageTitle);

  // Fetch user's posts
  const { data: userPosts = [], isLoading } = useQuery({
    queryKey: ["/api/posts"],
    enabled: !!user?.id
  }) as { data: Post[], isLoading: boolean };

  // Filter posts by current user
  const myPosts = userPosts.filter(post => post.userId === user?.id);

  // Delete post mutation
  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return apiRequest(`/api/posts/${postId}`, {
        method: "DELETE"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setShowDeleteDialog(false);
      setShowPostModal(false);
      setSelectedPost(null);
    }
  });

  const handlePostClick = (post: Post) => {
    setSelectedPost(post);
    setShowPostModal(true);
  };

  const handleDeletePost = (postId: string) => {
    deletePostMutation.mutate(postId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <DynamicHeader title={pageTitle} />
        <div className="pt-16 pb-20">
          <div className="max-w-md mx-auto p-4">
            <div className="grid grid-cols-3 gap-1">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-700 animate-pulse rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DynamicHeader title={pageTitle} />
      
      <div className="pt-16 pb-20">
        <div className="max-w-md mx-auto">
          {/* Header with Create Post Button */}
          <div className="bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Mis Publicaciones</h2>
            <Button
              onClick={() => setLocation("/create-post")}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Crear
            </Button>
          </div>

          {/* Profile Info Header */}
          <div className="bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user?.profileImageUrl} alt={user?.nombre} />
                <AvatarFallback className="bg-gray-200 dark:bg-gray-600">
                  <User className="w-10 h-10 text-gray-400 dark:text-gray-300" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{user?.nombre}</h2>
                <p className="text-gray-600 dark:text-gray-400 capitalize">{user?.rol}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="text-center">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{myPosts.length}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">posts</p>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/edit-profile")}
                className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Posts Grid */}
          <div className="bg-white dark:bg-gray-800">
            {myPosts.length === 0 ? (
              <div className="text-center py-12">
                <Grid3X3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No hay publicaciones</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">Comparte tu primera publicación</p>
                <Button onClick={() => setLocation("/create-post")} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Post
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1 p-1">
                {myPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => handlePostClick(post)}
                    className="aspect-square relative cursor-pointer group overflow-hidden"
                  >
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt="Post"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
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
        </div>
      </div>

      {/* Post Detail Modal */}
      <Dialog open={showPostModal} onOpenChange={setShowPostModal}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-hidden bg-white dark:bg-gray-800">
          {selectedPost && (
            <>
              <DialogHeader className="border-b border-gray-200 dark:border-gray-700 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={selectedPost.user.profileImageUrl} alt={selectedPost.user.nombre} />
                      <AvatarFallback className="bg-gray-200 dark:bg-gray-600">
                        <User className="w-5 h-5" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">{selectedPost.user.nombre}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{formatDate(selectedPost.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setLocation(`/edit-post/${selectedPost.id}`)}
                      className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowDeleteDialog(true)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="overflow-y-auto max-h-96">
                {selectedPost.imageUrl && (
                  <img
                    src={selectedPost.imageUrl}
                    alt="Post"
                    className="w-full h-64 object-cover rounded-lg mb-4"
                  />
                )}
                
                <div className="space-y-4">
                  <p className="text-gray-900 dark:text-gray-100 leading-relaxed">{selectedPost.content}</p>
                  
                  <div className="flex items-center space-x-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-2">
                      <Heart className="w-5 h-5 text-red-500" />
                      <span className="text-gray-700 dark:text-gray-300">{selectedPost.likesCount} likes</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MessageCircle className="w-5 h-5 text-blue-500" />
                      <span className="text-gray-700 dark:text-gray-300">{selectedPost.commentsCount} comentarios</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-sm bg-white dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-gray-100">Eliminar publicación</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-400">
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
                variant="destructive"
                onClick={() => selectedPost && handleDeletePost(selectedPost.id)}
                disabled={deletePostMutation.isPending}
                className="flex-1"
              >
                {deletePostMutation.isPending ? "Eliminando..." : "Eliminar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}