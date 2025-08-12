import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, MessageCircle, Play } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import PostCard from "@/components/post-card";

interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userRole: "barbero" | "duenno";
  businessName?: string;
  content: string;
  imageUrls?: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  createdAt: Date;
}

interface MyFeedGridProps {
  userId?: string; // If provided, shows posts from that user, otherwise current user
}

export default function MyFeedGrid({ userId }: MyFeedGridProps) {
  const { user } = useAuth();
  const [selectedPostIndex, setSelectedPostIndex] = useState<number | null>(null);
  const [showPostDialog, setShowPostDialog] = useState(false);

  const targetUserId = userId || user?.id;

  // Fetch user's posts - using userId parameter instead of barberId
  const { data: postsData, isLoading } = useQuery<{ posts: Post[] }>({
    queryKey: ["/api/posts", targetUserId ? `?userId=${targetUserId}` : ""],
    enabled: !!targetUserId,
  });

  const posts = postsData?.posts || [];

  const handlePostClick = (index: number) => {
    setSelectedPostIndex(index);
    setShowPostDialog(true);
  };

  const handleNextPost = () => {
    if (selectedPostIndex !== null && selectedPostIndex < posts.length - 1) {
      setSelectedPostIndex(selectedPostIndex + 1);
    }
  };

  const handlePrevPost = () => {
    if (selectedPostIndex !== null && selectedPostIndex > 0) {
      setSelectedPostIndex(selectedPostIndex - 1);
    }
  };

  const handlePostInteraction = () => {
    // This will be called when user likes/comments on a post
    // We can add logic here to refresh the posts if needed
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square bg-white/5 rounded-lg animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Heart className="w-8 h-8 text-white/50" />
        </div>
        <p className="text-white/70">
          {userId ? "Este usuario no ha publicado nada aún" : "Aún no has publicado nada"}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1">
        {posts.map((post, index) => (
          <div
            key={post.id}
            onClick={() => handlePostClick(index)}
            className="aspect-square relative cursor-pointer group overflow-hidden rounded-lg"
          >
            {post.imageUrls && post.imageUrls.length > 0 ? (
              <img
                src={post.imageUrls[0]}
                alt="Post"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                <p className="text-white text-xs font-medium text-center p-2 line-clamp-3">
                  {post.content}
                </p>
              </div>
            )}
            
            {/* Multiple images indicator */}
            {post.imageUrls && post.imageUrls.length > 1 && (
              <div className="absolute top-2 right-2">
                <div className="w-5 h-5 bg-black/50 rounded-full flex items-center justify-center">
                  <Play className="w-3 h-3 text-white fill-white" />
                </div>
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

      {/* Post Detail Dialog */}
      <Dialog open={showPostDialog} onOpenChange={setShowPostDialog}>
        <DialogContent className="max-w-md w-full p-0 bg-black border-white/10 max-h-[90vh] overflow-hidden">
          <DialogTitle className="sr-only">
            Post de {selectedPostIndex !== null ? posts[selectedPostIndex]?.userName : ''}
          </DialogTitle>
          
          <div className="relative h-full">
            {/* Navigation arrows */}
            {selectedPostIndex !== null && posts.length > 1 && (
              <>
                {selectedPostIndex > 0 && (
                  <button
                    onClick={handlePrevPost}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                  >
                    ←
                  </button>
                )}
                {selectedPostIndex < posts.length - 1 && (
                  <button
                    onClick={handleNextPost}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                  >
                    →
                  </button>
                )}
              </>
            )}

            {/* Post indicator */}
            {selectedPostIndex !== null && posts.length > 1 && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-black/50 rounded-full px-3 py-1 text-white text-sm">
                {selectedPostIndex + 1} / {posts.length}
              </div>
            )}

            {/* Post content */}
            <div className="overflow-y-auto max-h-[90vh]">
              {selectedPostIndex !== null && (
                <PostCard
                  post={posts[selectedPostIndex]}
                  onLike={handlePostInteraction}
                  onComment={handlePostInteraction}
                  onShare={handlePostInteraction}
                />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}