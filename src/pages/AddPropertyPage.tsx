import { useState } from "react";
import { Building2, Globe } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { ComingSoonCard } from "@/components/ui/ComingSoonCard";
import { partnerPortals } from "@/data/faqData";

const AddPropertyPage = () => {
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
          <h1 className="text-3xl font-semibold text-foreground">Add Property</h1>
          <p className="text-muted-foreground mt-2">List a single property manually</p>

          {/* Portal Sites Info */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4 flex-wrap">
            <div className="flex items-center gap-2 flex-shrink-0">
              <Globe className="h-4 w-4 text-primary" />
              <span className="whitespace-nowrap">Publishing to:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {partnerPortals.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                >
                  {portal.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        <ComingSoonCard
          title="Single Property Upload"
          description="Manual property upload functionality is currently being developed. Use the bulk upload feature via SFTP in the meantime."
          badge="In Development"
          icon={Building2}
        />
      </MainContent>
    </div>
  );
};

export default AddPropertyPage;
