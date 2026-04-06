import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/ui/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, Eye, Power, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Listing } from "@/hooks/useListings";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import FailureReasonModal from "./FailureReasonModal";

interface ListingListProps {
  listings: Listing[];
}

export const ListingList = ({ listings }: ListingListProps) => {
  const [loadingIds, setLoadingIds] = useState<string[]>([]);
  const [deactivatingIds, setDeactivatingIds] = useState<string[]>([]);
  const [deactivateModal, setDeactivateModal] = useState<{
    isOpen: boolean;
    listing: Listing | null;
  }>({ isOpen: false, listing: null });
  const [failureModal, setFailureModal] = useState<{
    isOpen: boolean;
    listing: Listing | null;
  }>({ isOpen: false, listing: null });
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    listing: Listing | null;
  }>({ isOpen: false, listing: null });
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleViewDetails = async (id: string) => {
    setLoadingIds((prev) => [...prev, id]);
    
    try {
      const { data, error } = await supabase
        .from('listing_details')
        .select('*')
        .eq('listing_id', id)
        .maybeSingle();
      
      if (error) {
        throw error;
      }
      
      if (data && data.listing_url) {
        window.open(data.listing_url, '_blank');
      } else {
        toast({
          title: "Details Unavailable",
          description: "This listing doesn't have a published URL yet.",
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
      setLoadingIds((prev) => prev.filter(loadingId => loadingId !== id));
    }
  };

  const handleStatusClick = (listing: Listing) => {
    setFailureModal({ isOpen: true, listing });
  };

  const closeFailureModal = () => {
    setFailureModal({ isOpen: false, listing: null });
  };

  const openDeactivateModal = (listing: Listing) => {
    setDeactivateModal({ isOpen: true, listing });
  };

  const closeDeactivateModal = () => {
    setDeactivateModal({ isOpen: false, listing: null });
  };

  const openDeleteModal = (listing: Listing) => {
    setDeleteModal({ isOpen: true, listing });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, listing: null });
  };

  const handleEditListing = (listing: Listing) => {
    navigate(`/listings/edit-content/${listing.id}`);
  };

  const handleConfirmDelete = async () => {
    const listing = deleteModal.listing;
    if (!listing) return;

    closeDeleteModal();
    setDeletingIds((prev) => [...prev, listing.id]);
    
    try {
      const { data, error } = await supabase.functions.invoke("delete-listing", {
        body: { listingId: listing.id },
      });
      
      if (error) throw error;
      
      toast({
        title: "Listing Deleted",
        description: "The listing has been permanently removed.",
      });
      
      // Invalidate and refetch listings
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
    } catch (error) {
      console.error("Error deleting listing:", error);
      toast({
        title: "Error",
        description: "Failed to delete listing. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeletingIds((prev) => prev.filter(id => id !== listing.id));
    }
  };

  const handleConfirmDeactivate = async () => {
    const listing = deactivateModal.listing;
    if (!listing) return;

    closeDeactivateModal();
    setDeactivatingIds((prev) => [...prev, listing.id]);
    
    try {
      const { data, error } = await supabase.functions.invoke("deactivate-listing-agency", {
        body: { listingId: listing.id },
      });
      
      if (error) throw error;
      
      toast({
        title: "Listing Deactivated",
        description: "The listing has been deactivated and will be removed from REA listings.",
      });
      
      // Invalidate and refetch listings
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
    } catch (error) {
      console.error("Error deactivating listing:", error);
      toast({
        title: "Error",
        description: "Failed to deactivate listing. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeactivatingIds((prev) => prev.filter(id => id !== listing.id));
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Property</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Active</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listings.length > 0 ? (
              listings.map((listing) => {
                const isFailedOrRejected = listing.status === "failed" || listing.status === "rejected";
                
                return (
                  <TableRow key={listing.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img 
                          src={listing.imageUrl} 
                          alt={listing.title}
                          className="h-12 w-12 rounded-md object-cover"
                        />
                        <div className="font-medium">{listing.title}</div>
                      </div>
                    </TableCell>
                    <TableCell>{listing.location}</TableCell>
                    <TableCell className="font-medium text-rea-red">{listing.price}</TableCell>
                    <TableCell>
                      <span className="text-sm text-rea-snowgun-600">
                        {listing.type || "Not specified"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        listing.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {listing.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge 
                        status={listing.status} 
                        clickable={isFailedOrRejected}
                        onClick={() => handleStatusClick(listing)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            className="cursor-pointer"
                            onClick={() => handleViewDetails(listing.id)}
                            disabled={loadingIds.includes(listing.id)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            <span>{loadingIds.includes(listing.id) ? "Loading..." : "View Details"}</span>
                          </DropdownMenuItem>
                          {listing.formattedContent && (
                            <DropdownMenuItem 
                              className="cursor-pointer"
                              onClick={() => handleEditListing(listing)}
                            >
                              <Pencil className="mr-2 h-4 w-4" />
                              <span>Edit</span>
                            </DropdownMenuItem>
                          )}
                          {listing.isActive && (listing.status === "published" || listing.status === "pending") && (
                            <DropdownMenuItem 
                              className="cursor-pointer text-destructive focus:text-destructive"
                              onClick={() => openDeactivateModal(listing)}
                              disabled={deactivatingIds.includes(listing.id)}
                            >
                              <Power className="mr-2 h-4 w-4" />
                              <span>{deactivatingIds.includes(listing.id) ? "Deactivating..." : "Deactivate Listing"}</span>
                            </DropdownMenuItem>
                          )}
                          {(listing.status === "rejected" || listing.status === "dropped") && !listing.isActive && (
                            <DropdownMenuItem 
                              className="cursor-pointer text-destructive focus:text-destructive"
                              onClick={() => openDeleteModal(listing)}
                              disabled={deletingIds.includes(listing.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              <span>{deletingIds.includes(listing.id) ? "Deleting..." : "Delete Listing"}</span>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center">
                  No listings found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Deactivate Confirmation Modal */}
      <AlertDialog open={deactivateModal.isOpen} onOpenChange={(open) => !open && closeDeactivateModal()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate Listing</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>Are you sure you want to deactivate this listing?</p>
              <p className="font-medium text-foreground">
                "{deactivateModal.listing?.title}"
              </p>
              <p className="text-destructive font-medium">
                This listing will be removed from REA listings and will no longer be visible to potential buyers.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDeactivate}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Modal */}
      <AlertDialog open={deleteModal.isOpen} onOpenChange={(open) => !open && closeDeleteModal()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Listing</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>Are you sure you want to permanently delete this listing?</p>
              <p className="font-medium text-foreground">
                "{deleteModal.listing?.title}"
              </p>
              <p className="text-destructive font-medium">
                This action cannot be undone. The listing and all associated data will be permanently removed.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <FailureReasonModal
        isOpen={failureModal.isOpen}
        onClose={closeFailureModal}
        listingId={failureModal.listing?.id}
        listingTitle={failureModal.listing?.title || ""}
        feedbackMessage={failureModal.listing?.feedbackMessage}
        sanityPriceValidation={failureModal.listing?.sanityPriceValidation}
      />
    </>
  );
};

export default ListingList;
