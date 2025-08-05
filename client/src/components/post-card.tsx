import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
  MessageCircle, 
  Share, 
  MoreHorizontal,
  User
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
  const [imagesLoaded, setImagesLoaded] = useState<boolean[]>([]);

  const isOwnPost = user?.id === post.userId;
  const canFollow = user?.rol === "cliente" || (user?.rol !== "cliente" && post.userRole !== "cliente");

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

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to barber profile when clicking on avatar or name
    setLocation(`/barber-profile/${post.userId}`);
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
            <Avatar className="w-10 h-10 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleProfileClick}>
              <AvatarImage src={post.userAvatar} alt={post.userName} />
              <AvatarFallback className="bg-gray-200">
                <User className="w-5 h-5 text-gray-500" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-2">
                <h3 
                  className="font-semibold text-gray-900 text-sm cursor-pointer hover:text-blue-600 transition-colors" 
                  onClick={handleProfileClick}
                >
                  {post.userName}
                </h3>
              </div>
              {post.businessName && (
                <p className="text-xs text-gray-500">{post.businessName}</p>
              )}
              <p className="text-xs text-gray-400">
                {formatDistanceToNow(post.createdAt, { 
                  addSuffix: true, 
                  locale: es 
                })}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="w-4 h-4 text-gray-400" />
          </Button>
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
                className="flex items-center space-x-2 text-gray-600 hover:text-red-500 transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    post.isLiked ? "fill-red-500 text-red-500" : ""
                  }`}
                />
                <span className="text-sm font-medium">{post.likesCount}</span>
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
                {isFollowing ? "Following" : "Follow"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}