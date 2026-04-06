import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowLeft, SendHorizontal, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import XMLPropertyViewer from "@/components/listings/XMLPropertyViewer";

interface FieldUpdate {
  field_path: string;
  xml_tag: string;
  new_value: string;
}

const EditListingContentPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isLoading: isAuthLoading } = useRequireAuth();
  const [pendingUpdates, setPendingUpdates] = useState<FieldUpdate[]>([]);

  // Fetch the listing with formatted_content
  const { data: listing, isLoading, error, refetch } = useQuery({
    queryKey: ["listing-content", id],
    queryFn: async () => {
      if (!id) throw new Error("No listing ID provided");

      const { data, error } = await supabase
        .from("listings")
        .select("id, formatted_content, feedback_message, sanity_price_validation, transformation_status")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch listing details for title
  const { data: listingDetails } = useQuery({
    queryKey: ["listing-details", id],
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("listing_details")
        .select("title, address")
        .eq("listing_id", id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching listing details:", error);
        return null;
      }
      return data;
    },
    enabled: !!id,
  });

  // Mutation for updating listing content (only formatted_content, no status change)
  const updateMutation = useMutation({
    mutationFn: async (fieldUpdates: FieldUpdate[]) => {
      const { data, error } = await supabase.functions.invoke("update-listing-content-agency", {
        body: { listingId: id, fieldUpdates },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Saved",
        description: "Content updated. Click 'Approve & Resubmit' when ready.",
      });
      setPendingUpdates([]);
      refetch();
    },
    onError: (error) => {
      console.error("Error updating listing:", error);
      toast({
        title: "Error",
        description: "Failed to update listing content. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Mutation for submitting listing for approval
  const submitForApprovalMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("update-listing-content-agency", {
        body: { listingId: id, submitForApproval: true },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Listing submitted for approval",
      });
      refetch();
      navigate("/listings");
    },
    onError: (error) => {
      console.error("Error submitting listing:", error);
      toast({
        title: "Error",
        description: "Failed to submit listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFieldUpdate = (update: FieldUpdate) => {
    // Add to pending updates, replacing any existing update for the same field
    setPendingUpdates((prev) => {
      const filtered = prev.filter((u) => u.field_path !== update.field_path);
      return [...filtered, update];
    });

    // Auto-save each update
    updateMutation.mutate([update]);
  };

  const handleGoBack = () => {
    navigate("/listings");
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <PageLayout title="Edit Listing" description="Edit listing content">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
              <h3 className="text-lg font-semibold mb-2">Listing Not Found</h3>
              <p className="text-muted-foreground mb-4">
                The listing you're looking for doesn't exist or you don't have permission to view it.
              </p>
              <Button onClick={handleGoBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Listings
              </Button>
            </div>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  if (!listing.formatted_content) {
    return (
      <PageLayout title="Edit Listing" description="Edit listing content">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Content Available</h3>
              <p className="text-muted-foreground mb-4">
                This listing doesn't have any formatted content to edit yet.
              </p>
              <Button onClick={handleGoBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Listings
              </Button>
            </div>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={listingDetails?.title || "Edit Listing Content"}
      description={listingDetails?.address || "Review and edit the property listing details"}
    >
      <div className="space-y-4">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={handleGoBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Listings
          </Button>
          <div className="flex items-center gap-3">
            {pendingUpdates.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving changes...
              </div>
            )}
            <Button 
              onClick={() => submitForApprovalMutation.mutate()}
              disabled={submitForApprovalMutation.isPending || updateMutation.isPending}
            >
              {submitForApprovalMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <SendHorizontal className="h-4 w-4 mr-2" />
              )}
              Save & Submit
            </Button>
          </div>
        </div>

        {(listing.feedback_message || listing.sanity_price_validation) && (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <h4 className="font-medium text-destructive">Issues Found</h4>
                  {listing.feedback_message && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Reason: </span>
                      <span className="text-sm">{listing.feedback_message}</span>
                    </div>
                  )}
                  {listing.sanity_price_validation && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">
                        Detailed Analysis:{" "}
                      </span>
                      <span className="text-sm whitespace-pre-wrap">
                        {listing.sanity_price_validation}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Property Viewer */}
        <Card>
          <CardContent className="p-6">
            <XMLPropertyViewer
              xmlContent={listing.formatted_content}
              editable={true}
              onFieldUpdate={handleFieldUpdate}
            />
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default EditListingContentPage;
