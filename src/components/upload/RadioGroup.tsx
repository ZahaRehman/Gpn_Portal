
import React from "react";

const RadioGroup = () => {
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <input 
          type="radio" 
          id="publishNow" 
          name="publishOption" 
          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
          defaultChecked 
        />
        <label htmlFor="publishNow" className="text-sm text-gray-700">
          Publish Immediately
        </label>
      </div>
      
      <div className="flex items-center space-x-2">
        <input 
          type="radio" 
          id="scheduleLater" 
          name="publishOption"
          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" 
        />
        <label htmlFor="scheduleLater" className="text-sm text-gray-700">
          Schedule Publication
        </label>
      </div>
      
      <div className="flex items-center space-x-2">
        <input 
          type="radio" 
          id="saveAsDraft" 
          name="publishOption"
          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" 
        />
        <label htmlFor="saveAsDraft" className="text-sm text-gray-700">
          Save as Draft
        </label>
      </div>
    </div>
  );
};

export default RadioGroup;
