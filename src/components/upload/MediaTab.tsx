
import React from "react";
import { CardContent } from "@/components/ui/card";
import MediaUpload from "./MediaUpload";
import PublishingOptions from "./PublishingOptions";

interface MediaTabProps {
  onImagesChange: (images: File[]) => void;
  onDocumentsChange: (documents: File[]) => void;
  initialImages?: any[];
  initialDocuments?: any[];
  isInternational?: boolean;
}

const MediaTab = ({
  onImagesChange,
  onDocumentsChange,
  initialImages = [],
  initialDocuments = [],
  isInternational = false
}: MediaTabProps) => {
  return (
    <CardContent className="p-6 pt-6 space-y-8">
      <MediaUpload 
        onImagesChange={onImagesChange}
        onDocumentsChange={onDocumentsChange}
        initialImages={initialImages}
        initialDocuments={initialDocuments}
      />
      
      <PublishingOptions isInternational={isInternational} />
    </CardContent>
  );
};

export default MediaTab;
