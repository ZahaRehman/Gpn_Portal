import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );

    const { email } = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    // Get user by email using admin client
    const { data: authUser, error } = await supabaseAdmin.auth.admin.listUsers();

    if (error) {
      throw error;
    }

    // Find user with matching email
    const existingUser = authUser.users.find((user) => user.email === email);

    if (!existingUser) {
      return new Response(
        JSON.stringify({
          exists: false,
          hasAgencyRecord: false,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        },
      );
    }

    // Check if agency_users record exists using the auth user's ID
    // The agency_users.id field matches the auth user's UUID
    const { data: agencyRecord, error: agencyError } = await supabaseAdmin
      .from("agency_users")
      .select("id")
      .eq("id", existingUser.id)
      .maybeSingle();

    const hasAgencyRecord = !agencyError && agencyRecord !== null;

    // Check provider information from app_metadata
    const providers = existingUser.app_metadata?.providers || [];
    const hasEmailProvider = providers.includes("email");
    const hasGoogleProvider = providers.includes("google");
    const hasMicrosoftProvider = providers.includes("azure");

    // Determine primary provider (the one used for signup)
    // Only include provider info if agency record exists (complete signup)
    let primaryProvider = "email";
    if (hasGoogleProvider && !hasEmailProvider) {
      primaryProvider = "google";
    } else if (hasMicrosoftProvider && !hasEmailProvider) {
      primaryProvider = "microsoft";
    }

    const response: any = {
      exists: true,
      hasAgencyRecord,
    };

    // Only include provider information if agency record exists (complete signup)
    if (hasAgencyRecord) {
      response.primaryProvider = primaryProvider;
      response.providers = {
        email: hasEmailProvider,
        google: hasGoogleProvider,
        microsoft: hasMicrosoftProvider,
      };
    }

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Error checking auth details:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
