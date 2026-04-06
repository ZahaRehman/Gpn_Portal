
import React from "react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const BoostOption = () => {
  return (
    <div className="flex flex-col sm:flex-row items-center p-4 border border-blue-200 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors gap-4">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <h5 className="font-medium text-gray-800">Boost Your Listing</h5>
        </div>
        <p className="text-sm text-gray-600">Get 5x more visibility with premium placement</p>
        <p className="text-xs text-gray-500 mt-1">This boost lasts for 90 days. No auto-renewal after expiry.</p>
      </div>
      <div>
        <Button variant="outline" className="text-blue-600 border-blue-300 bg-white hover:bg-blue-50 whitespace-nowrap">
          $25 for 90 days
        </Button>
      </div>
    </div>
  );
};

export default BoostOption;
