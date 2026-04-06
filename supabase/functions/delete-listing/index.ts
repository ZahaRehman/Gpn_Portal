import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    // Create Supabase client with service role for admin operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

    // Get the authorization header to verify the user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "No authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create a client with the user's token to verify their identity
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Get the current user
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      console.error("User authentication error:", userError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get the listing ID from the request body
    const { listingId } = await req.json();
    if (!listingId) {
      return new Response(
        JSON.stringify({ error: "Listing ID is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Attempting to delete listing: ${listingId} for user: ${user.email}`);

    // Get the user's agency ID
    const { data: agencyUser, error: agencyError } = await supabaseAdmin
      .from("agency_users")
      .select("id")
      .eq("email", user.email)
      .single();

    if (agencyError || !agencyUser) {
      console.error("Agency user error:", agencyError);
      return new Response(
        JSON.stringify({ error: "Agency user not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify the listing belongs to this agency and is eligible for deletion
    const { data: listing, error: listingError } = await supabaseAdmin
      .from("listings")
      .select("id, agency_id, is_active, transformation_status")
      .eq("id", listingId)
      .single();

    if (listingError || !listing) {
      console.error("Listing fetch error:", listingError);
      return new Response(
        JSON.stringify({ error: "Listing not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify ownership
    if (listing.agency_id !== agencyUser.id) {
      console.error("Ownership verification failed");
      return new Response(
        JSON.stringify({ error: "You do not have permission to delete this listing" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify listing is eligible for deletion (rejected/dropped and inactive)
    const isRejectedOrDropped = listing.transformation_status === "rejected" || listing.transformation_status === "dropped";
    const isInactive = listing.is_active === false;

    if (!isRejectedOrDropped || !isInactive) {
      console.error(`Listing not eligible for deletion. Status: ${listing.transformation_status}, Active: ${listing.is_active}`);
      return new Response(
        JSON.stringify({ 
          error: "Only rejected/dropped and inactive listings can be deleted",
          details: { isRejectedOrDropped, isInactive }
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Delete from listing_details first (foreign key constraint)
    const { error: detailsDeleteError } = await supabaseAdmin
      .from("listing_details")
      .delete()
      .eq("listing_id", listingId);

    if (detailsDeleteError) {
      console.error("Error deleting listing details:", detailsDeleteError);
      // Continue even if no details exist
    }

    // Delete from listing_changelog
    const { error: changelogDeleteError } = await supabaseAdmin
      .from("listing_changelog")
      .delete()
      .eq("listing_id", listingId);

    if (changelogDeleteError) {
      console.error("Error deleting listing changelog:", changelogDeleteError);
      // Continue even if no changelog exists
    }

    // Delete from listing_pending_fields
    const { error: pendingFieldsDeleteError } = await supabaseAdmin
      .from("listing_pending_fields")
      .delete()
      .eq("listing_id", listingId);

    if (pendingFieldsDeleteError) {
      console.error("Error deleting pending fields:", pendingFieldsDeleteError);
      // Continue even if no pending fields exist
    }

    // Delete the listing itself
    const { error: listingDeleteError } = await supabaseAdmin
      .from("listings")
      .delete()
      .eq("id", listingId);

    if (listingDeleteError) {
      console.error("Error deleting listing:", listingDeleteError);
      return new Response(
        JSON.stringify({ error: "Failed to delete listing", details: listingDeleteError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Successfully deleted listing: ${listingId}`);

    return new Response(
      JSON.stringify({ success: true, message: "Listing deleted successfully" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
