import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save, Edit, Image, MapPin, DollarSign, Home } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { decodeHtml } from "@/utils/htmlDecoder";

const EditPropertyPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [originalDescription, setOriginalDescription] = useState("");
  const [listingId, setListingId] = useState<string | null>(null);
  const [propertyDetails, setPropertyDetails] = useState<Record<string, string>>({});
  const [propertyImages, setPropertyImages] = useState<string[]>([]);
  const [propertyData, setPropertyData] = useState({
    title: "",
    description: "",
    address: "",
    price: "",
    type: "",
    image: ""
  });

  // Helper function to extract description from XML content
  const extractDescriptionFromXML = (xmlContent: string): string => {
    if (!xmlContent) return "";
    
    const descriptionMatch = xmlContent.match(/<description>(.*?)<\/description>/s);
    return descriptionMatch ? descriptionMatch[1].trim() : "";
  };

  // Helper function to extract images from XML content
  const extractImagesFromXML = (xmlContent: string): string[] => {
    if (!xmlContent) return [];
    
    const images: string[] = [];
    
    // Extract from property-images tags
    const propertyImagesRegex = /<property-images>(.*?)<\/property-images>/gs;
    const propertyImagesMatches = xmlContent.match(propertyImagesRegex);
    
    if (propertyImagesMatches) {
      propertyImagesMatches.forEach(match => {
        const imagePathRegex = /<image-path>(.*?)<\/image-path>/g;
        let imageMatch;
        while ((imageMatch = imagePathRegex.exec(match)) !== null) {
          const imagePath = imageMatch[1].trim();
          if (imagePath && !images.includes(imagePath)) {
            images.push(imagePath);
          }
        }
      });
    }
    
    // Also extract from simple image tags
    const imageRegex = /<image[^>]*>(.*?)<\/image>/gs;
    const imageMatches = xmlContent.match(imageRegex);
    
    if (imageMatches) {
      imageMatches.forEach(match => {
        const imagePathRegex = /<image-path>(.*?)<\/image-path>/g;
        let imageMatch;
        while ((imageMatch = imagePathRegex.exec(match)) !== null) {
          const imagePath = imageMatch[1].trim();
          if (imagePath && !images.includes(imagePath)) {
            images.push(imagePath);
          }
        }
      });
    }
    
    return images;
  };

  // Helper function to extract property details from XML content including nested structures
  const extractPropertyDetailsFromXML = (xmlContent: string): Record<string, string> => {
    if (!xmlContent) return {};
    
    const details: Record<string, string> = {};
    const processedKeys = new Set<string>(); // Track processed keys to avoid duplicates
    
    // Define the tags we want to extract (excluding address, title, price, images, type)
    const tagsToExtract = [
      'bed', 'beds', 'bedroom', 'bedrooms',
      'bath', 'baths', 'bathroom', 'bathrooms', 
      'carpet', 'area', 'sqft', 'square_feet',
      'garage', 'parking', 'carport', 'car-spaces',
      'garden', 'yard', 'outdoor',
      'kitchen', 'living', 'dining',
      'feature', 'features', 'amenities',
      'land_size', 'lot_size', 'land-size', 'lot-size',
      'year_built', 'built', 'year-built',
      'heating', 'cooling', 'air_conditioning', 'air-conditioning',
      'flooring', 'roof', 'exterior',
      'new-construction', 'construction'
    ];
    
    // First extract content from direct tags
    tagsToExtract.forEach(tag => {
      const regex = new RegExp(`<${tag}[^>]*>(.*?)</${tag}>`, 'gi');
      const matches = xmlContent.match(regex);
      if (matches) {
        matches.forEach((match, index) => {
          const content = match.replace(new RegExp(`</?${tag}[^>]*>`, 'gi'), '').trim();
          if (content) {
            const cleanKey = tag.replace(/_/g, ' ').replace(/-/g, ' ');
            const key = matches.length > 1 ? `${cleanKey} ${index + 1}` : cleanKey;
            if (!processedKeys.has(key.toLowerCase())) {
              details[key] = content;
              processedKeys.add(key.toLowerCase());
            }
          }
        });
      }
    });

    // Extract content from nested structures like residential-data, property-data, etc.
    const nestedContainers = ['residential-data', 'property-data', 'building-data', 'land-data'];
    
    nestedContainers.forEach(container => {
      const containerRegex = new RegExp(`<${container}[^>]*>(.*?)</${container}>`, 'gis');
      const containerMatches = xmlContent.match(containerRegex);
      
      if (containerMatches) {
        containerMatches.forEach(containerMatch => {
          const containerContent = containerMatch.replace(new RegExp(`</?${container}[^>]*>`, 'gi'), '');
          
          // Extract individual tags within the container
          tagsToExtract.forEach(tag => {
            const tagRegex = new RegExp(`<${tag}[^>]*>(.*?)</${tag}>`, 'gi');
            const tagMatches = containerContent.match(tagRegex);
            
            if (tagMatches) {
              tagMatches.forEach((tagMatch, index) => {
                const content = tagMatch.replace(new RegExp(`</?${tag}[^>]*>`, 'gi'), '').trim();
                if (content) {
                  // Clean key without container prefix
                  const cleanKey = tag.replace(/_/g, ' ').replace(/-/g, ' ');
                  const key = tagMatches.length > 1 ? `${cleanKey} ${index + 1}` : cleanKey;
                  if (!processedKeys.has(key.toLowerCase())) {
                    details[key] = content;
                    processedKeys.add(key.toLowerCase());
                  }
                }
              });
            }
          });
        });
      }
    });
    
    return details;
  };

  useEffect(() => {
    if (id) {
      fetchPropertyDetails();
    }
  }, [id]);

  const fetchPropertyDetails = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('listing_details')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        throw error;
      }

      if (data) {
        // Store the listing_id for changelog
        setListingId(data.listing_id);
        
        // Fetch the formatted_content from listings table using listing_id
        let formattedDescription = "";
        let extractedDetails: Record<string, string> = {};
        let extractedImages: string[] = [];
        
        if (data.listing_id) {
          const { data: listingData, error: listingError } = await supabase
            .from('listings')
            .select('formatted_content')
            .eq('id', data.listing_id)
            .single();

          if (!listingError && listingData?.formatted_content) {
            formattedDescription = extractDescriptionFromXML(listingData.formatted_content);
            extractedDetails = extractPropertyDetailsFromXML(listingData.formatted_content);
            extractedImages = extractImagesFromXML(listingData.formatted_content);
          }
        }

        // Include the main image from listing_details if it exists and isn't already in extracted images
        const allImages = [...extractedImages];
        if (data.image && !allImages.includes(data.image)) {
          allImages.unshift(data.image); // Add to beginning
        }

        setPropertyData({
          title: data.title || "",
          description: formattedDescription,
          address: data.address || "",
          price: data.price || "",
          type: data.type || "",
          image: data.image || ""
        });

        setPropertyDetails(extractedDetails);
        setPropertyImages(allImages);

        // Store original description for diff tracking
        setOriginalDescription(formattedDescription);
      }
    } catch (error) {
      console.error("Error fetching property details:", error);
      toast({
        title: "Error",
        description: "Failed to load property details",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createDiff = (oldText: string, newText: string): string => {
    if (oldText === newText) return "No changes";
    
    const lines = [];
    lines.push("--- Original Description");
    lines.push("+++ Updated Description");
    lines.push(`-${oldText}`);
    lines.push(`+${newText}`);
    
    return lines.join('\n');
  };

  const updateFormattedContent = (originalContent: string, newDescription: string): string => {
    if (!originalContent) {
      // If no original content, create a basic structure
      return `<description>${newDescription}</description>`;
    }
    
    // Replace existing description content
    const descriptionRegex = /<description>(.*?)<\/description>/s;
    if (descriptionRegex.test(originalContent)) {
      return originalContent.replace(descriptionRegex, `<description>${newDescription}</description>`);
    } else {
      // If no description tag exists, add it
      return originalContent + `\n<description>${newDescription}</description>`;
    }
  };

  const handleSave = async () => {
    if (!listingId || !propertyData.description.trim()) {
      toast({
        title: "Error",
        description: "Missing required data for saving",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Create diff for changelog
      const diff = createDiff(originalDescription, propertyData.description);
      
      // Get current formatted_content from listings table
      const { data: currentListing, error: fetchError } = await supabase
        .from('listings')
        .select('formatted_content')
        .eq('id', listingId)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      // Update formatted_content with new description
      const updatedFormattedContent = updateFormattedContent(
        currentListing?.formatted_content || "", 
        propertyData.description
      );

      // Start transaction-like operations
      const updates = [];

      // 1. Update listing_details table
      updates.push(
        supabase
          .from('listing_details')
          .update({
            title: propertyData.title,
            updated_at: new Date().toISOString()
          })
          .eq('id', id)
      );

      // 2. Update listings table with new formatted_content
      updates.push(
        supabase
          .from('listings')
          .update({
            formatted_content: updatedFormattedContent,
            updated_at: new Date().toISOString()
          })
          .eq('id', listingId)
      );

      // 3. Insert changelog entry if there are changes
      if (diff !== "No changes") {
        updates.push(
          supabase
            .from('listing_changelog')
            .insert({
              listing_id: listingId,
              diff: diff
            })
        );
      }

      // Execute all updates
      const results = await Promise.all(updates);
      
      // Check for errors in any of the updates
      for (const result of results) {
        if (result.error) {
          console.error("Update error:", result.error);
          throw result.error;
        }
      }

      toast({
        title: "Success",
        description: "Property description updated successfully",
      });

      // Update original description for future diffs
      setOriginalDescription(propertyData.description);
      setEditingDescription(false);
    } catch (error) {
      console.error("Error saving property details:", error);
      toast({
        title: "Error",
        description: "Failed to save property details",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    navigate("/listings");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
          </div>
        </div>
      </div>
    );
  }


  // Decode the description for safe HTML rendering
  const decodedDescription = propertyData.description ? decodeHtml(propertyData.description) : "";

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Development Banner */}
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-destructive rounded-full animate-pulse"></div>
            <p className="text-destructive-foreground text-sm font-medium">
              This feature is currently in development and not yet functional
            </p>
          </div>
        </div>

        {/* Header */}
        <div className="flex items-center mb-8 bg-card rounded-2xl shadow-lg p-6 relative overflow-hidden border">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent"></div>
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="p-3 hover:bg-primary/10 rounded-full mr-4 transition-all duration-200 group"
          >
            <ArrowLeft className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Property Details
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Manage and edit property information</p>
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-card rounded-2xl shadow-xl overflow-hidden relative border">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/5 to-transparent rounded-bl-full"></div>
          
          {/* Property Info Section */}
          <div className="p-8 relative">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Side - Property Details */}
              <div className="lg:col-span-1 space-y-6">
                {/* Property Title with elegant styling */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-primary/70">
                    <Home className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">Property</span>
                  </div>
                  <h1 className="text-3xl font-bold text-foreground leading-tight">
                    {propertyData.title || "Property Title Not Available"}
                  </h1>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-foreground/80 font-medium">
                    {propertyData.address || "Address not specified"}
                  </p>
                </div>

                {/* Price */}
                <div className="bg-muted/30 rounded-xl p-4 border">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <span className="text-xs font-medium uppercase tracking-wider text-primary">Price</span>
                  </div>
                  <div className="text-3xl font-bold text-foreground">
                    {propertyData.price || "Price on request"}
                  </div>
                </div>

                {/* Property Type */}
                <div>
                  <span className="text-xs text-primary uppercase tracking-wide font-semibold">Property Type</span>
                  <div className="text-lg text-foreground mt-2 font-medium">
                    {propertyData.type || "Type not specified"}
                  </div>
                </div>
              </div>

              {/* Right Side - Image Gallery */}
              <div className="lg:col-span-2">
                <div className="bg-muted/30 rounded-2xl p-6">
                  <div className="flex gap-4 h-80">
                    {/* Main Image */}
                    <div className="flex-1">
                      <div className="h-full bg-card rounded-xl overflow-hidden shadow-lg relative group border">
                        {propertyImages.length > 0 && propertyImages[selectedImageIndex] ? (
                          <>
                            <img
                              src={propertyImages[selectedImageIndex]}
                              alt={propertyData.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-muted">
                            <div className="text-center">
                              <Image className="h-16 w-16 mx-auto mb-3 opacity-50" />
                              <span className="text-sm font-medium">No image available</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Scrollable Thumbnail Grid */}
                    {propertyImages.length > 1 && (
                      <div className="w-32">
                        <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
                          <div className="grid grid-cols-2 gap-2 pr-2">
                            {propertyImages.map((image, index) => (
                              <div
                                key={index}
                                className={`aspect-square bg-card rounded-lg cursor-pointer overflow-hidden transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1 border ${
                                  selectedImageIndex === index 
                                    ? 'ring-2 ring-primary shadow-lg scale-105' 
                                    : 'hover:ring-1 hover:ring-primary/50'
                                }`}
                                onClick={() => setSelectedImageIndex(index)}
                              >
                                <img
                                  src={image}
                                  alt={`Property view ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Property Features Section - Outside the image area, spanning full width */}
          {Object.keys(propertyDetails).length > 0 && (
            <div className="px-8 pb-8">
              <div className="bg-muted/30 rounded-2xl p-6 border">
                <span className="text-xs text-primary uppercase tracking-wide font-semibold mb-3 block">Property Features</span>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(propertyDetails).map(([key, value], index) => (
                    <span 
                      key={key} 
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium shadow-md"
                    >
                      {key}: {value}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Description Section */}
          <div className="p-8 bg-muted/20 relative">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-1 h-8 bg-gradient-to-b from-primary to-accent rounded-full"></div>
                <h2 className="text-2xl font-bold text-foreground">Description</h2>
              </div>
              {!editingDescription && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-3 hover:bg-primary/10 rounded-xl group transition-all duration-200"
                  onClick={() => setEditingDescription(true)}
                >
                  <Edit className="h-4 w-4 text-primary group-hover:text-primary/80 transition-colors" />
                </Button>
              )}
            </div>

            {editingDescription ? (
              <div className="space-y-6">
                <div className="relative">
                  <Textarea
                    value={propertyData.description}
                    onChange={(e) => setPropertyData({ ...propertyData, description: e.target.value })}
                    placeholder="Enter a detailed description of your property..."
                    className="min-h-[200px] resize-none focus:border-primary focus:ring-primary/20 text-base leading-relaxed rounded-xl bg-card shadow-sm transition-all duration-200 border"
                    rows={8}
                    autoFocus
                  />
                  <div className="absolute top-3 right-3 text-xs text-muted-foreground bg-card px-2 py-1 rounded-md shadow-sm border">
                    {propertyData.description.length} characters
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleSave}
                    disabled={isSaving || !propertyData.description.trim()}
                    className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground shadow-lg px-6 py-3 rounded-xl transition-all duration-200 transform hover:-translate-y-0.5"
                  >
                    {isSaving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setEditingDescription(false)}
                    className="px-6 py-3 rounded-xl transition-all duration-200"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-card rounded-xl p-6 shadow-sm border">
                {decodedDescription ? (
                  <div className="bg-card rounded-xl p-6 shadow-sm border">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p className="text-foreground leading-relaxed text-base mb-4">{children}</p>,
                        h1: ({ children }) => <h1 className="text-foreground text-2xl font-bold mb-4">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-foreground text-xl font-semibold mb-3">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-foreground text-lg font-medium mb-2">{children}</h3>,
                        strong: ({ children }) => <strong className="text-foreground font-semibold">{children}</strong>,
                        a: ({ children, href }) => <a href={href} className="text-primary hover:text-primary/80 underline">{children}</a>,
                        ul: ({ children }) => <ul className="text-foreground list-disc list-inside mb-4 space-y-1">{children}</ul>,
                        ol: ({ children }) => <ol className="text-foreground list-decimal list-inside mb-4 space-y-1">{children}</ol>,
                        li: ({ children }) => <li className="text-foreground">{children}</li>,
                        blockquote: ({ children }) => <blockquote className="border-l-4 border-primary/20 pl-4 italic text-foreground/80">{children}</blockquote>
                      }}
                    >
                      {decodedDescription}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Edit className="h-8 w-8 text-primary opacity-60" />
                    </div>
                    <p className="text-foreground font-semibold text-lg">No description available</p>
                    <p className="text-muted-foreground text-sm mt-2">Click the edit icon above to add a compelling description</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditPropertyPage;
