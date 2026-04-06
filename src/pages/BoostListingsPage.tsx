import { useState } from "react";
import { Rocket } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { ComingSoonCard } from "@/components/ui/ComingSoonCard";

const BoostListingsPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header toggleSidebar={toggleSidebar} isLoggedIn={true} showSearch={false} sidebarOpen={sidebarOpen} />
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
      <MainContent sidebarOpen={sidebarOpen}>
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-foreground">Boost Listings</h1>
          <p className="text-muted-foreground mt-2">
            Enhance visibility for your properties
          </p>
        </div>

        <ComingSoonCard
          title="Coming Soon"
          description="Premium advertising features to boost your property visibility are on the way."
          badge="Coming Soon"
          icon={Rocket}
        />
      </MainContent>
    </div>
  );
};

export default BoostListingsPage;
