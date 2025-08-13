import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useActionLoader } from "@/hooks/useActionLoader";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import LoadingOverlay from "@/components/loading-overlay";
import { 
  Heart, 
  MessageCircle, 
  Share, 
  MoreHorizontal,
  User,
  EyeOff,
  Flag,
  UserX,
  UserMinus,
  X,
  Edit,
  Trash2,
  Undo2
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
  const actionLoader = useActionLoader();
  const [imagesLoaded, setImagesLoaded] = useState<boolean[]>([]);
  const [showOptionsModal, setShowOptionsModal] = useState(false);

  const isOwnPost = user?.id === post.userId;
  const canFollow = user && !isOwnPost && (post.userRole === "barbero" || post.userRole === "duenno");

  // Check if user is blocked or restricted
  const { data: blockedUsers } = useQuery<any[]>({
    queryKey: ["/api/moderation/blocks"],
    enabled: !!user?.id && !isOwnPost,
  });

  const { data: restrictedUsers } = useQuery<any[]>({
    queryKey: ["/api/moderation/restrictions"],
    enabled: !!user?.id && !isOwnPost,
  });

  const isUserBlocked = blockedUsers?.some(blocked => blocked.id === post.userId) || false;
  const isUserRestricted = restrictedUsers?.some(restricted => restricted.id === post.userId) || false;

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
      await apiRequest("POST", `/api/posts/${post.id}/hide`, {});
      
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
    // Report post functionality - NEW MODERATION API
    setShowOptionsModal(false);
    
    try {
      await apiRequest("POST", `/api/moderation/reports`, {
        targetType: "POST",
        targetId: post.id,
        reportedUserId: post.userId,
        reason: "Contenido inapropiado",
        description: "Post reportado desde el feed"
      });
      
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
    // Block user functionality - NEW MODERATION API
    setShowOptionsModal(false);
    
    if (!window.confirm("¿Estás seguro de que quieres bloquear a este usuario? No verás más sus publicaciones.")) {
      return;
    }
    
    try {
      await apiRequest("POST", `/api/moderation/blocks`, {
        blockedId: post.userId
      });
      
      toast({
        title: "Usuario bloqueado",
        description: "Ya no verás las publicaciones de este usuario",
        variant: "default",
      });
      
      // Immediate UI update - remove posts from this user
      queryClient.setQueryData(["/api/posts"], (oldData: any) => {
        if (!oldData?.posts) return oldData;
        return {
          ...oldData,
          posts: oldData.posts.filter((p: any) => p.userId !== post.userId)
        };
      });
      
      // Invalidate all moderation queries
      queryClient.invalidateQueries({ queryKey: ["/api/moderation/blocks"] });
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

  const handleRestrictUser = async () => {
    // Restrict user functionality - NEW MODERATION FEATURE
    setShowOptionsModal(false);
    
    if (!window.confirm("¿Quieres restringir a este usuario? Sus comentarios requerirán tu aprobación.")) {
      return;
    }
    
    try {
      await apiRequest("POST", `/api/moderation/restrictions`, {
        restrictedId: post.userId
      });
      
      toast({
        title: "Usuario restringido",
        description: "Los comentarios de este usuario requerirán tu aprobación",
        variant: "default",
      });
      
      // Invalidate moderation queries
      queryClient.invalidateQueries({ queryKey: ["/api/moderation/restrictions"] });
      
    } catch (error) {
      console.error("Error restricting user:", error);
      toast({
        title: "Error",
        description: "No se pudo restringir el usuario",
        variant: "destructive",
      });
    }
  };

  const handleDeletePost = async () => {
    setShowOptionsModal(false);
    
    if (!window.confirm("¿Estás seguro de que quieres eliminar este post? Esta acción no se puede deshacer.")) {
      return;
    }
    
    const result = await actionLoader.executeAction(
      async () => {
        await apiRequest("DELETE", `/api/posts/${post.id}`, {});
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      },
      {
        loading: "Eliminando post...",
        success: "Post eliminado exitosamente",
        error: "Error al eliminar el post"
      }
    );
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to user profile when clicking on avatar or name
    setLocation(`/user/${post.userId}`);
  };

  const handlePostClick = () => {
    // Make the whole post clickable for future post detail view
    // For now, this could expand the post or show more details
    console.log("Post clicked:", post.id);
  };

  return (
    <div className="instagram-post-card cursor-pointer overflow-hidden relative" onClick={handlePostClick}>
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 pb-3">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12 premium-avatar cursor-pointer" onClick={handleProfileClick}>
              {post.userAvatar ? (
                <AvatarImage src={post.userAvatar} alt={post.userName} className="object-cover" />
              ) : null}
              <AvatarFallback className="bg-muted">
                <User className="w-5 h-5 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-2">
                <h3 
                  className="font-semibold text-foreground text-base cursor-pointer hover:text-primary transition-colors" 
                  onClick={handleProfileClick}
                >
                  {post.userName}
                </h3>
                {/* Follow Button - Only show for clients viewing barber/owner posts */}
                {canFollow && !isOwnPost && onFollow && (
                  <Button
                    variant={isFollowing ? "secondary" : "default"}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFollow(post.userId);
                    }}
                    className="ml-2 h-6 px-3 text-xs"
                  >
                    {isFollowing ? "Siguiendo" : "Seguir"}
                  </Button>
                )}
              </div>
              {post.businessName && (
                <p className="text-sm text-muted-foreground">{post.businessName}</p>
              )}
              <p className="text-sm text-muted-foreground">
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
                className="w-8 h-8 p-0 text-muted-foreground hover:text-foreground premium-button"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent 
              className="w-80 p-0 premium-post-card border-border"
              style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'auto',
                zIndex: 50
              }}
            >
              <DialogTitle className="sr-only">Opciones del Post</DialogTitle>
              <div className="p-6 pt-[21px] pb-[21px]">
                <div className="text-center mb-6">
                  <h3 className="text-[20px] text-[#ffffff] font-medium">Opciones del Post</h3>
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
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                      >
                        <Edit className="w-5 h-5 text-primary" />
                        <span className="text-primary font-medium">Editar Post</span>
                      </button>
                      
                      {/* Delete Post - Only for post owner */}
                      <button
                        onClick={handleDeletePost}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                      >
                        <Trash2 className="w-5 h-5 text-destructive" />
                        <span className="text-destructive font-medium">Eliminar Post</span>
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Hide Post */}
                      <button
                        onClick={handleHidePost}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                      >
                        <EyeOff className="w-5 h-5 text-muted-foreground" />
                        <span className="text-foreground font-medium">Ocultar Post</span>
                      </button>
                      
                      {/* Report Post */}
                      <button
                        onClick={handleReportPost}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                      >
                        <Flag className="w-5 h-5 text-warning" />
                        <span className="text-warning font-medium">Reportar Post</span>
                      </button>
                      
                      {/* Restrict/Unrestrict User - NEW MODERATION FEATURE */}
                      {isUserRestricted ? (
                        <button
                          onClick={async () => {
                            setShowOptionsModal(false);
                            try {
                              await apiRequest("DELETE", `/api/moderation/restrictions/${post.userId}`, {});
                              toast({
                                title: "Usuario sin restricciones",
                                description: `${post.userName} ya no está restringido`,
                                variant: "default",
                              });
                              queryClient.invalidateQueries({ queryKey: ["/api/moderation/restrictions"] });
                            } catch (error) {
                              toast({
                                title: "Error",
                                description: "No se pudo quitar la restricción",
                                variant: "destructive",
                              });
                            }
                          }}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                        >
                          <Undo2 className="w-5 h-5 text-green-500" />
                          <span className="text-green-500 font-medium">Quitar restricción a {post.userName}</span>
                        </button>
                      ) : (
                        <button
                          onClick={handleRestrictUser}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                        >
                          <UserMinus className="w-5 h-5 text-warning" />
                          <span className="text-warning font-medium">Restringir {post.userName}</span>
                        </button>
                      )}
                      
                      {/* Block/Unblock User */}
                      {isUserBlocked ? (
                        <button
                          onClick={async () => {
                            setShowOptionsModal(false);
                            try {
                              await apiRequest("DELETE", `/api/moderation/blocks/${post.userId}`, {});
                              toast({
                                title: "Usuario desbloqueado",
                                description: `${post.userName} ya no está bloqueado`,
                                variant: "default",
                              });
                              queryClient.invalidateQueries({ queryKey: ["/api/moderation/blocks"] });
                              queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
                            } catch (error) {
                              toast({
                                title: "Error",
                                description: "No se pudo desbloquear el usuario",
                                variant: "destructive",
                              });
                            }
                          }}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                        >
                          <Undo2 className="w-5 h-5 text-green-500" />
                          <span className="text-green-500 font-medium">Desbloquear {post.userName}</span>
                        </button>
                      ) : (
                        <button
                          onClick={handleBlockUser}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button"
                        >
                          <UserX className="w-5 h-5 text-destructive" />
                          <span className="text-destructive font-medium">Bloquear {post.userName}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
                
                {/* Cancel Button */}
                <div className="mt-6 border-t border-border pt-[7px] pb-[7px]">
                  <button
                    onClick={() => setShowOptionsModal(false)}
                    className="w-full py-3 text-center text-muted-foreground font-medium hover:bg-muted rounded-xl transition-colors premium-button pt-[3px] pb-[3px]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Content */}
        <div className="px-4 pb-3">
          <p className="text-base leading-relaxed text-[#ffffff]">{post.content}</p>
        </div>

        {/* Images - Full Width to Card Edges */}
        {displayImages.length > 0 && (
          <div className="">
            <div className={`${
              displayImages.length === 1 
                ? 'grid grid-cols-1' 
                : displayImages.length === 2 
                ? 'grid grid-cols-2' 
                : 'grid grid-cols-2'
            }`}>
              {displayImages.map((imageUrl, index) => (
                <div 
                  key={index} 
                  className={`relative aspect-square bg-muted ${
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
        <div className="px-4 py-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <button
                onClick={handleLike}
                className="flex items-center space-x-2 premium-button text-muted-foreground hover:text-red-500"
              >
                <Heart
                  className={`w-6 h-6 transition-all duration-300 ${
                    post.isLiked 
                      ? "fill-red-500 text-red-500" 
                      : "hover:scale-110"
                  }`}
                />
                <span className={`text-sm font-medium transition-colors ${
                  post.isLiked ? "text-red-500" : "text-muted-foreground"
                }`}>
                  {post.likesCount}
                </span>
              </button>
              
              <button
                onClick={handleComment}
                className="flex items-center space-x-2 premium-button text-muted-foreground hover:text-blue-500"
              >
                <MessageCircle className="w-6 h-6 hover:scale-110 transition-all duration-300" />
                <span className="text-sm font-medium">{post.commentsCount}</span>
              </button>
              
              <button
                onClick={handleShare}
                className="flex items-center space-x-2 premium-button text-muted-foreground hover:text-green-500"
              >
                <Share className="w-6 h-6 hover:scale-110 transition-all duration-300" />
                <span className="text-sm font-medium">{post.sharesCount}</span>
              </button>
            </div>
            

          </div>
        </div>
      </CardContent>
      
      {/* Follow button in bottom right corner */}
      {!isOwnPost && canFollow && (
        <div className="absolute bottom-4 right-4 z-10">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              handleFollow();
            }}
            variant={isFollowing ? "secondary" : "default"}
            size="sm"
            className={`
              rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 shadow-lg
              ${isFollowing 
                ? "bg-white/90 text-gray-800 border border-gray-300 hover:bg-white" 
                : "bg-red-600 text-white hover:bg-red-700"
              }
            `}
          >
            {isFollowing ? "Siguiendo" : "Seguir"}
          </Button>
        </div>
      )}
      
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