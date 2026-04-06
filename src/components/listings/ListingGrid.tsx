
import { ListingCard } from "./ListingCard";
import { Listing } from "@/hooks/useListings";
import { useListings } from "@/hooks/useListings";

interface ListingGridProps {
  listings?: Listing[];
  count?: number;
}

export const ListingGrid = ({ listings: propListings, count }: ListingGridProps) => {
  // If listings are not provided as props, fetch them using the hook
  const { data, isLoading, error } = useListings();
  const hookListings = data?.listings || [];
  const listings = propListings || hookListings;
  
  const displayListings = count ? listings.slice(0, count) : listings;

  if (isLoading && !propListings) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="col-span-3 h-64 flex items-center justify-center">
          <div className="text-rea-snowgun-500">Loading listings...</div>
        </div>
      </div>
    );
  }

  if (error && !propListings) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="col-span-3 h-64 flex items-center justify-center">
          <div className="text-red-500">Failed to load listings</div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayListings.length > 0 ? (
        displayListings.map((listing) => (
          <ListingCard 
            key={listing.id} 
            id={listing.id}
            title={listing.title}
            location={listing.location}
            price={listing.price}
            imageUrl={listing.imageUrl}
            status={listing.status}
            type={listing.type}
            bedrooms={listing.bedrooms || 3}
            bathrooms={listing.bathrooms || 2}
            area={listing.area || "N/A"}
            feedbackMessage={listing.feedbackMessage}
            sanityPriceValidation={listing.sanityPriceValidation}
          />
        ))
      ) : (
        <div className="col-span-3 h-64 flex items-center justify-center">
          <div className="text-rea-snowgun-500">No listings found</div>
        </div>
      )}
    </div>
  );
};

export default ListingGrid;
