import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppointmentCardProps {
  time: string;
  price: string;
  type: string;
  status: "confirmada" | "pendiente" | "cancelada";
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
  return (
    <div className="premium-post-card rounded-xl p-4 shadow-sm border border-border">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-foreground">{time}</div>
          <div className="text-green-600 font-medium">{price}</div>
          <div className="text-sm text-muted-foreground">{type}</div>
        </div>
        
        {showActions ? (
          <div className="flex items-center space-x-2">
            <Button
              onClick={onConfirm}
              className="action-button-confirm"
              size="sm"
            >
              <Check className="w-4 h-4" />
            </Button>
            <Button
              onClick={onCancel}
              className="action-button-cancel"
              size="sm"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <Badge 
            className={cn(
              "status-badge",
              status === "confirmada" && "status-confirmed",
              status === "pendiente" && "status-pending",
              status === "cancelada" && "status-cancelled"
            )}
          >
            {status === "confirmada" && "Confirmada"}
            {status === "pendiente" && "Pendiente"}
            {status === "cancelada" && "Cancelada"}
          </Badge>
        )}
      </div>
    </div>
  );
}
