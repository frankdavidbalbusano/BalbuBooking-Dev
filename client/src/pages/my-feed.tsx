import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Grid3X3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import MyFeedGrid from "@/components/my-feed-grid";

export default function MyFeed() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const handleCreatePost = () => {
    setLocation("/create-post");
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 pt-12 pb-6">
        <div className="px-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/profile")}
              className="p-2 text-white hover:text-white/80 hover:bg-white/20 rounded-full"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Grid3X3 className="w-6 h-6" />
              My Feed
            </h1>
            <Button
              onClick={handleCreatePost}
              size="sm"
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <Plus className="w-4 h-4 mr-2" />
              Crear
            </Button>
          </div>
          <p className="text-white/80 text-center">
            Tus publicaciones en formato grid
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6 pb-24">
        <MyFeedGrid userId={user?.id} />
      </div>
    </div>
  );
}