import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppointmentCardProps {
  time: string;
  price: string;
  type: string;
  status: "pending" | "confirmed" | "cancelled";
  showActions?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export default function AppointmentCard({
  time,
  price,
  type,
  status,
  showActions = false,
  onConfirm,
  onCancel,
}: AppointmentCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-gray-900">{time}</div>
          <div className="text-green-600 font-medium">{price}</div>
          <div className="text-sm text-gray-500">{type}</div>
        </div>
        
        {showActions ? (
          <div className="flex items-center space-x-2">
            <Button
              onClick={onConfirm}
              variant="outline"
              size="sm"
              className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
            >
              <Check className="w-4 h-4" />
            </Button>
            <Button
              onClick={onCancel}
              variant="outline"
              size="sm"
              className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <Badge 
            className={cn(
              "capitalize",
              getStatusColor(status)
            )}
          >
            {status}
          </Badge>
        )}
      </div>
    </div>
  );
}