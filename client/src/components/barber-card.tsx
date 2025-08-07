import { Badge } from "@/components/ui/badge";
import { Star, MapPin } from "lucide-react";

interface BarberCardProps {
  name: string;
  role: "barber" | "shop_owner";
  rating: number;
  reviewCount: number;
  specialties: string[];
  location?: string;
  imageUrl?: string;
  isAvailable?: boolean;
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
  isAvailable = true,
  onClick,
}: BarberCardProps) {
  const defaultImageUrl = `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100`;

  return (
    <div 
      className="premium-post-card rounded-xl p-4 shadow-sm border border-border cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <div className="flex items-center space-x-3 mb-3">
        <img 
          src={imageUrl || defaultImageUrl} 
          alt={`${name} profile`}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-semibold text-foreground">{name}</span>
            <Badge 
              variant={role === "shop_owner" ? "destructive" : "default"}
              className={role === "shop_owner" ? "badge-shop-owner" : "badge-barber"}
            >
              {role === "shop_owner" ? "Shop Owner" : "Barber"}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium text-foreground">{rating}</span>
              <span className="text-sm text-muted-foreground">({reviewCount})</span>
            </div>
            {!isAvailable && (
              <span className="text-xs text-red-500 font-medium">• No disponible</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="text-sm text-muted-foreground mb-2">
        {specialties.join(", ")}
      </div>
      
      {location && (
        <div className="flex items-center text-xs text-muted-foreground">
          <MapPin className="w-3 h-3 mr-1" />
          {location}
        </div>
      )}
    </div>
  );
}
