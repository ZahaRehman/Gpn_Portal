
import React from "react";
import { Button } from "@/components/ui/button";
import RadioGroup from "./RadioGroup";
import InternationalPortals from "./InternationalPortals";
import BoostOption from "./BoostOption";

interface PublishingOptionsProps {
  isInternational?: boolean;
}

const PublishingOptions = ({ isInternational = false }: PublishingOptionsProps) => {
  return (
    <div className="border-t border-gray-200 pt-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Publishing Options</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <RadioGroup />
        </div>
        
        <div className="space-y-4">
          <BoostOption />
        </div>
      </div>
      
      {isInternational && <InternationalPortals />}
      
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <input 
            type="checkbox" 
            id="termsAgree"
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="termsAgree" className="text-sm text-gray-700">
            I confirm that all information is accurate and I have the right to publish this property
          </label>
        </div>
      </div>
    </div>
  );
};

export default PublishingOptions;
