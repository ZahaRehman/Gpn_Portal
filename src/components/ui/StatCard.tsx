
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  trend: string;
  trendDirection: "up" | "down" | "neutral";
  description: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
}

export const StatCard = ({
  title,
  value,
  trend,
  trendDirection,
  description,
  icon: Icon,
  iconColor = "text-rea-red",
  iconBg = "bg-red-50",
}: StatCardProps) => {
  return (
    <Card className="overflow-hidden hover-scale">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div
            className={cn(
              "w-12 h-12 rounded-lg flex items-center justify-center",
              iconBg
            )}
          >
            <Icon className={cn("h-6 w-6", iconColor)} />
          </div>
          
          <div className="flex items-center">
            {trendDirection === "up" && (
              <div className="flex items-center text-emerald-600 text-sm font-medium">
                <ArrowUp className="h-3 w-3 mr-1" />
                <span>{trend}</span>
              </div>
            )}
            {trendDirection === "down" && (
              <div className="flex items-center text-red-600 text-sm font-medium">
                <ArrowDown className="h-3 w-3 mr-1" />
                <span>{trend}</span>
              </div>
            )}
            {trendDirection === "neutral" && (
              <div className="flex items-center text-rea-snowgun-500 text-sm font-medium">
                <Minus className="h-3 w-3 mr-1" />
                <span>{trend}</span>
              </div>
            )}
          </div>
        </div>
        
        <div>
          <h3 className="text-sm font-medium text-rea-snowgun-500 mb-1">{title}</h3>
          <p className="text-2xl font-bold text-rea-snowgun-800">{value}</p>
          <p className="text-xs text-rea-snowgun-500 mt-1">{description}</p>
        </div>
      </div>
    </Card>
  );
};

export default StatCard;
