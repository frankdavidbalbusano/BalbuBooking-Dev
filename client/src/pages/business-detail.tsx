import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Clock,
  ChevronRight
} from "lucide-react";
import { useLocation } from "wouter";
import BarberCard from "@/components/barber-card";

export default function BusinessDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  const { data: business, isLoading } = useQuery({
    queryKey: ["/api/businesses", id],
  });

  const { data: barbers = [] } = useQuery({
    queryKey: ["/api/barbers", { business: id }],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Business not found</h2>
          <Button onClick={() => setLocation("/")}>Go Back</Button>
        </div>
      </div>
    );
  }

  // Mock data for demonstration
  const mockBusiness = {
    name: "Classic Cuts Barbershop",
    address: "123 Main St, New York, NY",
    phone: "+1 (555) 123-4567",
    hours: "Open • Closes 8PM",
    description: "A traditional barbershop with modern style. We specialize in classic cuts, beard trims, and hot towel shaves."
  };

  const mockBarbers = [
    {
      id: "1",
      name: "Mike Johnson",
      role: "barber" as const,
      rating: 4.9,
      reviewCount: 87,
      specialties: ["Haircut", "Beard Trim", "Hot Towel Shave"],
      imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
    },
    {
      id: "2",
      name: "Sarah Owner",
      role: "shop_owner" as const,
      rating: 4.8,
      reviewCount: 124,
      specialties: ["Premium Haircut", "Color & Cut", "Styling"],
      imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b2c5?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
    },
    {
      id: "3",
      name: "James Wilson",
      role: "barber" as const,
      rating: 4.7,
      reviewCount: 62,
      specialties: ["Fade Haircut", "Haircut & Beard Trim", "Kids Cut"],
      isAvailable: false
    }
  ];

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/")}
            className="text-gray-600 hover:text-gray-900 p-0"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {mockBusiness.name}
          </Button>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Business Info */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-gray-600 mb-2">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{mockBusiness.address}</span>
          </div>
          
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2 text-gray-600">
              <Phone className="w-4 h-4" />
              <span className="text-sm">{mockBusiness.phone}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="w-4 h-4" />
              <span className="text-sm">{mockBusiness.hours}</span>
            </div>
          </div>

          <Button variant="outline" className="w-full mb-6">
            Get Directions
          </Button>
        </div>

        {/* About Section */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-3">About</h3>
          <p className="text-gray-600">{mockBusiness.description}</p>
        </div>

        {/* Barbers Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg text-gray-900">Barbers</h3>
            <Button variant="ghost" className="text-primary p-0">
              View All
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="space-y-4">
            {mockBarbers.map((barber) => (
              <BarberCard
                key={barber.id}
                name={barber.name}
                role={barber.role}
                rating={barber.rating}
                reviewCount={barber.reviewCount}
                specialties={barber.specialties}
                imageUrl={barber.imageUrl}
                isAvailable={barber.isAvailable}
                onClick={() => setLocation(`/barber/${barber.id}`)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
