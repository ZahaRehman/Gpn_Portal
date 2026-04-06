import { useState } from "react";
import PageLayout from "@/components/layout/PageLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgentsConfigurationTab } from "@/components/configure/AgentsConfigurationTab";
import { Users, Mail, Settings, Loader2 } from "lucide-react";
import { PageHelpButton } from "@/components/help/PageHelpButton";
import { configurePageHelp } from "@/components/help/helpContent";
import { useRequireAuth } from "@/hooks/useRequireAuth";

const ConfigureListingsPage = () => {
  const { isLoading } = useRequireAuth();
  const [activeTab, setActiveTab] = useState("agents");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-rea-snowgun-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageLayout
      title="Configure Listings"
      description="Set up your listing preferences and default configurations"
    >
      <div className="flex justify-end mb-4">
        <PageHelpButton
          pageTitle={configurePageHelp.title}
          pageDescription={configurePageHelp.description}
          sections={configurePageHelp.sections.map((s, i) => ({
            ...s,
            icon: i === 0 ? <Users className="h-4 w-4 text-blue-600" /> : 
                  i === 1 ? <Mail className="h-4 w-4 text-blue-600" /> : 
                  <Settings className="h-4 w-4 text-blue-600" />
          }))}
        />
      </div>
      <div className="max-w-6xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-1">
            <TabsTrigger value="agents">Agents Information</TabsTrigger>
          </TabsList>
          
          <TabsContent value="agents" className="mt-6">
            <AgentsConfigurationTab />
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
};

export default ConfigureListingsPage;