
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { CalendarIcon, Plus, X } from "lucide-react";

interface FeaturesFormProps {
  onFeatureChange?: (features: string[]) => void;
  initialFeatures?: string[];
}

const FeaturesForm = ({ onFeatureChange, initialFeatures = [] }: FeaturesFormProps) => {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(initialFeatures);
  const [customFeature, setCustomFeature] = useState("");
  const [inspectionDates, setInspectionDates] = useState<Date[]>([]);
  const [inspectionTime, setInspectionTime] = useState<string>("");
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [virtualTourUrl, setVirtualTourUrl] = useState<string>("");
  const [selectedPropertyType, setSelectedPropertyType] = useState<string>("residential");

  useEffect(() => {
    if (onFeatureChange) {
      onFeatureChange(selectedFeatures);
    }
  }, [selectedFeatures, onFeatureChange]);

  const toggleFeature = (feature: string) => {
    if (selectedFeatures.includes(feature)) {
      setSelectedFeatures(selectedFeatures.filter(f => f !== feature));
    } else {
      setSelectedFeatures([...selectedFeatures, feature]);
    }
  };

  const addCustomFeature = () => {
    if (customFeature.trim() && !selectedFeatures.includes(customFeature.trim())) {
      setSelectedFeatures([...selectedFeatures, customFeature.trim()]);
      setCustomFeature("");
    }
  };

  const removeFeature = (feature: string) => {
    setSelectedFeatures(selectedFeatures.filter(f => f !== feature));
  };

  const addInspectionDate = (date: Date | undefined) => {
    if (date && !inspectionDates.some(d => d.toDateString() === date.toDateString())) {
      setInspectionDates([...inspectionDates, date]);
    }
  };

  const removeInspectionDate = (date: Date) => {
    setInspectionDates(inspectionDates.filter(d => d.toDateString() !== date.toDateString()));
  };

  // Feature categories by property type
  const featureCategories = {
    residential: [
      {
        name: "Interior",
        features: [
          "Air Conditioning", "Built-in Wardrobes", "Dishwasher", "Ensuite", 
          "Fireplace", "Study", "Gym", "Walk-in Closet", "High Ceilings"
        ]
      },
      {
        name: "Exterior",
        features: [
          "Garden", "Pool", "Tennis Court", "Balcony", "Patio", 
          "BBQ Area", "Garage", "Carport", "Deck"
        ]
      },
      {
        name: "Connectivity",
        features: [
          "Internet", "Alarm System", "Smart Home Features", "Intercom", 
          "Cable/Satellite", "NBN Connected"
        ]
      },
      {
        name: "Eco-Friendly",
        features: [
          "Solar Panels", "Rainwater Tank", "Energy Efficient Design", 
          "Double Glazed Windows", "Water Saving Features"
        ]
      }
    ],
    apartment: [
      {
        name: "Building Features",
        features: [
          "Elevator", "Security Building", "Swimming Pool", "Gym", 
          "Rooftop Terrace", "Concierge", "Shared Garden", "Parking"
        ]
      },
      {
        name: "Interior",
        features: [
          "Air Conditioning", "Built-in Wardrobes", "Dishwasher", "Ensuite", 
          "Study Nook", "Floor-to-ceiling Windows", "Storage Cage"
        ]
      },
      {
        name: "Connectivity",
        features: [
          "Internet", "Alarm System", "Smart Home Features", "Intercom", 
          "Cable/Satellite", "NBN Connected"
        ]
      },
      {
        name: "Views",
        features: [
          "City Views", "Ocean Views", "Park Views", "River Views", "Mountain Views"
        ]
      }
    ],
    land: [
      {
        name: "Land Features",
        features: [
          "Flat Land", "Sloping Block", "Corner Block", "Cul-de-sac", 
          "Bush Setting", "Waterfront", "Mountain Views", "River Views"
        ]
      },
      {
        name: "Infrastructure",
        features: [
          "Power Connected", "Water Connected", "Sewerage Connected", 
          "NBN Available", "Gas Available", "Road Access"
        ]
      },
      {
        name: "Development",
        features: [
          "DA Approved", "Cleared Land", "Fenced", "Shed", 
          "Subdivision Potential", "Building Plans Available"
        ]
      },
      {
        name: "Environment",
        features: [
          "Mature Trees", "Creek/Stream", "Conservation Area", 
          "Agricultural Land", "Fruit Trees", "Vineyard"
        ]
      }
    ],
    commercial: [
      {
        name: "Building Features",
        features: [
          "Air Conditioning", "Heating", "Elevator", "Disabled Access", 
          "Security System", "Fire Sprinklers", "Loading Dock"
        ]
      },
      {
        name: "Business Type",
        features: [
          "Office", "Retail", "Warehouse", "Industrial", "Medical", 
          "Restaurant", "Hotel", "Mixed Use"
        ]
      },
      {
        name: "Infrastructure",
        features: [
          "Parking", "Storage", "Kitchen", "Bathroom", "Meeting Rooms", 
          "Reception Area", "Signage Opportunities"
        ]
      },
      {
        name: "Lease Details",
        features: [
          "Tenant in Place", "Long Lease", "Net Lease", "Triple Net", 
          "Lease Options", "High Yield"
        ]
      }
    ]
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Features & Amenities</h3>
      <p className="text-sm text-gray-600">
        Highlight the key features of your property to attract potential buyers
      </p>

      <div className="space-y-6">
        <div>
          <h4 className="font-medium text-gray-800 mb-3">Property Type</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: "residential", label: "Residential" },
              { id: "apartment", label: "Apartment" },
              { id: "land", label: "Land" },
              { id: "commercial", label: "Commercial" }
            ].map((type) => (
              <div 
                key={type.id}
                onClick={() => setSelectedPropertyType(type.id)}
                className={`border rounded-md p-4 text-center cursor-pointer transition-colors ${
                  selectedPropertyType === type.id 
                    ? "bg-blue-50 border-blue-500 text-blue-700" 
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                {type.label}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-md border border-gray-200">
          <Tabs defaultValue={featureCategories[selectedPropertyType as keyof typeof featureCategories][0].name.toLowerCase()}>
            <TabsList className="w-full border-b border-gray-200 rounded-t-md rounded-b-none">
              {featureCategories[selectedPropertyType as keyof typeof featureCategories].map((category) => (
                <TabsTrigger 
                  key={category.name}
                  value={category.name.toLowerCase()} 
                  className="flex-1"
                >
                  {category.name}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {featureCategories[selectedPropertyType as keyof typeof featureCategories].map((category) => (
              <TabsContent key={category.name} value={category.name.toLowerCase()} className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {category.features.map((feature) => (
                    <div 
                      key={feature}
                      onClick={() => toggleFeature(feature)}
                      className={`
                        border rounded-md p-3 flex items-center justify-between cursor-pointer transition-all
                        ${selectedFeatures.includes(feature) 
                          ? "bg-blue-50 border-blue-500 text-blue-700" 
                          : "border-gray-200 hover:bg-gray-50"}
                      `}
                    >
                      <span>{feature}</span>
                      {selectedFeatures.includes(feature) && (
                        <svg className="h-4 w-4 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <div>
          <h4 className="font-medium text-gray-800 mb-3">Custom Features</h4>
          <div className="flex gap-2">
            <Input
              value={customFeature}
              onChange={(e) => setCustomFeature(e.target.value)}
              placeholder="Add custom feature"
              className="flex-1"
            />
            <Button
              onClick={addCustomFeature}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={!customFeature.trim()}
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
        </div>

        {selectedFeatures.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-800 mb-3">Selected Features</h4>
            <div className="flex flex-wrap gap-2">
              {selectedFeatures.map((feature) => (
                <span
                  key={feature}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                >
                  {feature}
                  <button
                    type="button"
                    onClick={() => removeFeature(feature)}
                    className="ml-1.5 h-4 w-4 rounded-full inline-flex items-center justify-center text-blue-600 hover:bg-blue-200 hover:text-blue-800 focus:outline-none"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-gray-200 pt-6">
          <h4 className="font-medium text-gray-800 mb-4">Open House & Inspections</h4>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="inspectionDate" className="text-sm font-medium text-gray-700">
                  Add Inspection Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button 
                      variant="outline" 
                      id="inspectionDate"
                      className="w-full justify-start text-left border-gray-300 text-gray-800 font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      <span>Select date</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      onSelect={addInspectionDate}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="inspectionTime" className="text-sm font-medium text-gray-700">
                  Inspection Time
                </label>
                <Input
                  id="inspectionTime"
                  type="time"
                  value={inspectionTime}
                  onChange={(e) => setInspectionTime(e.target.value)}
                  className="border-gray-300"
                />
              </div>
            </div>
            
            {inspectionDates.length > 0 && (
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-2">Scheduled Inspections</h5>
                <div className="space-y-2">
                  {inspectionDates.map((date, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-md"
                    >
                      <span>{format(date, 'PPP')} {inspectionTime ? `at ${inspectionTime}` : ''}</span>
                      <button
                        type="button"
                        onClick={() => removeInspectionDate(date)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h4 className="font-medium text-gray-800 mb-4">Virtual Tours & Videos</h4>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="videoUrl" className="text-sm font-medium text-gray-700">
                Property Video URL (YouTube or Vimeo)
              </label>
              <Input
                id="videoUrl"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="border-gray-300"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="virtualTourUrl" className="text-sm font-medium text-gray-700">
                360° Virtual Tour URL
              </label>
              <Input
                id="virtualTourUrl"
                type="url"
                placeholder="https://my.matterport.com/show/..."
                value={virtualTourUrl}
                onChange={(e) => setVirtualTourUrl(e.target.value)}
                className="border-gray-300"
              />
              <p className="text-xs text-gray-500">
                Supports Matterport, VPiX, or any embedded virtual tour.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h4 className="font-medium text-gray-800 mb-4">Additional Description</h4>
          <Textarea
            placeholder="Add any additional information about the property features that you'd like to highlight..."
            className="min-h-[120px]"
          />
        </div>
      </div>
    </div>
  );
};

export default FeaturesForm;
