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
    queryKey: ["/api/businesses", id, "barbers"],
    enabled: !!id,
  }) as { data: any[] };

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
            {(business as any)?.nombre || "Business"}
          </Button>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Business Info */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-gray-600 mb-2">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{(business as any)?.direccion || "Address not available"}</span>
          </div>
          
          <div className="flex items-center space-x-4 mb-4">
            {(business as any)?.phone && (
              <div className="flex items-center space-x-2 text-gray-600">
                <Phone className="w-4 h-4" />
                <span className="text-sm">{(business as any).phone}</span>
              </div>
            )}
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Open • Closes 8PM</span>
            </div>
          </div>

          <Button variant="outline" className="w-full mb-6">
            Get Directions
          </Button>
        </div>

        {/* About Section */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-3">About</h3>
          <p className="text-gray-600">{(business as any)?.descripcion || "Professional barbershop services."}</p>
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
            {barbers.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No barbers available at this time.</p>
            ) : (
              (barbers as any[]).map((barber) => (
                <BarberCard
                  key={barber.id || barber.userId}
                  name={barber.userName || "Barber"}
                  role="barber"
                  rating={barber.rating || 4.9}
                  reviewCount={barber.totalReviews || 0}
                  specialties={["Haircut", "Beard Trim"]}
                  imageUrl={barber.userAvatar}
                  isAvailable={barber.isAvailable !== false}
                  onClick={() => setLocation(`/barber/${barber.userId || barber.id}`)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
