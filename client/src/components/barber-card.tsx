import { Badge } from "@/components/ui/badge";
import { Star, MapPin } from "lucide-react";

interface BarberCardProps {
  name: string;
  role: "barbero" | "duenno";
  rating: number;
  reviewCount: number;
  specialties: string[];
  location?: string;
  imageUrl?: string;
  onClick?: () => void;
}

export default function BarberCard({
  name,
  role,
  rating,
  reviewCount,
  specialties,
  location,
  imageUrl,
  onClick
}: BarberCardProps) {
  return (
    <div 
      className="bg-white rounded-lg shadow-sm border p-4 cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <div className="flex items-center space-x-3 mb-3">
        <div className="h-12 w-12 bg-gray-200 rounded-full flex items-center justify-center">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={name}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <span className="text-gray-600 font-medium">
              {name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="font-semibold text-gray-900">{name}</h3>
            <Badge variant={role === "duenno" ? "default" : "secondary"}>
              {role === "duenno" ? "Owner" : "Barber"}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-yellow-500 fill-current" />
              <span className="text-sm text-gray-600">
                {rating.toFixed(1)} ({reviewCount} reviews)
              </span>
            </div>
            {location && (
              <>
                <span className="text-gray-300">•</span>
                <div className="flex items-center space-x-1">
                  <MapPin className="h-3 w-3 text-gray-500" />
                  <span className="text-sm text-gray-600">{location}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      
      {specialties.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {specialties.slice(0, 3).map((specialty, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {specialty}
            </Badge>
          ))}
          {specialties.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{specialties.length - 3} more
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}