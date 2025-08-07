import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

interface ServiceCardProps {
  name: string;
  description: string;
  price: string;
  duration: number;
  isActive?: boolean;
  onClick?: () => void;
}

export default function ServiceCard({
  name,
  description,
  price,
  duration,
  isActive = true,
  onClick,
}: ServiceCardProps) {
  return (
    <div 
      className="glass-card-premium rounded-xl p-4 cursor-pointer hover:opacity-90 transition-opacity"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-white mb-1">{name}</h3>
          <p className="text-sm text-gray-300 mb-2">{description}</p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-400 text-lg">{price}</div>
          {!isActive && (
            <Badge variant="secondary" className="text-xs bg-gray-600 text-gray-300">
              Inactivo
            </Badge>
          )}
        </div>
      </div>
      
      <div className="flex items-center text-sm text-gray-400">
        <Clock className="w-4 h-4 mr-1" />
        <span>{duration} min</span>
      </div>
    </div>
  );
}
