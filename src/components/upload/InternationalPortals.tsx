
import React from "react";

const InternationalPortals = () => {
  const portals = ["REA Australia", "Domain", "Property Finder", "Rightmove", "Juwai", "Zoopla"];
  
  return (
    <div className="mt-6 border-t border-gray-200 pt-6">
      <h4 className="font-medium text-gray-800 mb-4">International Distribution</h4>
      <p className="text-sm text-gray-600 mb-3">
        Your listing will be distributed to these international portals:
      </p>
      
      <div className="flex flex-wrap gap-2">
        {portals.map((portal) => (
          <span 
            key={portal} 
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
          >
            {portal}
          </span>
        ))}
      </div>
    </div>
  );
};

export default InternationalPortals;
