import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Share, 
  Star, 
  Clock, 
  Scissors 
} from "lucide-react";
import { useLocation } from "wouter";
import ServiceCard from "@/components/service-card";

export default function BarberDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  const { data: barber, isLoading } = useQuery({
    queryKey: ["/api/barbers", id],
  });

  const { data: services = [] } = useQuery({
    queryKey: ["/api/businesses", (barber as any)?.businessId, "services"],
    enabled: !!(barber as any)?.businessId,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["/api/barbers", id, "reviews"],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!barber) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Barber not found</h2>
          <Button onClick={() => setLocation("/")}>Go Back</Button>
        </div>
      </div>
    );
  }

  const mockBarber = {
    name: "Mike Johnson",
    rating: 4.9,
    reviewCount: 87,
    specialties: ["Haircut", "Beard Trim", "Hot Towel Shave"],
    bio: "Specializing in classic cuts and modern styles with 10+ years of experience.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200",
    businessName: "Classic Cuts Barbershop"
  };

  const mockServices = [
    {
      id: "1",
      name: "Haircut",
      description: "Classic haircut with clippers and scissors",
      price: "$30.00",
      duration: 30
    },
    {
      id: "2", 
      name: "Beard Trim",
      description: "Shape and trim your beard to perfection",
      price: "$15.00",
      duration: 15
    },
    {
      id: "3",
      name: "Hot Towel Shave",
      description: "Traditional straight razor shave with hot towel treatment",
      price: "$35.00",
      duration: 45
    }
  ];

  const mockReviews = [
    {
      id: "1",
      clientName: "Client 1",
      rating: 5,
      comment: "James is a master at fades. Couldn't be happier with my haircut!",
      date: "Jul 24, 2025"
    }
  ];

  return (
    <div>
      {/* Header */}
      <div className="bg-primary text-white px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/")}
            className="text-white hover:bg-white/20 p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-lg">Mike Johnson</h1>
          <Button variant="ghost" className="text-white hover:bg-white/20 p-2">
            <Share className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Barber Profile */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <img 
              src={mockBarber.imageUrl}
              alt={mockBarber.name}
              className="w-16 h-16 rounded-full object-cover"
            />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-1">{mockBarber.name}</h2>
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{mockBarber.rating}</span>
                  <span className="text-gray-500">({mockBarber.reviewCount} reviews)</span>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Scissors className="w-4 h-4" />
                <span>{mockBarber.businessName}</span>
              </div>
            </div>
          </div>

          <p className="text-gray-600 mb-4">{mockBarber.bio}</p>

          <Button className="w-full bg-primary text-white">
            Book Appointment
          </Button>
        </div>

        {/* Services and Reviews Tabs */}
        <Tabs defaultValue="services" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          
          <TabsContent value="services" className="space-y-4 mt-6">
            {mockServices.map((service) => (
              <ServiceCard
                key={service.id}
                name={service.name}
                description={service.description}
                price={service.price}
                duration={service.duration}
              />
            ))}
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4 mt-6">
            {mockReviews.map((review) => (
              <div key={review.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">
                        {review.clientName.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{review.clientName}</div>
                      <div className="text-xs text-gray-500">{review.date}</div>
                    </div>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-4 h-4 ${
                          i < review.rating 
                            ? "fill-yellow-400 text-yellow-400" 
                            : "text-gray-300"
                        }`} 
                      />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700">{review.comment}</p>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
