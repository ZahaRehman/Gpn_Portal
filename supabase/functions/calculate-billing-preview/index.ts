import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BILLING_CONFIG = {
  BASE_FEE: 165,
  INCLUDED_LISTINGS: 50,
  TIERS: [
    { min: 51, max: 200, rate: 1.5 },
    { min: 201, max: 1000, rate: 0.8 },
    { min: 1001, max: 5000, rate: 0.5 },
    { min: 5001, max: Infinity, rate: 0.4 },
  ],
};

interface TierBreakdown {
  tier: string;
  listingsInTier: number;
  rate: number;
  amount: number;
}

function calculateBilling(listingCount: number, isFirstMonth: boolean) {
  const { BASE_FEE, INCLUDED_LISTINGS, TIERS } = BILLING_CONFIG;

  if (listingCount === 0) {
    return {
      listing_count: 0,
      base_fee: 0,
      included_listings: INCLUDED_LISTINGS,
      overage: 0,
      tiers: [] as TierBreakdown[],
      overage_charges: 0,
      total: 0,
      formula_string: "No active listings — $0.00",
      is_first_month: isFirstMonth,
    };
  }

  const baseFee = isFirstMonth ? 0 : BASE_FEE;
  const overage = Math.max(listingCount - INCLUDED_LISTINGS, 0);
  const tiers: TierBreakdown[] = [];
  let overageCharges = 0;
  const formulaParts: string[] = [];

  if (baseFee > 0) {
    formulaParts.push(`Base fee: $${baseFee.toFixed(2)}`);
  } else {
    formulaParts.push("Base fee: $0.00 (first month waived)");
  }

  if (overage > 0) {
    let remaining = overage;
    for (const tier of TIERS) {
      if (remaining <= 0) break;
      const tierCapacity = tier.max === Infinity ? remaining : tier.max - tier.min + 1;
      const inThisTier = Math.min(remaining, tierCapacity);
      const amount = Math.round(inThisTier * tier.rate * 100) / 100;
      overageCharges += amount;

      const tierLabel =
        tier.max === Infinity ? `${tier.min}+ listings` : `${tier.min}-${tier.max} listings`;
      tiers.push({ tier: tierLabel, listingsInTier: inThisTier, rate: tier.rate, amount });
      formulaParts.push(`${inThisTier} × $${tier.rate.toFixed(2)} (${tierLabel}) = $${amount.toFixed(2)}`);
      remaining -= inThisTier;
    }
  }

  const total = Math.round((baseFee + overageCharges) * 100) / 100;
  formulaParts.push(`Total: $${total.toFixed(2)}/month`);

  return {
    listing_count: listingCount,
    base_fee: baseFee,
    included_listings: INCLUDED_LISTINGS,
    overage,
    tiers,
    overage_charges: Math.round(overageCharges * 100) / 100,
    total,
    formula_string: formulaParts.join(" + "),
    is_first_month: isFirstMonth,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userEmail = claimsData.claims.email as string;

    // Get agency_id from email
    const { data: agency, error: agencyError } = await supabase
      .from("agency_users")
      .select("id, account_approved_at")
      .eq("email", userEmail)
      .maybeSingle();

    if (agencyError || !agency) {
      return new Response(JSON.stringify({ error: "Agency not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Count active listings
    const { count, error: countError } = await supabase
      .from("listings")
      .select("*", { count: "exact", head: true })
      .eq("agency_id", agency.id)
      .eq("is_active", true);

    if (countError) throw countError;

    // Determine first month: check if any paid billing cycles exist
    const { count: paidCycles, error: cycleError } = await supabase
      .from("monthly_billing_cycles")
      .select("*", { count: "exact", head: true })
      .eq("agency_id", agency.id)
      .eq("status", "paid");

    if (cycleError) throw cycleError;

    const isFirstMonth = (paidCycles ?? 0) === 0;
    const billing = calculateBilling(count ?? 0, isFirstMonth);

    return new Response(JSON.stringify(billing), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("calculate-billing-preview error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
