import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import PostCard from "@/components/post-card";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"feed" | "nearby">("feed");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["/api/posts"],
  });

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="font-semibold text-lg text-gray-900">Home</h1>
      </div>

      <div className="px-6 py-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Barber Community</h2>
          
          {/* Feed/Nearby Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6 max-w-xs mx-auto">
            <button 
              onClick={() => setActiveTab("feed")}
              className={`flex-1 py-2 px-4 rounded-md font-medium text-sm transition-colors ${
                activeTab === "feed" 
                  ? "bg-primary text-white" 
                  : "text-gray-600"
              }`}
            >
              Feed
            </button>
            <button 
              onClick={() => setActiveTab("nearby")}
              className={`flex-1 py-2 px-4 rounded-md font-medium text-sm transition-colors ${
                activeTab === "nearby" 
                  ? "bg-primary text-white" 
                  : "text-gray-600"
              }`}
            >
              Nearby
            </button>
          </div>

          {/* Welcome Message */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6 text-center">
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Welcome to BarberConnect!
            </h3>
            <p className="text-gray-600 mb-4">
              Discover amazing barbers and their latest work. Join our community to book appointments and connect with professionals.
            </p>
            <Button className="bg-primary text-white font-semibold py-3 px-6 rounded-xl">
              Join Now
            </Button>
          </div>
        </div>

        {/* Feed Content */}
        {activeTab === "feed" && (
          <div className="space-y-6">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading posts...</p>
              </div>
            ) : posts && Array.isArray(posts) && posts.length > 0 ? (
              posts.map((post: any) => (
                <PostCard
                  key={post.id}
                  authorName="Sarah Owner"
                  authorRole="shop_owner"
                  timeAgo="81w ago"
                  location="Elite Hair Studio"
                  content="New equipment just arrived! Come experience the latest in hair styling technology 🔥"
                  hashtags={["newequipment", "technology", "hairstyling"]}
                  imageUrl="https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
                  likes={18}
                  comments={3}
                  shares={1}
                />
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No posts available yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Nearby Content */}
        {activeTab === "nearby" && (
          <div className="text-center py-8">
            <div className="bg-gray-50 rounded-xl p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No barber shops found nearby
              </h3>
              <p className="text-gray-600 mb-4">
                We couldn't find any barber shops in your area.
              </p>
              <Button variant="outline" className="px-6">
                Search for Barber Shops
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
