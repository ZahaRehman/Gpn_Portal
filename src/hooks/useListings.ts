
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export interface Listing {
  id: string;
  title: string;
  location: string;
  price: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: string;
  imageUrl: string;
  status: "published" | "pending" | "failed" | "inconsistent" | "not_processed" | "rejected" | "dropped";
  type?: string;
  transformation_status?: string;
  isActive?: boolean;
  feedbackMessage?: string;
  sanityPriceValidation?: string;
  formattedContent?: string;
}

// Helper function to map transformation_status to display status
const mapTransformationStatusToStatus = (
  transformationStatus: string | null, 
  hasListingUrl: boolean
): "published" | "pending" | "failed" | "inconsistent" | "not_processed" | "rejected" | "dropped" => {
  // If listing_url is available, treat as published regardless of transformation_status
  if (hasListingUrl && transformationStatus === "not_processed") {
    return "published";
  }
  
  switch (transformationStatus) {
    case "success":
      return "published";
    case "pending":
      return "pending";
    case "inconsistent_state":
      return "inconsistent";
    case "not_processed":
      return "not_processed";
    case "failed":
      return "failed";
    case "rejected":
      return "rejected";
    case "dropped":
      return "dropped";
    default:
      return "pending";
  }
};

interface UseListingsOptions {
  page?: number;
  limit?: number;
}

interface UseListingsResult {
  listings: Listing[];
  totalCount: number;
}

export const useListings = (options: UseListingsOptions = {}) => {
  const { page = 1, limit = 20 } = options;
  
  return useQuery<UseListingsResult>({
    queryKey: ['listings', page, limit],
    queryFn: async (): Promise<UseListingsResult> => {
      try {
        // First check if the user is authenticated
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          throw new Error('User not authenticated');
        }
        
      const {  data:userdata, error:usererror } = await supabase
        .from('agency_users')
        .select('*')
        .eq('email', user.email)
        .maybeSingle();
        if (usererror) {
          console.error("Error fetching user:", usererror);
          throw new Error('Could not fetch listings');
        }
        
        // First, get the total count of all listings for this agency
        const { count: totalCount, error: countError } = await supabase
          .from('listings')
          .select('id', { count: 'exact', head: true })
          .eq('agency_id', userdata.id);
        
        if (countError) {
          console.error("Error counting listings:", countError);
          throw new Error('Could not count listings');
        }
        
        if (!totalCount || totalCount === 0) {
          return {
            listings: [],
            totalCount: 0
          };
        }
        
        // Fetch all paginated listings for this agency (including inactive)
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        
        const { data: paginatedListings, error: listingsError } = await supabase
          .from('listings')
          .select('id, transformation_status, is_active, feedback_message, sanity_price_validation, formatted_content')
          .eq('agency_id', userdata.id)
          .range(from, to);
        
        if (listingsError) {
          console.error("Error fetching listings:", listingsError);
          throw new Error('Could not fetch listings');
        }
        
        if (!paginatedListings || paginatedListings.length === 0) {
          return {
            listings: [],
            totalCount
          };
        }
        
        // Get listing IDs only for current page
        const listingIds = paginatedListings.map(listing => listing.id);
        
        // Use edge function to fetch listing details (no pagination needed in edge function now)
        const { data: edgeFunctionData, error: detailsError } = await supabase.functions.invoke('get-listing-details', {
          body: { 
            listingIds
          }
        });
        
        if (detailsError) {
          console.error("Error fetching listing details:", detailsError);
          throw new Error('Could not fetch listing details');
        }
        
        const listingDetails = edgeFunctionData?.listingDetails || [];
        
        // Map all paginated listings, including those without listing_details
        const formattedListings: Listing[] = paginatedListings.map(listing => {
          // Find the corresponding listing detail (may not exist for rejected/failed listings)
          const detail = listingDetails.find(d => d.listing_id === listing.id);
          const transformationStatus = listing.transformation_status;
          const isActive = listing.is_active ?? false;
          const hasListingUrl = !!(detail?.listing_url);
          const feedbackMessage = listing.feedback_message;
          const sanityPriceValidation = listing.sanity_price_validation;
          const formattedContent = listing.formatted_content;
          
          return {
            id: listing.id,
            title: detail?.title || 'Untitled Property',
            location: detail?.address || 'Location not specified',
            price: detail?.price || 'Price not specified',
            // Using placeholder values for missing data
            bedrooms: 3,
            bathrooms: 2,
            area: '1,500 sqft',
            imageUrl: detail?.image || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=1000&auto=format&fit=crop',
            status: mapTransformationStatusToStatus(transformationStatus, hasListingUrl),
            type: detail?.type,
            transformation_status: transformationStatus,
            isActive: isActive,
            feedbackMessage: feedbackMessage || undefined,
            sanityPriceValidation: sanityPriceValidation || undefined,
            formattedContent: formattedContent || undefined,
          };
        });
        
        return {
          listings: formattedListings,
          totalCount
        };
      } catch (error) {
        console.error("Error in useListings hook:", error);
        toast.error("Failed to load listings");
        throw error;
      }
    },
    retry: 1,
    staleTime: 60000 // Cache for 1 minute
  });
};
