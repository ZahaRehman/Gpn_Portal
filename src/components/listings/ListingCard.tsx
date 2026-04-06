
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/ui/StatusBadge";
import { useState } from "react";
import { MoreHorizontal, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import FailureReasonModal from "./FailureReasonModal";

interface ListingCardProps {
  id: string;
  title: string;
  location: string;
  type?: string;
  price: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: string;
  imageUrl: string;
  status: "published" | "pending" | "failed" | "inconsistent" | "not_processed" | "rejected" | "dropped";
  className?: string;
  feedbackMessage?: string;
  sanityPriceValidation?: string;
}

export const ListingCard = ({
  id,
  title,
  location,
  price,
  bedrooms = 3,
  bathrooms = 2,
  area = "N/A",
  imageUrl,
  type = "Property",
  status,
  className,
  feedbackMessage,
  sanityPriceValidation,
}: ListingCardProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isFailureModalOpen, setIsFailureModalOpen] = useState(false);
  const { toast } = useToast();

  const handleViewDetails = async () => {
    setIsLoading(true);
    
    try {
      // Query the listing_details table to get the listing_url
      const { data, error } = await supabase
        .from('listing_details')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        throw error;
      }
      
      // Check if listing_url exists and is not null
      if (data && data.listing_url) {
        // Open the URL in a new tab
        window.open(data.listing_url, '_blank');
      } else {
        // Show toast notification if listing_url is not available
        toast({
          title: "Details Unavailable",
          description: "Currently details page is unavailable",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching listing details:", error);
      toast({
        title: "Error",
        description: "Failed to retrieve listing details",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isFailedOrRejected = status === "failed" || status === "rejected";

  return (
    <>
      <div 
        className={cn(
          "bg-white border border-rea-snowgun-100 rounded-xl overflow-hidden transition-all duration-300 hover-float relative",
          className
        )}
      >
        <div className="relative">
          <div className="absolute top-3 left-3 z-10">
            <StatusBadge 
              status={status} 
              clickable={isFailedOrRejected}
              onClick={() => setIsFailureModalOpen(true)}
            />
          </div>
          
          {/* Three-dot menu */}
          <div className="absolute top-3 right-3 z-10">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 bg-white/90 hover:bg-white rounded-full shadow-sm"
                >
                  <MoreHorizontal className="h-4 w-4 text-rea-snowgun-600" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem 
                  className="cursor-pointer"
                  onClick={handleViewDetails}
                  disabled={isLoading}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <img
            src={imageUrl}
            alt={title}
            className="h-48 w-full object-cover transition-transform duration-500 hover:scale-105"
          />
        </div>

        <div className="p-4">
          <div className="mb-2">
            <h3 className="font-semibold text-rea-snowgun-800 mb-1 line-clamp-1">{title}</h3>
            <p className="text-sm text-rea-snowgun-500 line-clamp-1">{location}</p>
          </div>
          
          <div className="mb-4">
            <p className="text-lg font-bold text-rea-red">{price}</p>
          </div>
          
          <div className="flex items-center justify-between text-sm text-rea-snowgun-600 mb-4">
            <div className="flex items-center gap-1">
              <Badge variant="outline" className="bg-rea-snowgun-50 hover:bg-rea-snowgun-100">
                {type}
              </Badge>
            </div>
          </div>
           <Button 
            variant="outline" 
            className="w-full hover:bg-rea-red hover:text-white hover:border-rea-red"
            disabled={isLoading}
            onClick={handleViewDetails}
          >
            {isLoading ? "Loading..." : "View Details"}
          </Button>
        </div>
      </div>

      <FailureReasonModal
        isOpen={isFailureModalOpen}
        onClose={() => setIsFailureModalOpen(false)}
        listingTitle={title}
        feedbackMessage={feedbackMessage}
        sanityPriceValidation={sanityPriceValidation}
      />
    </>
  );
};

export default ListingCard;
