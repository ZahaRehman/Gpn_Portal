
import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";

// Import the components
import BasicInfoTab from "./BasicInfoTab";
import FeaturesTab from "./FeaturesTab";
import MediaTab from "./MediaTab";
import FormFooter from "./FormFooter";

type AddPropertyProps = {
  isInternational?: boolean;
  initialData?: any;
  onFormDataChange?: () => void;
};

export const AddProperty = ({ isInternational = false, initialData = null, onFormDataChange }: AddPropertyProps) => {
  const [activeTab, setActiveTab] = useState("basicInfo");
  const [formData, setFormData] = useState({
    basicInfo: {},
    address: {},
    contact: {},
    features: [],
    media: {
      images: [],
      documents: []
    }
  });

  // Update formData if initialData is provided (from URL extraction)
  useEffect(() => {
    if (initialData) {
      const mappedData = {
        basicInfo: {
          propertyTitle: initialData.title,
          propertyType: initialData.propertyType,
          description: initialData.description,
          bedrooms: initialData.bedrooms,
          bathrooms: initialData.bathrooms,
          parking: initialData.parking,
          landSize: initialData.landSize,
          buildingSize: initialData.buildingSize,
          yearBuilt: initialData.yearBuilt,
          price: initialData.price,
          // Add other fields as needed
        },
        address: {
          street: initialData.address?.split(',')[0] || '',
          suburb: initialData.address?.split(',')[1]?.trim() || '',
          postcode: initialData.address?.match(/\d{4,}/) ? initialData.address.match(/\d{4,}/)[0] : '',
          state: initialData.address?.match(/[A-Z]{2,3}/) ? initialData.address.match(/[A-Z]{2,3}/)[0] : '',
          country: 'Australia',
        },
        contact: {},
        features: initialData.features || [],
        media: {
          images: initialData.images || [],
          documents: []
        }
      };
      
      setFormData(mappedData);
      toast.success("Form populated with extracted data");
    }
  }, [initialData]);

  const handleBasicInfoChange = (field: string, value: any) => {
    setFormData({
      ...formData,
      basicInfo: {
        ...formData.basicInfo,
        [field]: value
      }
    });
    
    if (onFormDataChange) {
      onFormDataChange();
    }
  };

  const handleAddressChange = (addressData: { [key: string]: string }) => {
    setFormData({
      ...formData,
      address: addressData
    });
    
    if (onFormDataChange) {
      onFormDataChange();
    }
  };

  const handleContactChange = (field: string, value: string) => {
    setFormData({
      ...formData,
      contact: {
        ...formData.contact,
        [field]: value
      }
    });
    
    if (onFormDataChange) {
      onFormDataChange();
    }
  };

  const handleFeaturesChange = (features: string[]) => {
    setFormData({
      ...formData,
      features
    });
    
    if (onFormDataChange) {
      onFormDataChange();
    }
  };

  const handleImagesChange = (images: File[]) => {
    setFormData({
      ...formData,
      media: {
        ...formData.media,
        images
      }
    });
    
    if (onFormDataChange) {
      onFormDataChange();
    }
  };

  const handleDocumentsChange = (documents: File[]) => {
    setFormData({
      ...formData,
      media: {
        ...formData.media,
        documents
      }
    });
    
    if (onFormDataChange) {
      onFormDataChange();
    }
  };

  const handleSubmit = () => {
    console.log("Submitting property data:", formData);
    toast.success("Property has been successfully submitted!");
    // In a real application, this would send the data to an API
  };

  const handleSaveAsDraft = () => {
    console.log("Saving property as draft:", formData);
    toast.success("Property saved as draft");
    // In a real application, this would save the draft to localStorage or an API
  };

  const handlePreview = () => {
    console.log("Previewing property:", formData);
    toast.success("Opening property preview");
    // In a real application, this would open a preview modal or new tab
  };

  return (
    <div className="space-y-8">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 mb-8">
          <TabsTrigger value="basicInfo" className="flex items-center gap-2">
            Basic Information
          </TabsTrigger>
          <TabsTrigger value="features" className="flex items-center gap-2">
            Features & Amenities
          </TabsTrigger>
          <TabsTrigger value="media" className="flex items-center gap-2">
            Media & Documents
          </TabsTrigger>
        </TabsList>
        
        {/* Tab 1: Basic Information (includes Address & Contact) */}
        <TabsContent value="basicInfo">
          <Card className="border-gray-200 shadow-sm">
            <BasicInfoTab 
              onBasicInfoChange={handleBasicInfoChange}
              onAddressChange={handleAddressChange}
              onContactChange={handleContactChange}
              initialBasicInfo={formData.basicInfo}
              initialAddress={formData.address}
              initialContact={formData.contact}
            />
            <CardFooter className="pt-4 px-6 pb-6 border-t border-gray-200">
              <FormFooter 
                activeTab={activeTab}
                nextTab="features"
                onTabChange={setActiveTab}
                onSaveAsDraft={handleSaveAsDraft}
              />
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Tab 2: Features & Amenities */}
        <TabsContent value="features">
          <Card className="border-gray-200 shadow-sm">
            <FeaturesTab 
              onFeatureChange={handleFeaturesChange}
              initialFeatures={formData.features}
            />
            <CardFooter className="pt-4 px-6 pb-6 border-t border-gray-200">
              <FormFooter 
                activeTab={activeTab}
                previousTab="basicInfo"
                nextTab="media"
                onTabChange={setActiveTab}
                onSaveAsDraft={handleSaveAsDraft}
              />
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Tab 3: Media & Documents with Publishing Options */}
        <TabsContent value="media">
          <Card className="border-gray-200 shadow-sm">
            <MediaTab 
              onImagesChange={handleImagesChange}
              onDocumentsChange={handleDocumentsChange}
              initialImages={formData.media.images}
              initialDocuments={formData.media.documents}
              isInternational={isInternational}
            />
            <CardFooter className="pt-4 px-6 pb-6 border-t border-gray-200">
              <FormFooter 
                activeTab={activeTab}
                previousTab="features"
                onTabChange={setActiveTab}
                onSaveAsDraft={handleSaveAsDraft}
                onPreview={handlePreview}
                onSubmit={handleSubmit}
                showSubmitButton={true}
              />
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AddProperty;
