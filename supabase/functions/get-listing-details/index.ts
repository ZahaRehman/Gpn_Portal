import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Authenticate the user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('User not authenticated');
    }

    const { listingIds } = await req.json();

    if (!listingIds || !Array.isArray(listingIds) || listingIds.length === 0) {
      return new Response(
        JSON.stringify({ listingDetails: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Fetching details for ${listingIds.length} listings`);

    // Use PostgreSQL ANY operator to avoid URL length issues
    const { data: listingDetails, error: detailsError } = await supabase
      .from('listing_details')
      .select('*')
      .filter('listing_id', 'in', `(${listingIds.join(',')})`);

    if (detailsError) {
      console.error('Error fetching listing details:', detailsError);
      throw detailsError;
    }

    console.log(`Successfully fetched ${listingDetails?.length || 0} listing details`);

    return new Response(
      JSON.stringify({ 
        listingDetails: listingDetails || []
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in get-listing-details function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        listingDetails: [] 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
