
import { ReactNode, useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";

interface PageLayoutProps {
  children: ReactNode;
  title: string;
  description?: string;
  showSearch?: boolean;
}

const PageLayout = ({ 
  children, 
  title, 
  description, 
  showSearch = false,
}: PageLayoutProps) => {
  
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    // Check if this is the first visit to upload page
    const isFirstVisit = sessionStorage.getItem("firstVisitToUpload");
    return !isFirstVisit; // If first visit, sidebar should be closed
  });
  
  useEffect(() => {
    // If user is on first visit, keep sidebar closed
    const isFirstVisit = sessionStorage.getItem("firstVisitToUpload");
    if (isFirstVisit) {
      setSidebarOpen(false);
    }
  }, []);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
    
    // Clear the first visit flag when user manually toggles
    if (sessionStorage.getItem("firstVisitToUpload")) {
      sessionStorage.removeItem("firstVisitToUpload");
    }
  };
  
  return (
    <div className="min-h-screen bg-rea-snowgun-50">
      <Header 
        toggleSidebar={toggleSidebar} 
        isLoggedIn={true} 
        showSearch={showSearch} 
        sidebarOpen={sidebarOpen}
      />
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
      <MainContent sidebarOpen={sidebarOpen}>
        {(title || description) && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-rea-snowgun-800">{title}</h1>
            {description && (
              <p className="text-rea-snowgun-500">{description}</p>
            )}
          </div>
        )}
        {children}
      </MainContent>
    </div>
  );
};

export default PageLayout;
