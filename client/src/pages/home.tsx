import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRequired } from "@/hooks/useAuthRequired";
import { useLocation } from "wouter";
import { useWebSocket } from "@/hooks/useWebSocket";
// import PostCard from "@/components/post-card"; // Temporarily disabled due to syntax errors
// import CommentsModal from "@/components/comments-modal"; // Temporarily disabled due to syntax errors
import AuthRequiredModal from "@/components/auth-required-modal";
import { Button } from "@/components/ui/button";
import { Plus, RefreshCw } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";

interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userRole: "cliente" | "barbero" | "duenno";
  businessName?: string;
  content: string;
  imageUrls?: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  createdAt: Date;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"todos" | "siguiendo">("todos");
  const { isAuthenticated, user } = useAuth();
  const { requireAuth, showAuthModal, closeAuthModal } = useAuthRequired();
  const [, setLocation] = useLocation();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const touchStartY = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  usePageTitle("Home", "");

  // Initialize WebSocket for real-time updates
  useWebSocket();

  // Fetch all posts
  const { data: allPosts = [], isLoading: isLoadingAll, refetch: refetchAll } = useQuery({
    queryKey: ["/api/posts"],
    enabled: true
  }) as { data: Post[], isLoading: boolean, refetch: () => void };

  // Fetch following posts (only if authenticated)
  const { data: followingPosts = [], isLoading: isLoadingFollowing, refetch: refetchFollowing } = useQuery({
    queryKey: ["/api/posts/following"],
    enabled: isAuthenticated && activeTab === "siguiendo"
  }) as { data: Post[], isLoading: boolean, refetch: () => void };

  // Get current posts based on active tab
  const currentPosts = activeTab === "todos" ? allPosts : followingPosts;
  const isLoading = activeTab === "todos" ? isLoadingAll : isLoadingFollowing;

  // Fetch following users for follow button state
  const { data: followingUsers = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id
  }) as { data: any[] };

  // Handle like functionality
  const handleLike = async (postId: string) => {
    if (!requireAuth("You need to be logged in to like posts")) return;

    try {
      await apiRequest("/api/posts/" + postId + "/like", { method: "POST" });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts/following"] });
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  // Handle comment functionality
  const handleComment = (post: Post) => {
    if (!requireAuth("You need to be logged in to comment")) return;
    setSelectedPost(post);
  };

  // Handle follow functionality
  const handleFollow = async (userId: string) => {
    if (!requireAuth("You need to be logged in to follow users")) return;

    try {
      await apiRequest(`/api/users/${userId}/follow`, { method: "POST" });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  // Check if user is following someone
  const isFollowing = (userId: string) => {
    return followingUsers.some(following => following.id === userId);
  };

  // Handle pull to refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (activeTab === "todos") {
        await refetchAll();
      } else {
        await refetchFollowing();
      }
    } catch (error) {
      console.error("Error refreshing:", error);
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
      setIsPulling(false);
    }
  };

  // Touch handlers for pull to refresh
  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollContainerRef.current?.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isPulling && !isRefreshing) {
      const currentY = e.touches[0].clientY;
      const distance = currentY - touchStartY.current;
      
      if (distance > 0 && scrollContainerRef.current?.scrollTop === 0) {
        e.preventDefault();
        setPullDistance(Math.min(distance, 100));
      }
    }
  };

  const handleTouchEnd = () => {
    if (isPulling) {
      if (pullDistance > 60) {
        handleRefresh();
      } else {
        setPullDistance(0);
        setIsPulling(false);
      }
    }
  };

  return (
    <>
      <DynamicHeader
        title="Home"
        showSearch={true}
        rightContent={
          isAuthenticated && (user?.rol === "barbero" || user?.rol === "duenno") ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/post/create")}
            >
              <Plus className="h-5 w-5" />
            </Button>
          ) : null
        }
      />

      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Tab Navigation */}
        <div className="bg-white border-b sticky top-16 z-40">
          <div className="flex">
            <button
              onClick={() => setActiveTab("todos")}
              className={`flex-1 py-3 text-center font-medium transition-colors ${
                activeTab === "todos"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              All Posts
            </button>
            <button
              onClick={() => setActiveTab("siguiendo")}
              className={`flex-1 py-3 text-center font-medium transition-colors ${
                activeTab === "siguiendo"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Following
            </button>
          </div>
        </div>

        {/* Pull to refresh indicator */}
        {isPulling && (
          <div 
            className="flex justify-center items-center bg-blue-50 transition-all duration-200"
            style={{ height: `${pullDistance}px` }}
          >
            <RefreshCw 
              className={`h-5 w-5 text-blue-600 ${pullDistance > 60 ? 'animate-spin' : ''}`} 
            />
          </div>
        )}

        {/* Posts Container */}
        <div
          ref={scrollContainerRef}
          className="overflow-y-auto"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="container mx-auto px-4 py-4 max-w-2xl">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : currentPosts.length > 0 ? (
              <div className="space-y-4">
                {currentPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={() => handleLike(post.id)}
                    onComment={() => handleComment(post)}
                    onShare={() => {}}
                    onFollow={() => handleFollow(post.userId)}
                    isFollowing={isFollowing(post.userId)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-500 mb-4">
                  {activeTab === "siguiendo" ? (
                    isAuthenticated ? (
                      user ? (
                        "No posts from people you follow yet"
                      ) : (
                        "Loading user data..."
                      )
                    ) : (
                      "Please log in to see posts from people you follow"
                    )
                  ) : (
                    "No posts yet"
                  )}
                </div>
                {!isAuthenticated && (
                  <Button onClick={() => setLocation("/login")}>
                    Join now
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Comments Modal */}
        {selectedPost && (
          <CommentsModal
            post={selectedPost}
            isOpen={!!selectedPost}
            onClose={() => setSelectedPost(null)}
          />
        )}

        {/* Auth Required Modal */}
        <AuthRequiredModal
          isOpen={showAuthModal}
          onClose={closeAuthModal}
        />
      </div>
    </>
  );
}