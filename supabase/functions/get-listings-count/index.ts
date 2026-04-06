
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const apiUrl = "http://34.29.51.164:5000/listings-count";
const apiToken = Deno.env.get("API_SECRET_TOKEN") || "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[GET-LISTINGS-COUNT] Function started");
    
    // Get Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: { headers: { Authorization: req.headers.get("Authorization")! } },
      }
    );

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    
    if (authError || !user) {
      console.error("[GET-LISTINGS-COUNT] Authentication error:", authError);
      return new Response(
        JSON.stringify({ status: "error", message: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[GET-LISTINGS-COUNT] User authenticated - ${user.email}`);

    // Get the agency user data to find the agency_id
    const { data: agencyUser, error: agencyError } = await supabaseClient
      .from('agency_users')
      .select('id')
      .eq('email', user.email)
      .maybeSingle();

    if (agencyError || !agencyUser) {
      console.error("[GET-LISTINGS-COUNT] Agency user fetch error:", agencyError || "No agency user found");
      return new Response(
        JSON.stringify({ status: "error", message: "Agency not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const agency_id = agencyUser.id;
    console.log(`[GET-LISTINGS-COUNT] Agency ID: ${agency_id}`);

    // Add agency_id as a query parameter to the API URL
    const apiUrlWithParams = `${apiUrl}?agency_id=${agency_id}`;
    console.log(`[GET-LISTINGS-COUNT] API URL: ${apiUrlWithParams}`);

    // Make request to external API with the agency_id parameter
    const response = await fetch(apiUrlWithParams, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiToken}`
      }
    });

    if (!response.ok) {
      console.error(`[GET-LISTINGS-COUNT] API responded with status: ${response.status}`);
      return new Response(
        JSON.stringify({ status: "error", message: `API responded with status: ${response.status}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse the response
    const data = await response.json();
    console.log(`[GET-LISTINGS-COUNT] API response received: ${JSON.stringify(data)}`);

    // Return the response
    return new Response(
      JSON.stringify(data),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[GET-LISTINGS-COUNT] Error:", error);
    return new Response(
      JSON.stringify({ status: "error", message: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
