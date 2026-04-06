
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Check, Clock, AlertTriangle, AlertCircle, Pause, XCircle, Info, Trash2 } from "lucide-react";

interface StatusBadgeProps {
  status: "published" | "pending" | "failed" | "inconsistent" | "not_processed" | "processed" | "rejected" | "dropped";
  className?: string;
  onClick?: () => void;
  clickable?: boolean;
}

export const StatusBadge = ({ status, className, onClick, clickable }: StatusBadgeProps) => {
  const statusConfig = {
    published: {
      icon: Check,
      label: "Published",
      variant: "bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100",
    },
    processed: {
      icon: Check,
      label: "Processed",
      variant: "bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100",
    },
    pending: {
      icon: Clock,
      label: "Pending",
      variant: "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100",
    },
    failed: {
      icon: AlertTriangle,
      label: "Failed",
      variant: "bg-red-50 text-red-600 border-red-200 hover:bg-red-100",
    },
    rejected: {
      icon: XCircle,
      label: "Rejected",
      variant: "bg-red-50 text-red-600 border-red-200 hover:bg-red-100",
    },
    inconsistent: {
      icon: AlertCircle,
      label: "Inconsistent",
      variant: "bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100",
    },
    not_processed: {
      icon: Pause,
      label: "Not Processed",
      variant: "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100",
    },
    dropped: {
      icon: Trash2,
      label: "Dropped",
      variant: "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
    },
  };

  const { icon: Icon, label, variant } = statusConfig[status];
  const isClickable = clickable && (status === "failed" || status === "rejected");

  return (
    <Badge
      variant="outline"
      className={cn(
        "px-2 py-1 flex items-center gap-1 font-medium",
        variant,
        isClickable && "cursor-pointer hover:ring-2 hover:ring-offset-1 hover:ring-red-300",
        className
      )}
      onClick={isClickable ? onClick : undefined}
    >
      <Icon className="h-3 w-3" />
      <span>{label}</span>
      {isClickable && <Info className="h-3 w-3 ml-0.5" />}
    </Badge>
  );
};

export default StatusBadge;
