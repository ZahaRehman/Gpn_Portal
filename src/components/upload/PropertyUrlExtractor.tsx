
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Wand2 } from "lucide-react";

interface PropertyUrlExtractorProps {
  onExtractedData: (data: any) => void;
}

const PropertyUrlExtractor = ({ onExtractedData }: PropertyUrlExtractorProps) => {
  const [url, setUrl] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  
  const handleExtract = async () => {
    if (!url) {
      toast.error("Please enter a property URL");
      return;
    }
    
    setIsExtracting(true);
    
    try {
      // This is a mock implementation - in a real app, you would call an API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock extracted data
      const mockData = {
        title: "Spacious 3-Bedroom Apartment with Ocean Views",
        propertyType: "Apartment",
        price: "$750,000",
        address: "42 Beach Road, Bondi, NSW 2026",
        description: "Beautiful apartment with stunning ocean views, recently renovated with high-end finishes throughout. Located just minutes from Bondi Beach.",
        bedrooms: "3",
        bathrooms: "2",
        parking: "1",
        features: ["Air Conditioning", "Built-in Wardrobes", "Balcony", "Ocean Views", "Security Building"],
        images: [
          "https://images.unsplash.com/photo-1580587771525-78b9dba3b914",
          "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
          "https://images.unsplash.com/photo-1560184897-ae75f418493e"
        ],
        landSize: "N/A",
        buildingSize: "120",
        yearBuilt: "2015"
      };
      
      onExtractedData(mockData);
      toast.success("Property details extracted successfully");
      
      // Switch to the extracted data tab - using querySelectorAll to be more specific
      const extractTab = document.querySelectorAll('[data-value="extract"]');
      if (extractTab && extractTab[0]) {
        (extractTab[0] as HTMLElement).click();
      }
      
    } catch (error) {
      console.error("Error extracting property details:", error);
      toast.error("Failed to extract property details. Please try again.");
    } finally {
      setIsExtracting(false);
    }
  };
  
  return (
    <div>
      <h2 className="text-xl font-medium text-gray-900 mb-4">AI-Powered Data Extraction</h2>
      <p className="text-gray-600 mb-4">
        Save time by pasting a URL from an existing property listing. Our AI will extract all available details.
      </p>
      
      <div className="flex flex-col md:flex-row gap-3">
        <Input
          type="url"
          placeholder="https://www.realestate.com.au/property/..."
          className="flex-1"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button
          onClick={handleExtract}
          disabled={isExtracting}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 md:w-auto w-full"
        >
          <Wand2 className="h-4 w-4" />
          {isExtracting ? "Extracting..." : "Extract Details"}
        </Button>
      </div>
      
      <p className="text-xs text-gray-500 mt-2">
        Works with realestate.com.au, domain.com.au, zillow.com, rightmove.co.uk and more.
      </p>
      
      <div className="mt-4 flex items-center">
        <div className="text-xs text-gray-600 mr-2">AI Confidence:</div>
        <div className="h-2 bg-gray-200 rounded-full w-20">
          <div className="h-2 bg-green-500 rounded-full" style={{ width: "75%" }}></div>
        </div>
        <div className="text-xs text-gray-600 ml-2">75%</div>
      </div>
    </div>
  );
};

export default PropertyUrlExtractor;
