// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  console.log(
    `[ACTIVATE-BILLING-FIRST-LISTING] ${new Date().toISOString()} ${step}${
      details ? ` - ${JSON.stringify(details)}` : ""
    }`,
  );
};

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json().catch(() => ({}));
    const agency_id = body?.agency_id;
    const reset_at = body?.reset_at; // ISO timestamp string; optional

    if (!isNonEmptyString(agency_id)) {
      return new Response(
        JSON.stringify({ error: "agency_id is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const resetAtIso = isNonEmptyString(reset_at)
      ? new Date(reset_at).toISOString()
      : new Date().toISOString();

    // Only proceed if the agency currently has >= 1 active listing.
    const { count: activeListingCount, error: listingCountErr } = await supabase
      .from("listings")
      .select("*", { count: "exact", head: true })
      .eq("agency_id", agency_id)
      .eq("is_active", true);

    if (listingCountErr) throw listingCountErr;

    if ((activeListingCount ?? 0) === 0) {
      return new Response(
        JSON.stringify({
          error: "No active listings for this agency. Billing will not be activated.",
          active_listing_count: activeListingCount ?? 0,
        }),
        { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Clear grace flags so suspend/grace enforcement doesn't immediately re-trigger.
    await supabase
      .from("subscriptions")
      .update({ grace_period_active: false, grace_period_ends_at: null })
      .eq("agency_id", agency_id);

    // Reset billing schedule to the provided reset timestamp.
    // billing-run will include this agency only if it is active and has active listings.
    const { error: updateErr } = await supabase
      .from("agency_users")
      .update({
        billing_status: "active",
        billing_anchor_at: resetAtIso,
        next_billing_at: resetAtIso,
        // Keep billing_day_of_month untouched; scheduling uses anchor/next_billing_at.
      })
      .eq("id", agency_id);

    if (updateErr) throw updateErr;

    logStep("Billing activated/reset", { agency_id, resetAtIso, activeListingCount });

    return new Response(
      JSON.stringify({
        success: true,
        agency_id,
        reset_at: resetAtIso,
        active_listing_count: activeListingCount ?? 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("activate-billing-on-first-active-listing error:", e);
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

