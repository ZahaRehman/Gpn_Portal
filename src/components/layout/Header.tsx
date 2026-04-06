
import { useState, useEffect } from "react";
import { Bell, Menu, User, LogOut, Settings, Home, Upload, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface HeaderProps {
  toggleSidebar: () => void;
  isLoggedIn: boolean;
  showSearch?: boolean;
  sidebarOpen?: boolean;
}

export const Header = ({ toggleSidebar, isLoggedIn, showSearch, sidebarOpen = false }: HeaderProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Get user email if logged in
    if (isLoggedIn) {
      const getUserEmail = async () => {
        const { data } = await supabase.auth.getUser();
        if (data?.user?.email) {
          setUserEmail(data.user.email);
        }
      };
      getUserEmail();
    } else {
      setUserEmail(null);
    }
  }, [isLoggedIn]);

  const handleLogout = async () => {
    try {
      // Clear ALL React Query cache to remove any cached Supabase data
      queryClient.clear();
      
      // Clear ALL localStorage data
      localStorage.clear();
      
      // Clear ALL sessionStorage data
      sessionStorage.clear();
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error("Error logging out");
        return;
      }
      
      // Reset user email state
      setUserEmail(null);
      
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("An error occurred while logging out");
    }
  };

  return (
    <header className={`bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 transition-all duration-300 ${
      sidebarOpen ? 'lg:ml-64' : 'lg:ml-[70px]'
    }`}>
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={toggleSidebar}
          className="lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>
        
        {/* Show branding when sidebar is closed or on mobile, hide when sidebar is open on desktop */}
        {(!sidebarOpen && (
          <div className="flex items-center gap-2 flex-shrink-0">
            <img 
              src="/rea-group-logo.svg" 
              alt="REA Group Logo" 
              className="h-12 object-contain"
            />
          </div>
        )) || window.innerWidth < 1024 && (
          <div className="flex items-center gap-2 flex-shrink-0 lg:hidden">
            <div className="w-8 h-8 bg-rea-red rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">REA</span>
            </div>
            <span className="font-bold text-lg text-rea-snowgun-700">GPN</span>
            <span className="text-rea-snowgun-500 hidden xs:inline-block sm:inline">Publishing Portal</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        {isLoggedIn ? (
          <>
            {/* <Button variant="ghost" size="sm">
              <Bell className="h-5 w-5" />
            </Button> */}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  <span className="hidden sm:inline">Account</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                 <DropdownMenuItem>My Account</DropdownMenuItem>
                {userEmail && (
                  <div className="px-2 py-1.5 text-sm text-rea-snowgun-500 truncate">
                    {userEmail}
                  </div>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 text-red-600">
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <>
            <Button 
              variant="ghost" 
              asChild
              className="text-gray-700 hover:text-gray-900 font-medium"
            >
              <Link to="/faq">FAQ</Link>
            </Button>
            <Button 
              variant="ghost" 
              asChild
              className="text-gray-700 hover:text-gray-900 font-medium"
            >
              <Link to="/login">Log In</Link>
            </Button>
            <Button 
              asChild 
              className="bg-rea-red hover:bg-rea-red/90 text-white font-medium px-4 py-2 rounded-md"
            >
              <Link to="/signup">Sign Up</Link>
            </Button>
          </>
        )}
      </div>
    </header>
  );
};
