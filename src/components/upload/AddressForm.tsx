
import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

interface AddressFormProps {
  onAddressChange?: (addressData: { [key: string]: string }) => void;
  initialData?: { [key: string]: string };
}

const AddressForm = ({ onAddressChange, initialData = {} }: AddressFormProps) => {
  const [address, setAddress] = useState({
    street: "",
    suburb: "",
    postcode: "",
    state: "",
    country: "Australia",
    latitude: "",
    longitude: ""
  });

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      const newAddress = { ...address, ...initialData };
      setAddress(newAddress);
    }
  }, [initialData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newAddress = { ...address, [name]: value };
    setAddress(newAddress);
    
    if (onAddressChange) {
      onAddressChange(newAddress);
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    const newAddress = { ...address, [name]: value };
    setAddress(newAddress);
    
    if (onAddressChange) {
      onAddressChange(newAddress);
    }
  };

  const handleVerifyOnMap = () => {
    // In a real implementation, this would open a map modal or validate coordinates
    alert("This would verify the address on a map in the production version");
  };

  const countryOptions = [
    { value: "Australia", label: "Australia" },
    { value: "United States", label: "United States" },
    { value: "United Kingdom", label: "United Kingdom" },
    { value: "Canada", label: "Canada" },
    { value: "France", label: "France" },
    { value: "Spain", label: "Spain" },
    { value: "Italy", label: "Italy" },
    { value: "Japan", label: "Japan" },
    { value: "China", label: "China" },
    { value: "Singapore", label: "Singapore" },
    { value: "New Zealand", label: "New Zealand" },
    { value: "Thailand", label: "Thailand" },
    { value: "Indonesia", label: "Indonesia" },
    { value: "Malaysia", label: "Malaysia" },
    { value: "UAE", label: "United Arab Emirates" }
  ];

  const stateOptions = {
    Australia: ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"],
    "United States": ["CA", "NY", "TX", "FL", "IL", "PA", "OH", "MI", "GA", "NC"],
    "United Kingdom": ["England", "Scotland", "Wales", "Northern Ireland"],
    // Add more countries and their states as needed
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Property Address</h3>
      <p className="text-sm text-gray-600">
        Enter the complete address of the property
      </p>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="street" className="text-gray-700">Street Address*</Label>
          <div className="relative">
            <Input
              id="street"
              name="street"
              value={address.street}
              onChange={handleInputChange}
              placeholder="e.g., 123 Main Street"
              className="border-gray-300 pl-10"
            />
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="suburb" className="text-gray-700">Suburb/City*</Label>
            <Input
              id="suburb"
              name="suburb"
              value={address.suburb}
              onChange={handleInputChange}
              placeholder="e.g., Richmond"
              className="border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="postcode" className="text-gray-700">Postcode/ZIP*</Label>
            <Input
              id="postcode"
              name="postcode"
              value={address.postcode}
              onChange={handleInputChange}
              placeholder="e.g., 3121"
              className="border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="state" className="text-gray-700">State/Province*</Label>
            <Select 
              value={address.state}
              onValueChange={(value) => handleSelectChange("state", value)}
            >
              <SelectTrigger id="state" className="border-gray-300">
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {(stateOptions[address.country as keyof typeof stateOptions] || []).map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country" className="text-gray-700">Country*</Label>
            <Select 
              value={address.country}
              onValueChange={(value) => handleSelectChange("country", value)}
            >
              <SelectTrigger id="country" className="border-gray-300">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {countryOptions.map((country) => (
                    <SelectItem key={country.value} value={country.value}>{country.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="latitude" className="text-gray-700">Latitude (Optional)</Label>
            <Input
              id="latitude"
              name="latitude"
              value={address.latitude}
              onChange={handleInputChange}
              placeholder="e.g., -37.8136"
              className="border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="longitude" className="text-gray-700">Longitude (Optional)</Label>
            <Input
              id="longitude"
              name="longitude"
              value={address.longitude}
              onChange={handleInputChange}
              placeholder="e.g., 144.9631"
              className="border-gray-300"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button 
            type="button" 
            onClick={handleVerifyOnMap}
            variant="outline"
            className="gap-2 text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100"
          >
            <MapPin className="h-4 w-4" />
            Verify on Map
          </Button>
        </div>

        <div className="bg-gray-50 rounded-md p-4 border border-gray-200 text-sm">
          <p className="text-gray-600">
            <strong>Tip:</strong> Providing accurate coordinates ensures your property appears in the correct location on maps and search results. You can find coordinates using Google Maps or our map verification tool.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AddressForm;
