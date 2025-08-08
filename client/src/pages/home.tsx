import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRequired } from "@/hooks/useAuthRequired";
import { useActionLoader } from "@/hooks/useActionLoader";
import { useLocation } from "wouter";
import { useWebSocket } from "@/hooks/useWebSocket";
import PostCard from "@/components/post-card";
import InstagramCommentsPanel from "@/components/instagram-comments-panel";
import AuthRequiredModal from "@/components/auth-required-modal";
import LoadingOverlay from "@/components/loading-overlay";
import { Button } from "@/components/ui/button";
import { Plus, RefreshCw, Loader2 } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";

interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userRole: "barbero" | "duenno";
  businessName?: string;
  content: string;
  imageUrls?: string[]; // Updated to array for multiple images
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
  const [activeTab, setActiveTab] = useState<"feed" | "nearby">("feed");
  const { isAuthenticated, user } = useAuth();
  const { requireAuth, showAuthModal, closeAuthModal } = useAuthRequired();
  const [, setLocation] = useLocation();
  const { isConnected } = useWebSocket(); // Initialize WebSocket connection
  const actionLoader = useActionLoader();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number>(0);
  const isPulling = useRef<boolean>(false);
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set());
  const followingInitialized = useRef(false);
  const pageTitle = usePageTitle();

  // Replace with infinite query for pagination
  const {
    data: postsData,
    isLoading: isLoadingPosts,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery({
    queryKey: ["/api/posts"],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await fetch(`/api/posts?page=${pageParam}&limit=10`, {
        headers: {
          'X-Session-Id': localStorage.getItem('sessionId') || ''
        }
      });
      if (!response.ok) throw new Error('Failed to fetch posts');
      const data = await response.json();
      return {
        posts: data.posts || data, // Handle both paginated and simple array responses
        nextPage: data.hasMore ? pageParam + 1 : undefined,
        hasMore: data.hasMore || false
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Query to get users the current user is following - only if authenticated
  const { data: followingData = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id && isAuthenticated, // Only if authenticated
    staleTime: 5 * 60 * 1000, // 5 minutes stale time to avoid constant refetching
    refetchOnMount: 'always', // Force fresh fetch on mount
  });

  // Initialize followingUsers Set with server data - prevent infinite loops
  useEffect(() => {
    if (!followingData || !Array.isArray(followingData)) return;
    
    // Filter out null/undefined values and properly map user ID 
    // Server returns user objects directly, not follow relations with followingId
    const validFollows = followingData.filter(follow => follow && follow.id);
    const followingIds = new Set(validFollows.map((follow: any) => follow.id));
    
    // Only update if data actually changed or not initialized
    setFollowingUsers(prev => {
      // Convert to arrays for comparison
      const prevArray = Array.from(prev).sort();
      const newArray = Array.from(followingIds).sort();
      
      // If arrays are identical, don't update to prevent loops
      if (JSON.stringify(prevArray) === JSON.stringify(newArray)) {
        return prev;
      }
      
      // If initialization flag was reset (after unfollow), always use server data
      if (!followingInitialized.current) {
        followingInitialized.current = true;
        return followingIds;
      }
      
      // If we have optimistic changes (prev has more than server data), keep them
      if (prev.size > followingIds.size) {
        return prev;
      }
      
      // Otherwise use fresh server data
      return followingIds;
    });
    
    // Set initialized flag if not set
    if (!followingInitialized.current) {
      followingInitialized.current = true;
    }
  }, [followingData]); // Sync with server data changes only

  // No more mock posts - using only real data from API

  // No more mock comments - using only real data from API

  const handleShareWork = () => {
    if (!isAuthenticated) {
      setLocation("/login");
      return;
    }
    
    if (user?.rol === "barbero" || user?.rol === "duenno") {
      setLocation("/create-post");
    } else {
      alert("Solo los barberos y dueños de barbería pueden compartir posts");
    }
  };

  // Flatten paginated posts for display
  const allPosts: Post[] = postsData?.pages?.flatMap(page => page.posts) || [];

  // Infinite scroll handler
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const scrollPosition = target.scrollTop + target.clientHeight;
    const scrollHeight = target.scrollHeight;
    
    // Trigger next page when 90% scrolled and not already fetching
    if (scrollPosition >= scrollHeight * 0.9 && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleLike = async (postId: string) => {
    // Check authentication first
    if (!isAuthenticated) {
      requireAuth(() => performLike(postId));
      return;
    }
    performLike(postId);
  };

  const performLike = async (postId: string) => {
    try {
      // First, store the current state for potential rollback
      const currentData = queryClient.getQueryData(["/api/posts"]) as any;
      
      // Optimistic update - update UI immediately for paginated structure
      queryClient.setQueryData(["/api/posts"], (oldData: any) => {
        if (!oldData?.pages) return oldData;
        
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: any) => {
              if (post.id === postId) {
                return {
                  ...post,
                  isLiked: !post.isLiked,
                  likesCount: post.isLiked ? post.likesCount - 1 : post.likesCount + 1
                };
              }
              return post;
            })
          }))
        };
      });

      // Then make the API call
      const response = await apiRequest("POST", `/api/posts/${postId}/like`);
      
      if (!response.ok) {
        // Revert on error
        queryClient.setQueryData(["/api/posts"], currentData);
        throw new Error("Failed to toggle like");
      }
      
      const result = await response.json();
      
      // Update with server response to ensure consistency
      queryClient.setQueryData(["/api/posts"], (oldData: any) => {
        if (!oldData?.pages) return oldData;
        
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: any) => {
              if (post.id === postId) {
                return {
                  ...post,
                  isLiked: result.isLiked,
                  likesCount: result.likesCount || post.likesCount
                };
              }
              return post;
            })
          }))
        };
      });
      
    } catch (error) {
      console.error("Error toggling like:", error);
      // Query will be reverted by the error handling above
    }
  };

  const handleComment = (postId: string) => {
    requireAuth(() => {
      setSelectedPost(postId);
    }, "Para comentar en las publicaciones necesitas una cuenta");
  };

  const handleShare = (postId: string) => {
    requireAuth(() => {
      console.log("Share post:", postId);
      // Implementation for sharing posts
    }, "Para compartir publicaciones necesitas una cuenta");
  };

  const handleFollow = async (userId: string) => {
    requireAuth(() => {
      performFollow(userId);
    }, "Para seguir usuarios necesitas una cuenta");
  };

  const performFollow = async (userId: string) => {
    try {
      // Store current state for potential rollback
      const currentData = queryClient.getQueryData(["/api/posts"]) as any;
      const currentFollowingUsers = new Set(followingUsers);
      
      // Optimistic update - update follow status immediately
      const isCurrentlyFollowing = followingUsers.has(userId);
      const newFollowingState = new Set(followingUsers);
      
      if (isCurrentlyFollowing) {
        newFollowingState.delete(userId);
      } else {
        newFollowingState.add(userId);
      }
      
      setFollowingUsers(newFollowingState);
      
      // Update posts cache immediately with new follow state for paginated structure
      queryClient.setQueryData(["/api/posts"], (oldData: any) => {
        if (!oldData?.pages) return oldData;
        
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: any) => {
              if (post.userId === userId) {
                return {
                  ...post,
                  isFollowing: !isCurrentlyFollowing
                };
              }
              return post;
            })
          }))
        };
      });

      // Make API call
      const method = isCurrentlyFollowing ? "DELETE" : "POST";
      const response = await apiRequest(method, `/api/users/${userId}/follow`);
      
      if (!response.ok) {
        // Revert on error
        setFollowingUsers(currentFollowingUsers);
        queryClient.setQueryData(["/api/posts"], currentData);
        throw new Error("Failed to toggle follow");
      }

      // After successful API call, handle post-action data refresh
      if (isCurrentlyFollowing) {
        // If we unfollowed, force refresh following data to sync with server
        console.log("👥 Forcing refetch of following state");
        queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
        queryClient.refetchQueries({ queryKey: ["/api/users", user?.id, "following"] });
        
        // Reset initialization flag to allow fresh data to overwrite local state
        followingInitialized.current = false;
      }
      
      console.log("👥 Cache updated with new state:", !isCurrentlyFollowing);
      
    } catch (error) {
      console.error("Error toggling follow:", error);
    }
  };

  const handleAddComment = async (postId: string, content: string) => {
    requireAuth(() => {
      performAddComment(postId, content);
    }, "Para comentar necesitas una cuenta");
  };

  const performAddComment = async (postId: string, content: string) => {
    // Optimistic update: immediately update the post's comment count for paginated structure
    queryClient.setQueryData(["/api/posts"], (oldData: any) => {
      if (!oldData?.pages) return oldData;
      
      return {
        ...oldData,
        pages: oldData.pages.map((page: any) => ({
          ...page,
          posts: page.posts.map((post: any) => {
            if (post.id === postId) {
              return {
                ...post,
                commentsCount: post.commentsCount + 1
              };
            }
            return post;
          })
        }))
      };
    });

    await apiRequest("POST", `/api/posts/${postId}/comments`, {
      content: content.trim()
    });
    
    // Invalidate both comments and posts queries to refresh UI with server data
    queryClient.invalidateQueries({ queryKey: [`/api/posts/${postId}/comments`] });
    queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
  };

  const handleJoinNow = () => {
    setLocation("/signup");
  };

  // Pull-to-refresh functionality
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // Reset infinite query to first page and refetch
      await refetch();
    } catch (error) {
      console.error("Error refreshing feed:", error);
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
      isPulling.current = false;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollContainerRef.current && scrollContainerRef.current.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
      isPulling.current = true;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling.current || isRefreshing) return;
    
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - touchStartY.current;
    
    if (deltaY > 0 && scrollContainerRef.current && scrollContainerRef.current.scrollTop === 0) {
      e.preventDefault();
      const maxPull = 120;
      const resistance = 0.5;
      const distance = Math.min(deltaY * resistance, maxPull);
      setPullDistance(distance);
    }
  };

  const handleTouchEnd = () => {
    if (!isPulling.current) return;
    
    const refreshThreshold = 60;
    if (pullDistance > refreshThreshold) {
      handleRefresh();
    } else {
      setPullDistance(0);
      isPulling.current = false;
    }
  };

  // Reset pull distance when scrolling and handle infinite scroll
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScrollEvent = (e: Event) => {
      const target = e.target as HTMLDivElement;
      
      // Reset pull distance
      if (target.scrollTop > 0) {
        setPullDistance(0);
        isPulling.current = false;
      }
      
      // Handle infinite scroll
      const scrollPosition = target.scrollTop + target.clientHeight;
      const scrollHeight = target.scrollHeight;
      
      // Trigger next page when 90% scrolled and not already fetching
      if (scrollPosition >= scrollHeight * 0.9 && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    };

    container.addEventListener('scroll', handleScrollEvent);
    return () => container.removeEventListener('scroll', handleScrollEvent);
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <>
      <div 
        ref={scrollContainerRef}
        className="overflow-y-auto h-screen premium-gradient pt-[0px] pb-[0px]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="max-w-md mx-auto px-2 py-6 pt-[24px] pb-[24px]">
      {/* Pull-to-refresh indicator */}
      {pullDistance > 0 && (
        <div 
          className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border flex items-center justify-center transition-all duration-300"
          style={{ 
            height: `${Math.min(pullDistance, 80)}px`,
            transform: `translateY(${Math.max(0, pullDistance - 80)}px)`
          }}
        >
          <div className="flex items-center space-x-2 text-muted-foreground">
            <RefreshCw 
              className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''} ${
                pullDistance > 60 ? 'text-blue-600' : 'text-gray-400'
              }`} 
            />
            <span className="text-sm font-medium text-foreground">
              {isRefreshing ? 'Actualizando...' : pullDistance > 60 ? 'Suelta para actualizar' : 'Desliza para actualizar'}
            </span>
          </div>
        </div>
      )}
      
      <div className="text-center mb-6" style={{ paddingTop: pullDistance > 0 ? `${pullDistance}px` : '0' }}>
        <h1 className="text-2xl font-bold app-text-primary">Balbu Community</h1>
        
        {/* Feed/Nearby Toggle */}
        <div className="glass-card flex p-1 mb-6 max-w-xs mx-auto ml-[56px] mr-[56px] pl-[4px] pr-[4px] pt-[0px] pb-[0px]">
          <button 
            onClick={() => setActiveTab("feed")}
            className="flex-1 py-3 px-4 font-medium text-sm transition-all duration-300 bg-white text-black rounded-xl shadow-lg pt-[0px] pb-[0px] pl-[16px] pr-[16px]"
          >
            Feed
          </button>
          <button 
            onClick={() => setLocation("/search")}
            className="flex-1 py-3 px-4 font-medium text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300"
          >
            Buscar
          </button>
        </div>





        {/* Share Work Button for authenticated barbers/owners */}
        {isAuthenticated && (user?.rol === "barbero" || user?.rol === "duenno") && (
          <Button 
            onClick={handleShareWork}
            className="w-full premium-button-primary mb-6 py-4 text-base font-medium"
          >
            <Plus className="w-6 h-6 mr-2" />
            Comparte tu trabajo
          </Button>
        )}

        {/* Welcome Message for guests */}
        {!isAuthenticated && (
          <div className="instagram-post-card p-8 mb-6 text-center">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              ¡Bienvenido a BalbuConnect!
            </h3>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Descubre barberos increíbles y sus últimos trabajos. Únete a nuestra comunidad para reservar citas y conectar con profesionales.
            </p>
            <Button 
              onClick={handleJoinNow}
              className="premium-button-primary font-semibold py-4 px-8"
            >
              Únete Ahora
            </Button>
          </div>
        )}

        {/* Guest notice */}
        {!isAuthenticated && (
          <div className="instagram-post-card p-5 mb-6 border border-primary/20">
            <p className="text-sm text-foreground">
              Navegando como invitado. Para interactuar con posts y reservar servicios, 
              <button 
                onClick={() => setLocation("/login")}
                className="text-primary font-medium ml-1 hover:underline transition-colors"
              >
                inicia sesión
              </button>
              {" o "}
              <button 
                onClick={() => setLocation("/signup")}
                className="text-primary font-medium hover:underline transition-colors"
              >
                crea una cuenta
              </button>
            </p>
          </div>
        )}
      </div>

      {/* Feed Content */}
      {activeTab === "feed" && (
        <div className="space-y-4">
          {/* Initial Loading State */}
          {isLoadingPosts && allPosts.length === 0 ? (
            <div className="space-y-4">
              {/* Loading skeletons */}
              {[1, 2, 3].map((i) => (
                <div key={i} className="instagram-post-card p-6 animate-pulse">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-muted rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-muted rounded w-24"></div>
                      <div className="h-2 bg-muted rounded w-16"></div>
                    </div>
                  </div>
                  <div className="h-64 bg-muted rounded-lg mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="text-center py-16 premium-post-card">
              <div className="text-muted-foreground mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full mx-auto flex items-center justify-center">
                  <span className="text-2xl">⚠️</span>
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                Error al cargar las publicaciones
              </h3>
              <p className="text-muted-foreground mb-6">
                No pudimos cargar el feed. Verifica tu conexión.
              </p>
              <Button onClick={() => refetch()} className="premium-button-primary">
                Intentar de nuevo
              </Button>
            </div>
          ) : allPosts.length > 0 ? (
            <>
              {/* Posts List */}
              {allPosts.map((post) => (
                <PostCard 
                  key={post.id} 
                  post={post}
                  onLike={handleLike}
                  onComment={handleComment}
                  onShare={handleShare}
                  onFollow={handleFollow}
                  isFollowing={followingUsers.has(post.userId)}
                />
              ))}
              
              {/* Loading indicator for next page */}
              {isFetchingNextPage && (
                <div className="text-center py-6">
                  <div className="instagram-post-card p-4">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                      <span className="text-sm text-muted-foreground">Cargando más publicaciones...</span>
                    </div>
                  </div>
                </div>
              )}
              
              {/* End of feed message - only show if no more pages */}
              {!hasNextPage && !isFetchingNextPage && (
                <div className="text-center py-8 border-t border-border mt-8">
                  <div className="text-muted-foreground mb-2">
                    <div className="w-12 h-12 bg-muted rounded-full mx-auto flex items-center justify-center">
                      <span className="text-lg">✨</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">
                    ¡Estás al día con todas las publicaciones!
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    Nuevas publicaciones aparecerán aquí
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 premium-post-card">
              <div className="text-muted-foreground mb-6">
                <div className="w-16 h-16 bg-muted rounded-full mx-auto flex items-center justify-center">
                  <span className="text-2xl">📱</span>
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                No hay publicaciones aún
              </h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {isAuthenticated && (user?.rol === "barbero" || user?.rol === "duenno") ? (
                  "Sé el primero en compartir tu trabajo"
                ) : (
                  "Aquí podrás ver los trabajos de los barberos de nuestra comunidad"
                )}
              </p>
              {!isAuthenticated && (
                <Button onClick={() => setLocation("/signup")} className="premium-button-primary">
                  Únete ahora
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Nearby Content */}
      {activeTab === "nearby" && (
        <div className="text-center py-12 premium-post-card">
          <div className="text-muted-foreground mb-4">
            <div className="w-12 h-12 bg-muted rounded-full mx-auto flex items-center justify-center">
              <span className="text-xl">📍</span>
            </div>
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">
            No hay barberos cerca
          </h3>
          <p className="text-muted-foreground">
            No encontramos barberos en tu área
          </p>
        </div>
      )}

      {/* Instagram Comments Panel */}
      {selectedPost && (
        <InstagramCommentsPanel
          isOpen={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          postId={selectedPost}
          onAddComment={handleAddComment}
          postOwnerId={allPosts.find((p: Post) => p.id === selectedPost)?.userId || ""}
        />
      )}

      {/* Auth Required Modal */}
      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={closeAuthModal}
        message="Para interactuar con las publicaciones necesitas una cuenta"
      />
      
      {/* Loading Overlay */}
      <LoadingOverlay
        isVisible={actionLoader.isVisible}
        message={actionLoader.message}
        status={actionLoader.status}
        onClose={actionLoader.hide}
      />
        </div>
      </div>
    </>
  );
}