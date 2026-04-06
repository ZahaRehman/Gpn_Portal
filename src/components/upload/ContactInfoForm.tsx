
import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Mail, Phone, MessageSquare } from "lucide-react";

interface ContactInfoFormProps {
  onValueChange?: (field: string, value: string) => void;
  initialData?: { [key: string]: string };
}

const ContactInfoForm = ({ onValueChange, initialData = {} }: ContactInfoFormProps) => {
  const [contactData, setContactData] = useState({
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    preferredContact: ""
  });

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setContactData(prevData => ({ ...prevData, ...initialData }));
    }
  }, [initialData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setContactData(prev => ({ ...prev, [name]: value }));
    
    if (onValueChange) {
      onValueChange(name, value);
    }
  };

  const handleSelectChange = (value: string, field: string) => {
    setContactData(prev => ({ ...prev, [field]: value }));
    
    if (onValueChange) {
      onValueChange(field, value);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Contact Information</h3>
      <p className="text-sm text-gray-600">
        Provide contact details for inquiries about this property
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="contactName">Contact Name</Label>
          <Input
            id="contactName"
            name="contactName"
            value={contactData.contactName}
            placeholder="e.g., John Smith"
            onChange={handleInputChange}
            className="border-gray-300"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="contactEmail">Contact Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="contactEmail"
              name="contactEmail"
              type="email"
              value={contactData.contactEmail}
              placeholder="e.g., john@example.com"
              onChange={handleInputChange}
              className="pl-10 border-gray-300"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="contactPhone">Contact Phone</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="contactPhone"
              name="contactPhone"
              value={contactData.contactPhone}
              placeholder="e.g., +61 412 345 678"
              onChange={handleInputChange}
              className="pl-10 border-gray-300"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="preferredContact">Preferred Contact Method</Label>
          <Select 
            value={contactData.preferredContact}
            onValueChange={(value) => handleSelectChange(value, "preferredContact")}
          >
            <SelectTrigger id="preferredContact" className="border-gray-300">
              <SelectValue placeholder="Select preferred method" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="email">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </div>
                </SelectItem>
                <SelectItem value="phone">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span>Phone</span>
                  </div>
                </SelectItem>
                <SelectItem value="whatsapp">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </div>
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default ContactInfoForm;
