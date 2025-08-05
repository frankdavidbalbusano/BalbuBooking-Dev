import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share, MoreHorizontal, UserPlus } from "lucide-react";

interface PostCardProps {
  authorName: string;
  authorRole: "barber" | "shop_owner" | string;
  timeAgo: string;
  location?: string;
  content: string;
  hashtags?: string[];
  imageUrl?: string;
  likes: number;
  comments: number;
  shares: number;
  isFollowing?: boolean;
  showInteractions?: boolean;
  onFollow?: () => void;
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
}

export default function PostCard({
  authorName,
  authorRole,
  timeAgo,
  location,
  content,
  hashtags = [],
  imageUrl,
  likes,
  comments,
  shares,
  isFollowing = false,
  showInteractions = true,
  onFollow,
  onLike,
  onComment,
  onShare,
}: PostCardProps) {
  const profileImageUrl = `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100`;
  const defaultImageUrl = `https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img 
            src={profileImageUrl} 
            alt={`${authorName} profile`} 
            className="w-12 h-12 rounded-full object-cover" 
          />
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-900">{authorName}</span>
              <Badge 
                variant={authorRole === "shop_owner" ? "destructive" : "default"}
                className={authorRole === "shop_owner" ? "badge-shop-owner" : "badge-barber"}
              >
                {authorRole === "shop_owner" ? "Shop Owner" : "Barber"}
              </Badge>
            </div>
            <div className="text-xs text-gray-500">
              {timeAgo}
              {location && (
                <>
                  {" • "}
                  <span className="inline-flex items-center">
                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    {location}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </div>

      {/* Post Content */}
      <div className="px-4 pb-4">
        <p className="text-gray-900 mb-3">{content}</p>
        {hashtags.length > 0 && (
          <div className="text-primary text-sm space-x-2">
            {hashtags.map((tag, index) => (
              <span key={index}>#{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Post Image */}
      {imageUrl && (
        <img 
          src={imageUrl || defaultImageUrl} 
          alt="Post content" 
          className="w-full h-64 object-cover" 
        />
      )}

      {/* Post Actions */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Button variant="ghost" size="sm" onClick={onLike} className="flex items-center space-x-2 text-gray-600 hover:text-red-500">
            <Heart className="w-4 h-4" />
            <span>{likes}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onComment} className="flex items-center space-x-2 text-gray-600">
            <MessageCircle className="w-4 h-4" />
            <span>{comments}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onShare} className="flex items-center space-x-2 text-gray-600">
            <Share className="w-4 h-4" />
            <span>{shares}</span>
          </Button>
        </div>
        {!isFollowing && (
          <Button onClick={onFollow} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
            <UserPlus className="w-4 h-4 mr-2" />
            Follow
          </Button>
        )}
      </div>
    </div>
  );
}
