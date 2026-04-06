
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { CalendarIcon, MapPin } from "lucide-react";

interface PropertyBasicInfoProps {
  onValueChange?: (field: string, value: string | boolean | Date) => void;
  initialData?: any;
}

const PropertyBasicInfo = ({ onValueChange, initialData = {} }: PropertyBasicInfoProps) => {
  const [listingType, setListingType] = useState(initialData.listingType || "sale");
  const [expiryDate, setExpiryDate] = useState<Date | undefined>(initialData.expiryDate);
  const [hidePrice, setHidePrice] = useState(initialData.hidePrice || false);
  const [propertyType, setPropertyType] = useState(initialData.propertyType || "");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (onValueChange) {
      onValueChange(e.target.name, e.target.value);
    }
  };

  const handleSelectChange = (value: string, field: string) => {
    if (field === "propertyType") {
      setPropertyType(value);
    }
    
    if (onValueChange) {
      onValueChange(field, value);
    }
  };

  const handleListingTypeChange = (value: string) => {
    setListingType(value);
    if (onValueChange) {
      onValueChange("listingType", value);
    }
  };

  const handleExpiryDateChange = (date: Date | undefined) => {
    setExpiryDate(date);
    if (date && onValueChange) {
      onValueChange("expiryDate", date);
    }
  };

  const handleHidePriceChange = (checked: boolean) => {
    setHidePrice(checked);
    if (onValueChange) {
      onValueChange("hidePrice", checked);
    }
  };

  // Property type specific fields
  const showBedBath = propertyType !== "land" && propertyType !== "commercial";
  const showLandSize = propertyType !== "apartment";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="propertyTitle" className="text-gray-700">Property Title*</Label>
        <Input
          id="propertyTitle"
          name="propertyTitle"
          placeholder="e.g., Spacious Family Home with Pool"
          value={initialData.propertyTitle || ""}
          onChange={handleInputChange}
          className="border-gray-300"
        />
        <p className="text-xs text-gray-500">
          Max 100 characters. Include key features to attract international buyers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="propertyType" className="text-gray-700">Property Type*</Label>
          <Select 
            value={propertyType} 
            onValueChange={(value) => handleSelectChange(value, "propertyType")}
          >
            <SelectTrigger id="propertyType" className="border-gray-300">
              <SelectValue placeholder="Select property type" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
                <SelectItem value="land">Land</SelectItem>
                <SelectItem value="villa">Villa</SelectItem>
                <SelectItem value="townhouse">Townhouse</SelectItem>
                <SelectItem value="penthouse">Penthouse</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-gray-700">Listing Type*</Label>
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <input
                type="radio"
                id="sale"
                name="listingType"
                value="sale"
                checked={listingType === "sale"}
                onChange={() => handleListingTypeChange("sale")}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <Label htmlFor="sale" className="text-sm cursor-pointer">For Sale</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="radio"
                id="rent"
                name="listingType"
                value="rent"
                checked={listingType === "rent"}
                onChange={() => handleListingTypeChange("rent")}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <Label htmlFor="rent" className="text-sm cursor-pointer">For Rent</Label>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-gray-700">Description*</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Describe this property in detail, highlighting key features, renovations, and neighborhood amenities..."
          rows={5}
          value={initialData.description || ""}
          onChange={handleInputChange}
          className="min-h-[150px] border-gray-300"
        />
        <p className="text-xs text-gray-500">
          Detailed description helps buyers imagine living in this property. Include unique features, recent renovations, and nearby amenities.
        </p>
      </div>

      <div>
        <Label htmlFor="expiryDate" className="text-gray-700 block mb-2">Listing Expiry Date (Optional)</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              id="expiryDate"
              className="w-full md:w-[280px] justify-start text-left border-gray-300 text-gray-800 font-normal"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {expiryDate ? format(expiryDate, 'PPP') : <span>Select expiry date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={expiryDate}
              onSelect={handleExpiryDateChange}
              initialFocus
              disabled={(date) => date < new Date()}
            />
          </PopoverContent>
        </Popover>
        <p className="text-xs text-gray-500 mt-1">
          Your listing will automatically expire on this date if not renewed.
        </p>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h4 className="font-medium text-gray-800 mb-4">Price Information</h4>

        <div className="flex items-center space-x-4 mb-4">
          <div className="flex items-center space-x-2">
            <Switch 
              id="hidePrice" 
              checked={hidePrice}
              onCheckedChange={handleHidePriceChange}
            />
            <Label htmlFor="hidePrice" className="text-sm cursor-pointer">Hide price and show "Contact Agent" instead</Label>
          </div>
        </div>

        {!hidePrice && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="price" className="text-gray-700">
                {listingType === "sale" ? "Sale Price*" : "Rental Price*"}
              </Label>
              <div className="flex">
                <div className="flex-none bg-gray-100 border border-r-0 border-gray-300 rounded-l-md px-3 flex items-center">
                  <select 
                    className="bg-transparent border-0 focus:ring-0 p-0 h-10 text-sm text-gray-800"
                    onChange={(e) => onValueChange && onValueChange("currency", e.target.value)}
                    defaultValue={initialData.currency || "USD"}
                  >
                    <option value="USD">$</option>
                    <option value="EUR">€</option>
                    <option value="GBP">£</option>
                    <option value="AUD">A$</option>
                    <option value="CAD">C$</option>
                    <option value="JPY">¥</option>
                  </select>
                </div>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  placeholder="e.g., 850000"
                  value={initialData.price || ""}
                  onChange={handleInputChange}
                  className="rounded-l-none border-gray-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priceDisplay" className="text-gray-700">Display Text (Optional)</Label>
              <Input
                id="priceDisplay"
                name="priceDisplay"
                placeholder="e.g., Offers over $850,000"
                value={initialData.priceDisplay || ""}
                onChange={handleInputChange}
                className="border-gray-300"
              />
              <p className="text-xs text-gray-500">
                Override the display of the price with custom text
              </p>
            </div>

            {listingType === "rent" && (
              <div className="space-y-2">
                <Label htmlFor="rentalFrequency" className="text-gray-700">Rental Frequency*</Label>
                <Select 
                  value={initialData.rentalFrequency || ""}
                  onValueChange={(value) => handleSelectChange(value, "rentalFrequency")}
                >
                  <SelectTrigger id="rentalFrequency" className="border-gray-300">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h4 className="font-medium text-gray-800 mb-4">Property Specifications</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {showBedBath && (
            <>
              <div className="space-y-2">
                <Label htmlFor="bedrooms" className="text-gray-700">Bedrooms*</Label>
                <Select 
                  value={initialData.bedrooms || ""}
                  onValueChange={(value) => handleSelectChange(value, "bedrooms")}
                >
                  <SelectTrigger id="bedrooms" className="border-gray-300">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, "10+"].map((num) => (
                        <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bathrooms" className="text-gray-700">Bathrooms*</Label>
                <Select 
                  value={initialData.bathrooms || ""}
                  onValueChange={(value) => handleSelectChange(value, "bathrooms")}
                >
                  <SelectTrigger id="bathrooms" className="border-gray-300">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {[0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, "5+"].map((num) => (
                        <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="parking" className="text-gray-700">Parking Spaces</Label>
                <Select 
                  value={initialData.parking || ""}
                  onValueChange={(value) => handleSelectChange(value, "parking")}
                >
                  <SelectTrigger id="parking" className="border-gray-300">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {[0, 1, 2, 3, 4, 5, "6+"].map((num) => (
                        <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {showLandSize && (
            <div className="space-y-2">
              <Label htmlFor="landSize" className="text-gray-700">Land Size</Label>
              <div className="flex">
                <Input
                  id="landSize"
                  name="landSize"
                  type="number"
                  placeholder="e.g., 500"
                  value={initialData.landSize || ""}
                  onChange={handleInputChange}
                  className="rounded-r-none border-gray-300"
                />
                <select 
                  className="flex-none bg-gray-100 border border-l-0 border-gray-300 rounded-r-md px-3 flex items-center h-10 text-sm text-gray-800"
                  onChange={(e) => onValueChange && onValueChange("landSizeUnit", e.target.value)}
                  defaultValue={initialData.landSizeUnit || "sqm"}
                >
                  <option value="sqm">m²</option>
                  <option value="sqft">ft²</option>
                  <option value="acre">acre</option>
                  <option value="hectare">ha</option>
                </select>
              </div>
            </div>
          )}

          {propertyType !== "land" && (
            <div className="space-y-2">
              <Label htmlFor="buildingSize" className="text-gray-700">Building Size</Label>
              <div className="flex">
                <Input
                  id="buildingSize"
                  name="buildingSize"
                  type="number"
                  placeholder="e.g., 200"
                  value={initialData.buildingSize || ""}
                  onChange={handleInputChange}
                  className="rounded-r-none border-gray-300"
                />
                <select 
                  className="flex-none bg-gray-100 border border-l-0 border-gray-300 rounded-r-md px-3 flex items-center h-10 text-sm text-gray-800"
                  onChange={(e) => onValueChange && onValueChange("buildingSizeUnit", e.target.value)}
                  defaultValue={initialData.buildingSizeUnit || "sqm"}
                >
                  <option value="sqm">m²</option>
                  <option value="sqft">ft²</option>
                </select>
              </div>
            </div>
          )}

          {propertyType !== "land" && (
            <div className="space-y-2">
              <Label htmlFor="yearBuilt" className="text-gray-700">Year Built</Label>
              <Input
                id="yearBuilt"
                name="yearBuilt"
                type="number"
                placeholder="e.g., 2020"
                value={initialData.yearBuilt || ""}
                min="1800"
                max={new Date().getFullYear()}
                onChange={handleInputChange}
                className="border-gray-300"
              />
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h4 className="font-medium text-gray-800 mb-4">Property Address</h4>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="street" className="text-gray-700">Street Address*</Label>
            <div className="relative">
              <Input
                id="street"
                name="street"
                value={initialData.street || ""}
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
                value={initialData.suburb || ""}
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
                value={initialData.postcode || ""}
                onChange={handleInputChange}
                placeholder="e.g., 3121"
                className="border-gray-300"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="state" className="text-gray-700">State/Province*</Label>
              <Select 
                value={initialData.state || ""}
                onValueChange={(value) => handleSelectChange(value, "state")}
              >
                <SelectTrigger id="state" className="border-gray-300">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"].map((state) => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="country" className="text-gray-700">Country*</Label>
              <Select 
                value={initialData.country || "Australia"}
                onValueChange={(value) => handleSelectChange(value, "country")}
              >
                <SelectTrigger id="country" className="border-gray-300">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {[
                      { value: "Australia", label: "Australia" },
                      { value: "United States", label: "United States" },
                      { value: "United Kingdom", label: "United Kingdom" },
                      { value: "Canada", label: "Canada" },
                      { value: "France", label: "France" },
                      { value: "Japan", label: "Japan" },
                      { value: "China", label: "China" },
                      { value: "Singapore", label: "Singapore" },
                      { value: "New Zealand", label: "New Zealand" }
                    ].map((country) => (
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
                value={initialData.latitude || ""}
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
                value={initialData.longitude || ""}
                onChange={handleInputChange}
                placeholder="e.g., 144.9631"
                className="border-gray-300"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button 
              type="button" 
              variant="outline"
              className="gap-2 text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100"
            >
              <MapPin className="h-4 w-4" />
              Verify on Map
            </Button>
          </div>
        </div>
      </div>
      
      <div className="border-t border-gray-200 pt-6">
        <h4 className="font-medium text-gray-800 mb-4">Contact Information</h4>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactName" className="text-gray-700">Contact Name*</Label>
              <Input
                id="contactName"
                name="contactName"
                value={initialData.contactName || ""}
                onChange={handleInputChange}
                placeholder="e.g., John Smith"
                className="border-gray-300"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contactPhone" className="text-gray-700">Contact Phone*</Label>
              <Input
                id="contactPhone"
                name="contactPhone"
                value={initialData.contactPhone || ""}
                onChange={handleInputChange}
                placeholder="e.g., +61 412 345 678"
                className="border-gray-300"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contactEmail" className="text-gray-700">Contact Email*</Label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={initialData.contactEmail || ""}
                onChange={handleInputChange}
                placeholder="e.g., john@example.com"
                className="border-gray-300"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="preferredContact" className="text-gray-700">Preferred Contact Method</Label>
              <Select 
                value={initialData.preferredContact || ""}
                onValueChange={(value) => handleSelectChange(value, "preferredContact")}
              >
                <SelectTrigger id="preferredContact" className="border-gray-300">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyBasicInfo;
