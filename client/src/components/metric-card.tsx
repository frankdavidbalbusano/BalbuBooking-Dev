import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  icon: ReactNode;
  value: string | number;
  label: string;
  iconColor?: string;
  className?: string;
}

export default function MetricCard({ 
  icon, 
  value, 
  label, 
  iconColor = "text-primary",
  className 
}: MetricCardProps) {
  return (
    <div className={cn("metric-card", className)}>
      <div className={cn(
        "flex items-center justify-center w-12 h-12 rounded-lg mb-4",
        iconColor.includes("primary") ? "bg-blue-100" :
        iconColor.includes("success") ? "bg-green-100" :
        iconColor.includes("warning") ? "bg-yellow-100" :
        "bg-blue-100"
      )}>
        <div className={cn("text-xl", iconColor)}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}
