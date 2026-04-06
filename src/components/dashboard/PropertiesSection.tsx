
import { useState } from "react";
import { Grid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import ListingGrid from "@/components/listings/ListingGrid";
import PropertyTableView from "./PropertyTableView";
import { useListings } from "@/hooks/useListings";

const PropertiesSection = () => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { data } = useListings();
  const listings = data?.listings || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-rea-snowgun-800">Properties with Most Interest</h2>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className={`px-3 py-1 h-9 ${viewMode === 'grid' ? 'bg-rea-red/10 text-rea-red border-rea-red' : ''}`}
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4 mr-1" />
            Grid
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className={`px-3 py-1 h-9 ${viewMode === 'list' ? 'bg-rea-red/10 text-rea-red border-rea-red' : ''}`}
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4 mr-1" />
            List
          </Button>
        </div>
      </div>
      
      {viewMode === "grid" ? (
        <ListingGrid listings={listings} count={3} />
      ) : (
        <PropertyTableView />
      )}
    </div>
  );
};

export default PropertiesSection;
