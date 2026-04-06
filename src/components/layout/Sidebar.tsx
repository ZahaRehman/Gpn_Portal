
import React from "react";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Building, 
  Upload,
  FileText,
  AlertTriangle,
  Rocket,
  Users,
  CreditCard,
  Settings,
  ChevronLeft, 
  ChevronRight,
  HelpCircle,
  MessagesSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "react-router-dom";
import SidebarItem from "./SidebarItem";
import SidebarSection from "./SidebarSection";

interface SidebarProps {
  isOpen: boolean;
  toggle: () => void;
}

// Define an interface for sidebar items to include the badge property
interface SidebarItemType {
  icon: React.ElementType;
  label: string;
  path: string;
  badge?: string | number;
}

export const Sidebar = ({ isOpen, toggle }: SidebarProps) => {
  const location = useLocation();
  const pathname = location.pathname;

  const publishingItems: SidebarItemType[] = [
    { icon: Upload, label: "Upload & Feed", path: "/upload" },
    { icon: Building, label: "Add Single Property", path: "/add-property" },
    { icon: FileText, label: "All Listings", path: "/listings" },
    { icon: Settings, label: "Configure Listings", path: "/configure-listings" },
    // { icon: AlertTriangle, label: "Error Reports", path: "/errors", badge: "12" },
  ];

  const advertisingItems: SidebarItemType[] = [
    { icon: Rocket, label: "Boost Listings", path: "/boost" },
    { icon: MessagesSquare, label: "CRM", path: "/crm" },
  ];

  const managementItems: SidebarItemType[] = [
    { icon: CreditCard, label: "Billing", path: "/billing" },
    // { icon: Users, label: "Users", path: "/users" },
    // { icon: Settings, label: "Settings", path: "/settings" },
  ];

  const mobileClickHandler = () => {
    const isFirstVisit = sessionStorage.getItem("firstVisitToUpload");
    
    if (isFirstVisit) {
      // On first visit, open sidebar and clear the flag
      sessionStorage.removeItem("firstVisitToUpload");
      toggle();
    } else if (window.innerWidth < 1024) {
      // On mobile, toggle as usual
      toggle();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={toggle}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed top-0 left-0 h-screen z-50 pt-20 transition-all duration-300 ease-in-out flex flex-col",
          isOpen 
            ? "w-64 translate-x-0" 
            : "w-[70px] -translate-x-0 lg:translate-x-0",
          "bg-white shadow-sm border-r border-rea-snowgun-100 dark:bg-rea-snowgun-800 dark:border-rea-snowgun-700"
        )}
      >
        {/* Branding at top of sidebar when open */}
        {isOpen && (
          <div className="absolute top-6 left-4 flex items-center gap-2 flex-shrink-0">
            <img 
              src="/rea-group-logo.svg" 
              alt="REA Group Logo" 
              className="h-12 object-contain"
            />
          </div>
        )}

        {/* Move the toggle button to the top */}
        <div className="absolute right-0 top-6 transition-opacity duration-300">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggle} 
            className={cn(
              "bg-white shadow-sm rounded-r-full rounded-l-none border border-l-0 border-rea-snowgun-100 h-8 w-8",
              "dark:bg-rea-snowgun-800 dark:border-rea-snowgun-700",
              "hidden lg:flex"
            )}
            aria-label={isOpen ? "Close sidebar" : "Expand sidebar"}
          >
            {isOpen ? (
              <ChevronLeft className="h-4 w-4 text-rea-snowgun-500" />
            ) : (
              <ChevronRight className="h-4 w-4 text-rea-snowgun-500" />
            )}
          </Button>
        </div>

        <div className="px-3 overflow-y-auto flex-1 scrollbar-hidden">
          {/* <div className="space-y-1 mb-4">
            <SidebarItem
              icon={LayoutDashboard}
              label="Dashboard"
              to="/dashboard"
              active={pathname === "/dashboard"}
              collapsed={!isOpen}
              onClick={mobileClickHandler}
            />
          </div> */}
          
          <SidebarSection title="PUBLISHING" collapsed={!isOpen}>
            {publishingItems.map((item) => (
              <SidebarItem
                key={item.path}
                icon={item.icon}
                label={item.label}
                to={item.path}
                active={pathname === item.path}
                collapsed={!isOpen}
                badge={item.badge}
                onClick={mobileClickHandler}
              />
            ))}
          </SidebarSection>

          <SidebarSection title="ADVERTISING" collapsed={!isOpen}>
            {advertisingItems.map((item) => (
              <SidebarItem
                key={item.path}
                icon={item.icon}
                label={item.label}
                to={item.path}
                active={pathname === item.path}
                collapsed={!isOpen}
                onClick={mobileClickHandler}
              />
            ))}
          </SidebarSection>

          <SidebarSection title="MANAGEMENT" collapsed={!isOpen}>
            {managementItems.map((item) => (
              <SidebarItem
                key={item.path}
                icon={item.icon}
                label={item.label}
                to={item.path}
                active={pathname === item.path}
                collapsed={!isOpen}
                onClick={mobileClickHandler}
              />
            ))}
          </SidebarSection>
        </div>

        <div className="mt-auto mb-4 px-3">
          <div className={cn(
            "rounded-lg p-3 text-rea-snowgun-600 transition-all hover:bg-rea-snowgun-100"
          )}>
            <SidebarItem
              icon={HelpCircle}
              label="Help"
              to="/help"
              active={pathname === "/help"}
              collapsed={!isOpen}
              onClick={mobileClickHandler}
            />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
