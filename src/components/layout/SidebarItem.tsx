
import React from "react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

interface SidebarItemProps { 
  icon: React.ElementType; 
  label: string; 
  to: string; 
  active?: boolean;
  collapsed?: boolean;
  onClick?: () => void;
  badge?: number | string;
}

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  to, 
  active = false, 
  collapsed = false,
  onClick,
  badge
}: SidebarItemProps) => (
  <Link 
    to={to} 
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 px-4 py-3 mb-1 rounded-lg transition-all duration-200 relative",
      active ? "bg-blue-50 text-blue-600" : "text-rea-snowgun-600 hover:bg-rea-snowgun-100"
    )}
  >
    <Icon className={cn("h-5 w-5", active ? "text-blue-600" : "text-rea-snowgun-500")} />
    {!collapsed && <span className="font-medium">{label}</span>}
    {badge && !collapsed && (
      <span className="absolute right-3 top-1/2 -mt-3 flex h-6 min-w-6 items-center justify-center rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-800">
        {badge}
      </span>
    )}
  </Link>
);

export default SidebarItem;
