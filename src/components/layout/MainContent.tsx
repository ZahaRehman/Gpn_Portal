
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface MainContentProps {
  children: ReactNode;
  sidebarOpen: boolean;
}

export const MainContent = ({ children, sidebarOpen }: MainContentProps) => {
  return (
    <main 
      className={cn(
        "transition-all duration-300 pt-20 min-h-screen",
        sidebarOpen 
          ? "lg:pl-64" 
          : "lg:pl-[70px]"
      )}
    >
      <div className="container mx-auto p-6">
        {children}
      </div>
    </main>
  );
};

export default MainContent;
