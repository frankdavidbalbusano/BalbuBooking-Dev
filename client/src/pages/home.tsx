import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import PostCard from "@/components/post-card";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"feed" | "nearby">("feed");
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["/api/posts"],
  });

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

  const handleJoinNow = () => {
    setLocation("/signup");
  };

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

          {/* Share Work Button for authenticated barbers/owners */}
          {isAuthenticated && (user?.rol === "barbero" || user?.rol === "duenno") && (
            <Button 
              onClick={handleShareWork}
              className="w-full bg-primary text-white mb-6 py-3"
            >
              <Plus className="w-5 h-5 mr-2" />
              Share your work
            </Button>
          )}

          {/* Welcome Message for guests */}
          {!isAuthenticated && (
            <div className="bg-gray-50 rounded-xl p-6 mb-6 text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Welcome to BarberConnect!
              </h3>
              <p className="text-gray-600 mb-4">
                Discover amazing barbers and their latest work. Join our community to book appointments and connect with professionals.
              </p>
              <Button 
                onClick={handleJoinNow}
                className="bg-primary text-white font-semibold py-3 px-6 rounded-xl"
              >
                Join Now
              </Button>
            </div>
          )}

          {/* Guest notice */}
          {!isAuthenticated && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                Navegando como invitado. Para interactuar con posts y reservar servicios, 
                <button 
                  onClick={() => setLocation("/login")}
                  className="text-blue-600 font-medium ml-1 underline"
                >
                  inicia sesión
                </button>
                {" o "}
                <button 
                  onClick={() => setLocation("/signup")}
                  className="text-blue-600 font-medium underline"
                >
                  crea una cuenta
                </button>
              </p>
            </div>
          )}
        </div>

        {/* Feed Content */}
        {activeTab === "feed" && (
          <div className="space-y-6">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading posts...</p>
              </div>
            ) : (
              // Mock posts for demonstration
              <>
                <PostCard
                  authorName="Mike Barber"
                  authorRole="barber"
                  timeAgo="31w ago"
                  location="Downtown Barbershop"
                  content="Fresh fade for the weekend! 💯 Book your appointment now!"
                  hashtags={["fade", "fresh", "barber"]}
                  imageUrl="https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
                  likes={24}
                  comments={5}
                  shares={2}
                  showInteractions={isAuthenticated}
                />
                <PostCard
                  authorName="Carlos Rodriguez"
                  authorRole="barber"
                  timeAgo="2d ago"
                  location="Fade Masters"
                  content="New haircut styles for 2024! Check out these fresh cuts ✂️"
                  hashtags={["haircut", "2024", "style"]}
                  imageUrl="https://images.unsplash.com/photo-1621905252472-e52b725cb620?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
                  likes={42}
                  comments={8}
                  shares={3}
                  showInteractions={isAuthenticated}
                />
                <PostCard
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
                  showInteractions={isAuthenticated}
                />
              </>
            )}
          </div>
        )}

        {/* Nearby Content */}
        {activeTab === "nearby" && (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Nearby Barbers
            </h3>
            <p className="text-gray-600 mb-4">
              Find barbers and barbershops in your area
            </p>
            <Button 
              onClick={() => setLocation("/search")}
              className="bg-primary text-white"
            >
              Search Nearby
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}