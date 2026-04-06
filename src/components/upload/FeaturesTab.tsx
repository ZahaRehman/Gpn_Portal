
import React from "react";
import { CardContent } from "@/components/ui/card";
import FeaturesForm from "./FeaturesForm";

interface FeaturesTabProps {
  onFeatureChange: (features: string[]) => void;
  initialFeatures?: string[];
}

const FeaturesTab = ({
  onFeatureChange,
  initialFeatures = []
}: FeaturesTabProps) => {
  return (
    <CardContent className="p-6 pt-6">
      <FeaturesForm 
        onFeatureChange={onFeatureChange}
        initialFeatures={initialFeatures}
      />
    </CardContent>
  );
};

export default FeaturesTab;
