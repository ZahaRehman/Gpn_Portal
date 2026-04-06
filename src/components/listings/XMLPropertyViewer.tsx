import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Home,
  MapPin,
  DollarSign,
  Bed,
  Bath,
  Car,
  Ruler,
  User,
  Building2,
  Phone,
  Mail,
  Globe,
  Image as ImageIcon,
  Edit2,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Tag,
  FileText,
  Hash,
} from "lucide-react";
import { parseXML, formatDescription } from "@/utils/xmlParser";

interface FieldUpdate {
  field_path: string;
  xml_tag: string;
  new_value: string;
}

interface XMLPropertyViewerProps {
  xmlContent: string;
  editable?: boolean;
  onFieldUpdate?: (update: FieldUpdate) => void;
}

interface EditableFieldProps {
  label: string;
  value: string | undefined;
  fieldPath: string;
  xmlTag: string;
  editable: boolean;
  onSave: (update: FieldUpdate) => void;
  multiline?: boolean;
  icon?: React.ReactNode;
  inline?: boolean;
}

const EditableField = ({
  label,
  value,
  fieldPath,
  xmlTag,
  editable,
  onSave,
  multiline = false,
  icon,
  inline = false,
}: EditableFieldProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value || "");

  const handleSave = () => {
    onSave({
      field_path: fieldPath,
      xml_tag: xmlTag,
      new_value: editValue,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(value || "");
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className={`space-y-2 ${inline ? 'flex-1' : ''}`}>
        {label && <label className="text-sm font-medium text-muted-foreground">{label}</label>}
        {multiline ? (
          <Textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="min-h-[100px]"
            autoFocus
          />
        ) : (
          <Input
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            autoFocus
          />
        )}
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave}>
            <Check className="h-4 w-4 mr-1" />
            Save
          </Button>
          <Button size="sm" variant="outline" onClick={handleCancel}>
            <X className="h-4 w-4 mr-1" />
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  if (inline) {
    return (
      <div className="group flex items-center gap-2 flex-1">
        {icon}
        <span className="text-sm">{value || "Not specified"}</span>
        {editable && (
          <Button
            size="sm"
            variant="ghost"
            className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
            onClick={() => setIsEditing(true)}
          >
            <Edit2 className="h-3 w-3" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="group">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2">
          {icon && <span className="mt-0.5">{icon}</span>}
          <div>
            {label && <span className="text-sm font-medium text-muted-foreground block">{label}</span>}
            <p className="text-foreground">{value || "Not specified"}</p>
          </div>
        </div>
        {editable && (
          <Button
            size="sm"
            variant="ghost"
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => setIsEditing(true)}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};

interface EditableImageFieldProps {
  imageUrl: string;
  fieldPath: string;
  editable: boolean;
  onSave: (update: FieldUpdate) => void;
  imageType: string;
}

const EditableImageField = ({
  imageUrl,
  fieldPath,
  editable,
  onSave,
  imageType,
}: EditableImageFieldProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(imageUrl);

  const handleSave = () => {
    onSave({
      field_path: fieldPath,
      xml_tag: "image-path",
      new_value: editValue,
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="space-y-2 p-2">
        <Input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          placeholder="Image URL"
          autoFocus
        />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave}>
            <Check className="h-4 w-4 mr-1" />
            Save
          </Button>
          <Button size="sm" variant="outline" onClick={() => {
            setEditValue(imageUrl);
            setIsEditing(false);
          }}>
            <X className="h-4 w-4 mr-1" />
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted group">
      <img
        src={imageUrl}
        alt="Property image"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2">
        <Badge variant="secondary" className="text-xs">
          {imageType}
        </Badge>
        {editable && (
          <Button
            size="sm"
            variant="secondary"
            className="h-7"
            onClick={() => setIsEditing(true)}
          >
            <Edit2 className="h-3 w-3 mr-1" />
            Edit
          </Button>
        )}
      </div>
    </div>
  );
};

export const XMLPropertyViewer = ({
  xmlContent,
  editable = false,
  onFieldUpdate,
}: XMLPropertyViewerProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const parsed = parseXML(xmlContent);

  if (!parsed) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">
            Unable to parse listing content. The XML may be malformed.
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleFieldUpdate = (update: FieldUpdate) => {
    onFieldUpdate?.(update);
  };

  const allImages = parsed.images;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const formattedPrice = parsed.saleData?.price
    ? `${parsed.saleData.currencyCode || ""} ${Number(parsed.saleData.price).toLocaleString()}`
    : "Price not specified";

  return (
    <ScrollArea className="h-full">
      <div className="space-y-6 p-1">
        {/* Header Section */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Image Gallery */}
              {allImages.length > 0 && (
                <div className="lg:w-1/2">
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                    <img
                      src={allImages[currentImageIndex]?.path}
                      alt={parsed.title || "Property"}
                      className="w-full h-full object-cover"
                    />
                    {allImages.length > 1 && (
                      <>
                        <Button
                          size="icon"
                          variant="secondary"
                          className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8"
                          onClick={prevImage}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="secondary"
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                          onClick={nextImage}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                          {currentImageIndex + 1} / {allImages.length}
                        </div>
                      </>
                    )}
                  </div>
                  {/* Thumbnails */}
                  {allImages.length > 1 && (
                    <div className="flex gap-2 mt-2 overflow-x-auto pb-2">
                      {allImages.slice(0, 6).map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-colors ${
                            currentImageIndex === idx
                              ? "border-primary"
                              : "border-transparent"
                          }`}
                        >
                          <img
                            src={img.path}
                            alt={`Thumbnail ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                      {allImages.length > 6 && (
                        <div className="flex-shrink-0 w-16 h-16 rounded-md bg-muted flex items-center justify-center text-sm text-muted-foreground">
                          +{allImages.length - 6}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Property Info */}
              <div className="lg:w-1/2 space-y-4">
                {/* Badges - Editable */}
                <div className="flex flex-wrap gap-2">
                  <Badge variant={parsed.isActive ? "default" : "secondary"}>
                    {parsed.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <EditableField
                    label=""
                    value={parsed.listingChannel}
                    fieldPath="listing-channel"
                    xmlTag="listing-channel"
                    editable={editable}
                    onSave={handleFieldUpdate}
                    inline
                    icon={<Badge variant="outline" className="cursor-pointer">{parsed.listingChannel || "Channel"}</Badge>}
                  />
                  <EditableField
                    label=""
                    value={parsed.listingCategory}
                    fieldPath="listing-category"
                    xmlTag="listing-category"
                    editable={editable}
                    onSave={handleFieldUpdate}
                    inline
                    icon={<Badge variant="outline" className="cursor-pointer">{parsed.listingCategory || "Category"}</Badge>}
                  />
                  <EditableField
                    label=""
                    value={parsed.propertyType}
                    fieldPath="property-type"
                    xmlTag="property-type"
                    editable={editable}
                    onSave={handleFieldUpdate}
                    inline
                    icon={<Badge variant="outline" className="cursor-pointer">{parsed.propertyType || "Type"}</Badge>}
                  />
                </div>

                {/* Listing ID */}
                <EditableField
                  label="Listing ID"
                  value={parsed.listingId}
                  fieldPath="listing-id"
                  xmlTag="listing-id"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Hash className="h-4 w-4 text-muted-foreground" />}
                />

                {/* Title */}
                <EditableField
                  label="Title"
                  value={parsed.title}
                  fieldPath="title"
                  xmlTag="title"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<FileText className="h-4 w-4 text-muted-foreground" />}
                />

                {/* Listing URL */}
                <EditableField
                  label="Listing URL"
                  value={parsed.listingUrl}
                  fieldPath="listing-url"
                  xmlTag="listing-url"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Globe className="h-4 w-4 text-muted-foreground" />}
                />

                {/* Price */}
                <div className="flex items-center gap-2 group">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <EditableField
                    label="Price"
                    value={parsed.saleData?.price}
                    fieldPath="sale-data.price.price"
                    xmlTag="price"
                    editable={editable}
                    onSave={handleFieldUpdate}
                  />
                </div>

                {/* Currency Code */}
                <EditableField
                  label="Currency Code"
                  value={parsed.saleData?.currencyCode}
                  fieldPath="sale-data.price.price.currency-code"
                  xmlTag="currency-code"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Tag className="h-4 w-4 text-muted-foreground" />}
                />

                {/* Hide Price */}
                <EditableField
                  label="Hide Price"
                  value={parsed.saleData?.hidePrice?.toString()}
                  fieldPath="sale-data.price.hide-price"
                  xmlTag="hide-price"
                  editable={editable}
                  onSave={handleFieldUpdate}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Property Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <EditableField
                label="Street Number"
                value={parsed.address?.streetNumber}
                fieldPath="property-address.street-number"
                xmlTag="street-number"
                editable={editable}
                onSave={handleFieldUpdate}
              />
              <EditableField
                label="Street Name"
                value={parsed.address?.streetName}
                fieldPath="property-address.street-name"
                xmlTag="street-name"
                editable={editable}
                onSave={handleFieldUpdate}
              />
              <EditableField
                label="City"
                value={parsed.address?.city}
                fieldPath="property-address.city"
                xmlTag="city"
                editable={editable}
                onSave={handleFieldUpdate}
              />
              <EditableField
                label="State"
                value={parsed.address?.state}
                fieldPath="property-address.state"
                xmlTag="state"
                editable={editable}
                onSave={handleFieldUpdate}
              />
              <EditableField
                label="Country"
                value={parsed.address?.country}
                fieldPath="property-address.country"
                xmlTag="country"
                editable={editable}
                onSave={handleFieldUpdate}
              />
              <EditableField
                label="Post Code"
                value={parsed.address?.postCode}
                fieldPath="property-address.post-code"
                xmlTag="post-code"
                editable={editable}
                onSave={handleFieldUpdate}
              />
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Home className="h-5 w-5" />
              Description
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EditableField
              label=""
              value={formatDescription(parsed.description || "")}
              fieldPath="description"
              xmlTag="description"
              editable={editable}
              onSave={handleFieldUpdate}
              multiline
            />
          </CardContent>
        </Card>

        {/* Residential Data */}
        {parsed.residentialData && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Home className="h-5 w-5" />
                Property Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <EditableField
                  label="Bedrooms"
                  value={parsed.residentialData.bedrooms?.toString()}
                  fieldPath="residential-data.bedroom"
                  xmlTag="bedroom"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Bed className="h-4 w-4 text-muted-foreground" />}
                />
                <EditableField
                  label="Bathrooms"
                  value={parsed.residentialData.bathrooms?.toString()}
                  fieldPath="residential-data.bathroom"
                  xmlTag="bathroom"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Bath className="h-4 w-4 text-muted-foreground" />}
                />
                <EditableField
                  label="Car Spaces"
                  value={parsed.residentialData.carSpaces?.toString()}
                  fieldPath="residential-data.car-spaces"
                  xmlTag="car-spaces"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Car className="h-4 w-4 text-muted-foreground" />}
                />
                <EditableField
                  label="House Size"
                  value={parsed.residentialData.houseSize}
                  fieldPath="residential-data.house-size"
                  xmlTag="house-size"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Ruler className="h-4 w-4 text-muted-foreground" />}
                />
                <EditableField
                  label="House Size Units"
                  value={parsed.residentialData.houseSizeUnits}
                  fieldPath="residential-data.house-size.units"
                  xmlTag="units"
                  editable={editable}
                  onSave={handleFieldUpdate}
                />
                <EditableField
                  label="Land Size"
                  value={parsed.residentialData.landSize}
                  fieldPath="residential-data.land_size"
                  xmlTag="land_size"
                  editable={editable}
                  onSave={handleFieldUpdate}
                  icon={<Ruler className="h-4 w-4 text-muted-foreground" />}
                />
                <EditableField
                  label="Land Size Units"
                  value={parsed.residentialData.landSizeUnits}
                  fieldPath="residential-data.land_size.units"
                  xmlTag="units"
                  editable={editable}
                  onSave={handleFieldUpdate}
                />
                <EditableField
                  label="New Construction"
                  value={parsed.residentialData.newConstruction?.toString()}
                  fieldPath="residential-data.new-construction"
                  xmlTag="new-construction"
                  editable={editable}
                  onSave={handleFieldUpdate}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Agent Information */}
        {parsed.agents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                Agent Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {parsed.agents.map((agent, idx) => (
                  <div key={idx} className="p-4 bg-muted rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <EditableField
                        label="Agent ID"
                        value={agent.agentId}
                        fieldPath={`agents.agent[${idx}].agent-id`}
                        xmlTag="agent-id"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Hash className="h-4 w-4 text-muted-foreground" />}
                      />
                      <EditableField
                        label="Agency ID"
                        value={agent.agencyId}
                        fieldPath={`agents.agent[${idx}].agency-id`}
                        xmlTag="agency-id"
                        editable={editable}
                        onSave={handleFieldUpdate}
                      />
                      <EditableField
                        label="First Name"
                        value={agent.firstName}
                        fieldPath={`agents.agent[${idx}].first-name`}
                        xmlTag="first-name"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<User className="h-4 w-4 text-muted-foreground" />}
                      />
                      <EditableField
                        label="Last Name"
                        value={agent.lastName}
                        fieldPath={`agents.agent[${idx}].last-name`}
                        xmlTag="last-name"
                        editable={editable}
                        onSave={handleFieldUpdate}
                      />
                      <EditableField
                        label="Phone"
                        value={agent.primaryPhone}
                        fieldPath={`agents.agent[${idx}].primary-phone`}
                        xmlTag="primary-phone"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Phone className="h-4 w-4 text-muted-foreground" />}
                      />
                      <EditableField
                        label="Email"
                        value={agent.email}
                        fieldPath={`agents.agent[${idx}].email`}
                        xmlTag="email"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Mail className="h-4 w-4 text-muted-foreground" />}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Agency Information */}
        {parsed.agencies.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Agency Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {parsed.agencies.map((agency, idx) => (
                  <div key={idx} className="p-4 bg-muted rounded-lg space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <EditableField
                        label="Agency ID"
                        value={agency.agencyId}
                        fieldPath={`agencies.agency[${idx}].agency-id`}
                        xmlTag="agency-id"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Hash className="h-4 w-4 text-muted-foreground" />}
                      />
                      <EditableField
                        label="Agency Name"
                        value={agency.name}
                        fieldPath={`agencies.agency[${idx}].name`}
                        xmlTag="name"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
                      />
                      <EditableField
                        label="Phone"
                        value={agency.phone}
                        fieldPath={`agencies.agency[${idx}].phone`}
                        xmlTag="phone"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Phone className="h-4 w-4 text-muted-foreground" />}
                      />
                      <EditableField
                        label="Email"
                        value={agency.email}
                        fieldPath={`agencies.agency[${idx}].email`}
                        xmlTag="email"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Mail className="h-4 w-4 text-muted-foreground" />}
                      />
                      <EditableField
                        label="Website"
                        value={agency.website}
                        fieldPath={`agencies.agency[${idx}].website`}
                        xmlTag="website"
                        editable={editable}
                        onSave={handleFieldUpdate}
                        icon={<Globe className="h-4 w-4 text-muted-foreground" />}
                      />
                    </div>
                    
                    {/* Agency Address */}
                    {agency.address && (
                      <div className="mt-4 pt-4 border-t">
                        <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Agency Address
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <EditableField
                            label="Unit Number"
                            value={agency.address.unitNumber}
                            fieldPath={`agencies.agency[${idx}].address.unit-number`}
                            xmlTag="unit-number"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="Street Number"
                            value={agency.address.streetNumber}
                            fieldPath={`agencies.agency[${idx}].address.street-number`}
                            xmlTag="street-number"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="Street Name"
                            value={agency.address.streetName}
                            fieldPath={`agencies.agency[${idx}].address.street-name`}
                            xmlTag="street-name"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="City"
                            value={agency.address.city}
                            fieldPath={`agencies.agency[${idx}].address.city`}
                            xmlTag="city"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="State"
                            value={agency.address.state}
                            fieldPath={`agencies.agency[${idx}].address.state`}
                            xmlTag="state"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="Country"
                            value={agency.address.country}
                            fieldPath={`agencies.agency[${idx}].address.country`}
                            xmlTag="country"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="Post Code"
                            value={agency.address.postCode}
                            fieldPath={`agencies.agency[${idx}].address.post-code`}
                            xmlTag="post-code"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="Latitude"
                            value={agency.address.latitude}
                            fieldPath={`agencies.agency[${idx}].address.latitude`}
                            xmlTag="latitude"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                          <EditableField
                            label="Longitude"
                            value={agency.address.longitude}
                            fieldPath={`agencies.agency[${idx}].address.longitude`}
                            xmlTag="longitude"
                            editable={editable}
                            onSave={handleFieldUpdate}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Images - Editable */}
        {allImages.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                All Images ({allImages.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {allImages.map((img, idx) => (
                  <EditableImageField
                    key={idx}
                    imageUrl={img.path}
                    fieldPath={`property-images.image[${idx}].image-path`}
                    editable={editable}
                    onSave={handleFieldUpdate}
                    imageType={img.type}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ScrollArea>
  );
};

export default XMLPropertyViewer;
