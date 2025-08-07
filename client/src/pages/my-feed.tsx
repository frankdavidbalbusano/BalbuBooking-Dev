import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Grid3X3, List, Edit, Trash2, Eye, Heart, MessageCircle, Share } from "lucide-react";
import { useLocation } from "wouter";
import PostCard from "@/components/post-card";

interface Post {
  id: string;
  content: string;
  imageUrl?: string;
  hashtags: string[];
  likes: number;
  comments: number;
  shares: number;
  creadoEn: string;
}

export default function MyFeed() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["/api/posts/my-posts"],
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest("DELETE", `/api/posts/${postId}`);
    },
    onSuccess: () => {
      toast({
        title: "Post eliminado",
        description: "El post se ha eliminado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/posts/my-posts"] });
    },
    onError: (error) => {
      toast({
        title: "Error al eliminar post",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeletePost = (postId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar este post?")) {
      deletePostMutation.mutate(postId);
    }
  };

  // Mock data for demonstration
  const mockPosts: Post[] = [
    {
      id: "1",
      content: "Fresh fade for the weekend! 💯 Book your appointment now!",
      imageUrl: "https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      hashtags: ["fade", "fresh", "barber"],
      likes: 24,
      comments: 5,
      shares: 2,
      creadoEn: "2024-01-15T10:30:00Z"
    },
    {
      id: "2", 
      content: "New equipment just arrived! Come experience the latest in hair styling technology 🔥",
      imageUrl: "https://images.unsplash.com/photo-1621905252472-e52b725cb620?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      hashtags: ["newequipment", "technology", "hairstyling"],
      likes: 18,
      comments: 3,
      shares: 1,
      creadoEn: "2024-01-14T14:20:00Z"
    }
  ];

  const displayPosts = posts.length > 0 ? posts : mockPosts;

  if (isLoading) {
    return (
      <div className="mobile-container flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      <div className="px-6 py-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button
              onClick={() => setLocation("/profile")}
              className="mr-4"
            >
              <ArrowLeft className="w-6 h-6 text-primary" />
            </button>
            <div>
              <h1 className="text-lg font-semibold">My Feed</h1>
            </div>
          </div>
          <Button
            onClick={() => setLocation("/create-post")}
            className="bg-primary text-white"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Post
          </Button>
        </div>

        {/* User Info */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground">Frank</h2>
          <p className="text-muted-foreground">{Array.isArray(displayPosts) ? displayPosts.length : 0} posts</p>
        </div>

        {/* View Toggle */}
        <div className="flex justify-center mb-6">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-md ${
                viewMode === "grid"
                  ? "bg-white shadow-sm text-primary"
                  : "text-gray-600"
              }`}
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-md ${
                viewMode === "list"
                  ? "bg-white shadow-sm text-primary" 
                  : "text-gray-600"
              }`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Posts */}
        {displayPosts.length === 0 ? (
          <div className="text-center py-12">
            <Grid3X3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-600 mb-6">
              Share your work and connect with clients by creating your first post.
            </p>
            <Button
              onClick={() => setLocation("/create-post")}
              className="bg-primary text-white"
            >
              Create your first post
            </Button>
          </div>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-3 gap-1" : "space-y-6"}>
            {viewMode === "grid" ? (
              // Grid View
              displayPosts.map((post) => (
                <div
                  key={post.id}
                  className="aspect-square bg-gray-200 rounded-lg overflow-hidden relative group cursor-pointer"
                  onClick={() => setLocation(`/post/${post.id}`)}
                >
                  {post.imageUrl ? (
                    <img
                      src={post.imageUrl}
                      alt="Post"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                      <span className="text-gray-400 text-xs text-center p-2">
                        {post.content.slice(0, 50)}...
                      </span>
                    </div>
                  )}
                  
                  {/* Overlay with stats */}
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="flex items-center space-x-4 text-white text-sm">
                      <div className="flex items-center">
                        <Heart className="w-4 h-4 mr-1" />
                        <span>{post.likes}</span>
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="w-4 h-4 mr-1" />
                        <span>{post.comments}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLocation(`/edit-post/${post.id}`);
                        }}
                        className="p-1 bg-white rounded-full shadow-sm hover:bg-gray-50"
                      >
                        <Edit className="w-3 h-3 text-gray-600" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePost(post.id);
                        }}
                        className="p-1 bg-white rounded-full shadow-sm hover:bg-gray-50"
                      >
                        <Trash2 className="w-3 h-3 text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // List View
              displayPosts.map((post) => (
                <div key={post.id} className="relative">
                  <PostCard
                    post={{
                      id: post.id,
                      userId: user?.id || "",
                      userName: user?.nombre || "Frank",
                      userRole: user?.rol as "barbero" | "duenno",
                      businessName: user?.business?.nombre,
                      content: post.content,
                      imageUrls: post.imageUrl ? [post.imageUrl] : [],
                      likesCount: post.likes,
                      commentsCount: post.comments,
                      sharesCount: post.shares,
                      isLiked: false, // Default for own posts
                      createdAt: new Date(post.creadoEn)
                    }}
                    onLike={() => {}}
                    onComment={() => {}}
                    onShare={() => {}}
                  />
                  
                  {/* Action buttons for list view */}
                  <div className="absolute top-4 right-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setLocation(`/edit-post/${post.id}`)}
                        className="p-1 bg-white rounded-full shadow-sm hover:bg-gray-50"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="p-1 bg-white rounded-full shadow-sm hover:bg-gray-50"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}