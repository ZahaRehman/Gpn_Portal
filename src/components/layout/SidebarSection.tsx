
import React from "react";

interface SidebarSectionProps { 
  title: string; 
  collapsed: boolean;
  children: React.ReactNode;
}

const SidebarSection = ({ 
  title, 
  collapsed,
  children
}: SidebarSectionProps) => (
  <div className="mb-4">
    {!collapsed && (
      <div className="px-4 py-2 mb-1">
        <h3 className="text-xs uppercase font-semibold text-rea-snowgun-400 tracking-wider">
          {title}
        </h3>
      </div>
    )}
    <div className="space-y-1">
      {children}
    </div>
  </div>
);

export default SidebarSection;
