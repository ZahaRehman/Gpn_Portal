
import React from "react";
import { CardContent } from "@/components/ui/card";
import PropertyBasicInfo from "./PropertyBasicInfo";
import AddressForm from "./AddressForm";
import ContactInfoForm from "./ContactInfoForm";

interface BasicInfoTabProps {
  onBasicInfoChange: (field: string, value: any) => void;
  onAddressChange: (addressData: { [key: string]: string }) => void;
  onContactChange: (field: string, value: string) => void;
  initialBasicInfo?: any;
  initialAddress?: any;
  initialContact?: any;
}

const BasicInfoTab = ({
  onBasicInfoChange,
  onAddressChange,
  onContactChange,
  initialBasicInfo = {},
  initialAddress = {},
  initialContact = {}
}: BasicInfoTabProps) => {
  return (
    <CardContent className="p-6 pt-6 space-y-8">
      <PropertyBasicInfo 
        onValueChange={onBasicInfoChange} 
        initialData={initialBasicInfo}
      />
      
      <div className="border-t border-gray-200 pt-6">
        <AddressForm 
          onAddressChange={onAddressChange} 
          initialData={initialAddress}
        />
      </div>
      
      <div className="border-t border-gray-200 pt-6">
        <ContactInfoForm 
          onValueChange={onContactChange}
          initialData={initialContact}
        />
      </div>
    </CardContent>
  );
};

export default BasicInfoTab;
