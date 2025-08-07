import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { 
  Heart, 
  MessageCircle, 
  Share, 
  MoreHorizontal,
  User,
  EyeOff,
  Flag,
  UserX,
  X,
  Edit,
  Trash2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userRole: "barbero" | "duenno";
  businessName?: string;
  content: string;
  imageUrls?: string[]; // Changed to array with max 3 images
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  createdAt: Date;
}

interface PostCardProps {
  post: Post;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onFollow?: (userId: string) => void;
  isFollowing?: boolean;
}

export default function PostCard({ 
  post, 
  onLike, 
  onComment, 
  onShare, 
  onFollow,
  isFollowing = false 
}: PostCardProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [imagesLoaded, setImagesLoaded] = useState<boolean[]>([]);
  const [showOptionsModal, setShowOptionsModal] = useState(false);

  const isOwnPost = user?.id === post.userId;
  const canFollow = user?.rol === "cliente" && post.userRole !== "cliente";

  // Limit images to maximum 3
  const displayImages = post.imageUrls?.slice(0, 3) || [];

  const handleLike = () => {
    onLike(post.id);
  };

  const handleComment = () => {
    onComment(post.id);
  };

  const handleShare = () => {
    onShare(post.id);
  };

  const handleFollow = () => {
    if (onFollow && !isOwnPost) {
      onFollow(post.userId);
    }
  };

  const handleHidePost = async () => {
    // Hide post functionality - complies with Apple's content management policies
    setShowOptionsModal(false);
    
    try {
      await apiRequest("POST", `/api/posts/${post.id}/hide`);
      
      toast({
        title: "Post ocultado",
        description: "Este post ha sido ocultado de tu feed",
        variant: "default",
      });
      
      // Invalidate posts query to refresh the feed
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      
    } catch (error) {
      console.error("Error hiding post:", error);
      toast({
        title: "Error",
        description: "No se pudo ocultar el post",
        variant: "destructive",
      });
    }
  };

  const handleReportPost = async () => {
    // Report post functionality - required by Apple's community guidelines
    setShowOptionsModal(false);
    
    try {
      await apiRequest("POST", `/api/posts/${post.id}/report`);
      
      toast({
        title: "Post reportado",
        description: "Hemos recibido tu reporte y lo revisaremos pronto",
        variant: "default",
      });
      
    } catch (error) {
      console.error("Error reporting post:", error);
      toast({
        title: "Error",
        description: "No se pudo reportar el post",
        variant: "destructive",
      });
    }
  };

  const handleBlockUser = async () => {
    // Block user functionality - essential for user safety per Apple guidelines
    setShowOptionsModal(false);
    
    if (!window.confirm("¿Estás seguro de que quieres bloquear a este usuario? No verás más sus publicaciones.")) {
      return;
    }
    
    try {
      await apiRequest("POST", `/api/users/${post.userId}/block`);
      
      toast({
        title: "Usuario bloqueado",
        description: "Ya no verás las publicaciones de este usuario",
        variant: "default",
      });
      
      // Invalidate posts query to refresh the feed
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      
    } catch (error) {
      console.error("Error blocking user:", error);
      toast({
        title: "Error",
        description: "No se pudo bloquear el usuario",
        variant: "destructive",
      });
    }
  };

  const handleDeletePost = async () => {
    setShowOptionsModal(false);
    
    if (!window.confirm("¿Estás seguro de que quieres eliminar este post? Esta acción no se puede deshacer.")) {
      return;
    }
    
    try {
      const response = await apiRequest("DELETE", `/api/posts/${post.id}`);
      
      if (response.ok) {
        toast({
          title: "Post eliminado",
          description: "Tu post ha sido eliminado exitosamente",
          variant: "default",
        });
        
        // Invalidate posts query to refresh the feed
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      }
    } catch (error) {
      console.error("Error deleting post:", error);
      toast({
        title: "Error al eliminar",
        description: "No se pudo eliminar tu post. Intenta de nuevo.",
        variant: "destructive",
      });
    }
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to user profile when clicking on avatar or name
    console.log('🔄 Navigating to user profile:', post.userId);
    setLocation(`/user/${post.userId}`);
  };

  const handlePostClick = () => {
    // Make the whole post clickable for future post detail view
    // For now, this could expand the post or show more details
    console.log("Post clicked:", post.id);
  };

  return (
    <Card className="border-gray-200 bg-white cursor-pointer" onClick={handlePostClick}>
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 pb-3">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10 cursor-pointer hover:opacity-80 transition-opacity border-2 border-blue-400 hover:border-blue-600" onClick={handleProfileClick}>
              {post.userAvatar ? (
                <AvatarImage src={post.userAvatar} alt={post.userName} className="object-cover" />
              ) : null}
              <AvatarFallback className="bg-gray-200">
                <User className="w-5 h-5 text-gray-500" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-2">
                <h3 
                  className="font-semibold text-blue-600 text-sm cursor-pointer hover:text-blue-800 transition-colors underline" 
                  onClick={handleProfileClick}
                >
                  {post.userName}
                </h3>
              </div>
              {post.businessName && (
                <p className="text-xs text-gray-500">{post.businessName}</p>
              )}
              <p className="text-xs text-gray-400">
                {post.createdAt && !isNaN(new Date(post.createdAt).getTime()) 
                  ? formatDistanceToNow(new Date(post.createdAt), { 
                      addSuffix: true, 
                      locale: es 
                    })
                  : 'Hace un momento'
                }
              </p>
            </div>
          </div>
          {/* Options Button */}
          <Dialog open={showOptionsModal} onOpenChange={setShowOptionsModal}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-8 h-8 p-0 text-gray-500 hover:text-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="w-80 p-0 bg-white rounded-2xl">
              <DialogTitle className="sr-only">Post Options</DialogTitle>
              <div className="p-6">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Post Options</h3>
                </div>
                
                <div className="space-y-1">
                  {isOwnPost ? (
                    <>
                      {/* Edit Post - Only for post owner */}
                      <button
                        onClick={() => {
                          setShowOptionsModal(false);
                          setLocation(`/edit-post/${post.id}`);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-5 h-5 text-blue-600" />
                        <span className="text-blue-600 font-medium">Editar Post</span>
                      </button>
                      
                      {/* Delete Post - Only for post owner */}
                      <button
                        onClick={handleDeletePost}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5 text-red-500" />
                        <span className="text-red-500 font-medium">Eliminar Post</span>
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Hide Post */}
                      <button
                        onClick={handleHidePost}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <EyeOff className="w-5 h-5 text-gray-600" />
                        <span className="text-gray-700 font-medium">Hide Post</span>
                      </button>
                      
                      {/* Report Post */}
                      <button
                        onClick={handleReportPost}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <Flag className="w-5 h-5 text-orange-500" />
                        <span className="text-orange-500 font-medium">Report Post</span>
                      </button>
                      
                      {/* Block User */}
                      <button
                        onClick={handleBlockUser}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <UserX className="w-5 h-5 text-red-500" />
                        <span className="text-red-500 font-medium">Block {post.userName}</span>
                      </button>
                    </>
                  )}
                </div>
                
                {/* Cancel Button */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => setShowOptionsModal(false)}
                    className="w-full py-3 text-center text-gray-500 font-medium hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Content */}
        <div className="px-4 pb-3">
          <p className="text-gray-900 text-sm leading-relaxed">{post.content}</p>
        </div>

        {/* Images - Maximum 3 */}
        {displayImages.length > 0 && (
          <div className="px-4 pb-3">
            <div className={`grid gap-2 ${
              displayImages.length === 1 
                ? 'grid-cols-1' 
                : displayImages.length === 2 
                ? 'grid-cols-2' 
                : 'grid-cols-2'
            }`}>
              {displayImages.map((imageUrl, index) => (
                <div 
                  key={index} 
                  className={`relative aspect-square rounded-lg overflow-hidden bg-gray-100 ${
                    displayImages.length === 3 && index === 0 ? 'row-span-2' : ''
                  }`}
                >
                  {!imagesLoaded[index] && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-transparent rounded-full"></div>
                    </div>
                  )}
                  <img 
                    src={imageUrl}
                    alt={`Post content ${index + 1}`}
                    className={`w-full h-full object-cover transition-opacity duration-300 ${
                      imagesLoaded[index] ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => {
                      setImagesLoaded(prev => {
                        const newLoaded = [...prev];
                        newLoaded[index] = true;
                        return newLoaded;
                      });
                    }}
                    onError={(e) => {
                      // If image fails to load, try placeholder
                      const target = e.target as HTMLImageElement;
                      if (!target.src.includes('/api/placeholder/')) {
                        target.src = '/api/placeholder/400/300';
                      }
                    }}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="px-4 py-3 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <button
                onClick={handleLike}
                className="flex items-center space-x-2 transition-colors active:scale-95"
              >
                <Heart
                  className={`w-5 h-5 transition-all duration-200 ${
                    post.isLiked 
                      ? "fill-red-500 text-red-500 scale-110" 
                      : "text-gray-600 hover:text-red-500 hover:scale-105"
                  }`}
                />
                <span className={`text-sm font-medium transition-colors ${
                  post.isLiked ? "text-red-500" : "text-gray-600"
                }`}>
                  {post.likesCount}
                </span>
              </button>
              
              <button
                onClick={handleComment}
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-500 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="text-sm font-medium">{post.commentsCount}</span>
              </button>
              
              <button
                onClick={handleShare}
                className="flex items-center space-x-2 text-gray-600 hover:text-green-500 transition-colors"
              >
                <Share className="w-5 h-5" />
                <span className="text-sm font-medium">{post.sharesCount}</span>
              </button>
            </div>
            
            {/* Follow button moved to actions area */}
            {!isOwnPost && canFollow && (
              <Button
                onClick={handleFollow}
                variant="outline"
                size="sm"
                className={`h-6 px-3 text-xs border rounded-full ${
                  isFollowing 
                    ? "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100" 
                    : "bg-transparent text-blue-600 border-blue-600 hover:bg-blue-50"
                }`}
              >
                {isFollowing ? "Followed" : "Follow"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}