import React from "react";
import PageLayout from "@/components/layout/PageLayout";
import { BulkUpload } from "@/components/upload/BulkUpload";
import { PageHelpButton } from "@/components/help/PageHelpButton";
import PublishingGuide from "@/components/upload/PublishingGuide";
import { Globe, Loader2 } from "lucide-react";
import { partnerPortals } from "@/data/faqData";
import { useRequireAuth } from "@/hooks/useRequireAuth";

const UploadPage = () => {
  const { isLoading } = useRequireAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-rea-snowgun-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageLayout
      title="Bulk Upload & Auto Feed"
      description="Upload your property XML files or set up an automated SFTP feed."
    >
      {/* Portal Sites Info */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 flex-wrap">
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

      <div className="flex justify-end mb-4">
        <PageHelpButton
          pageTitle="How XML Publishing Works"
          pageDescription="Your uploaded XML file represents your complete active inventory. Our system syncs your listings to the REA portal based on what's in your file."
          pulseOnMount={true}
        >
          <PublishingGuide isCompact />
        </PageHelpButton>
      </div>

      <BulkUpload />
    </PageLayout>
  );
};

export default UploadPage;
