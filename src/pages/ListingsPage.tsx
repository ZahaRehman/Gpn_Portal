import React, { useState } from "react";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListingGrid } from "@/components/listings/ListingGrid";
import { ListingList } from "@/components/listings/ListingList";
import { Grid, List, Search, CheckCircle, Clock, AlertTriangle, RefreshCw, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useListings, Listing } from "@/hooks/useListings";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { PageHelpButton } from "@/components/help/PageHelpButton";
import { listingsPageHelp } from "@/components/help/helpContent";
import { useRequireAuth } from "@/hooks/useRequireAuth";

const ListingsPage = () => {
  const { isLoading: isAuthLoading } = useRequireAuth();
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(100);
  
  const { data, isLoading, error } = useListings({ 
    page: currentPage, 
    limit: itemsPerPage 
  });
  
  const listings = data?.listings ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  
  // Filter listings based on search query
  const searchFilteredListings = listings.filter(listing => 
    listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.price.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (listing.type && listing.type.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Filter listings based on transformation_status and active tab
  const getFilteredListings = (tabValue: string): Listing[] => {
    switch (tabValue) {
      case "all":
        // Show all listings having any value for transformation_status
        return searchFilteredListings.filter(listing => listing.transformation_status);
      case "published":
        // Show listings with "success" transformation_status
        return searchFilteredListings.filter(listing => listing.transformation_status === "success");
      case "pending":
        // Show listings with "pending", "inconsistent_state", or "not_processed" transformation_status
        return searchFilteredListings.filter(listing => 
          listing.transformation_status === "pending" || 
          listing.transformation_status === "inconsistent_state" || 
          listing.transformation_status === "not_processed"
        );
      case "failed":
        // Show listings with "failed" transformation_status
        return searchFilteredListings.filter(listing => listing.transformation_status === "failed");
      default:
        return searchFilteredListings;
    }
  };

  const filteredListings = getFilteredListings(activeTab);
  
  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showEllipsisThreshold = 7;
    
    if (totalPages <= showEllipsisThreshold) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push('ellipsis-start');
      }
      
      // Show current page and neighbors
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (currentPage < totalPages - 2) {
        pages.push('ellipsis-end');
      }
      
      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }
    
    return pages;
  };
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-rea-snowgun-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <PageLayout
      title="Active Listings"
      description="Manage and monitor your property listings currently published on REA Group's portals"
      showSearch={true}
    >
      <div className="flex justify-end mb-4">
        <PageHelpButton
          pageTitle={listingsPageHelp.title}
          pageDescription={listingsPageHelp.description}
          sections={listingsPageHelp.sections.map((s, i) => ({
            ...s,
            icon: i === 0 ? <CheckCircle className="h-4 w-4 text-blue-600" /> : 
                  i === 1 ? <Search className="h-4 w-4 text-blue-600" /> : 
                  <Clock className="h-4 w-4 text-blue-600" />
          }))}
        />
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-rea-snowgun-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rea-snowgun-400" />
            <Input 
              placeholder="Search listings..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="border rounded-md p-1 flex">
              <Button 
                variant={viewMode === "grid" ? "default" : "ghost"} 
                size="sm"
                onClick={() => setViewMode("grid")}
                className="h-8 w-8 p-0"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button 
                variant={viewMode === "list" ? "default" : "ghost"} 
                size="sm"
                onClick={() => setViewMode("list")}
                className="h-8 w-8 p-0"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        
        <Tabs defaultValue="all" className="mb-6" onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All Listings</TabsTrigger>
            <TabsTrigger value="published">Published</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="failed">Failed</TabsTrigger>
          </TabsList>
        </Tabs>
        
        {!error && (
          <div className="mb-4 flex items-center justify-between">
            <div>
              {isLoading ? (
                <div className="text-sm text-rea-snowgun-500">Loading listings...</div>
              ) : (
                <div className="text-sm text-rea-snowgun-500">
                  Showing <span className="font-medium text-rea-snowgun-700">{filteredListings.length}</span> active listings
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-rea-snowgun-500">Items per page:</span>
              <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                <SelectTrigger className="w-[100px] bg-white z-50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white z-50">
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                  <SelectItem value="150">150</SelectItem>
                  <SelectItem value="200">200</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
        
        {isLoading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="text-rea-snowgun-500">Loading listings...</div>
          </div>
        ) : error ? (
          <div className="py-16 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Unable to Load Listings</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-md">
              We encountered an issue while fetching your listings. This could be a temporary connection problem.
            </p>
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="h-64 flex items-center justify-center">
            <div className="text-rea-snowgun-500">No listings found matching your criteria.</div>
          </div>
        ) : (
          <>
            {viewMode === "grid" ? (
              <ListingGrid listings={filteredListings} />
            ) : (
              <ListingList listings={filteredListings} />
            )}
            
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    
                    {getPageNumbers().map((page, index) => (
                      <PaginationItem key={index}>
                        {typeof page === 'number' ? (
                          <PaginationLink
                            onClick={() => handlePageChange(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        ) : (
                          <PaginationEllipsis />
                        )}
                      </PaginationItem>
                    ))}
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </div>
    </PageLayout>
  );
};

export default ListingsPage;
