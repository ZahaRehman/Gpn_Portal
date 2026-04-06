// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  console.log(`[BILLING-RUN] ${new Date().toISOString()} ${step}${details ? ` - ${JSON.stringify(details)}` : ""}`);
};

function computeNextBillingAtFromAnchor(anchorAtIso: string, billedPeriodStartIso: string) {
  const anchor = new Date(anchorAtIso);
  const billed = new Date(billedPeriodStartIso);

  if (Number.isNaN(anchor.getTime()) || Number.isNaN(billed.getTime())) {
    throw new Error("Invalid anchorAt or billedPeriodStart timestamp");
  }

  const intendedDay = anchor.getUTCDate();
  const hours = anchor.getUTCHours();
  const minutes = anchor.getUTCMinutes();
  const seconds = anchor.getUTCSeconds();
  const ms = anchor.getUTCMilliseconds();

  const billedYear = billed.getUTCFullYear();
  const billedMonth0 = billed.getUTCMonth();

  const targetMonthIndex = billedMonth0 + 1;
  const targetYear = billedYear + Math.floor(targetMonthIndex / 12);
  const targetMonth0 = ((targetMonthIndex % 12) + 12) % 12;

  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonth0 + 1, 0)).getUTCDate();
  const dueDay = Math.min(intendedDay, lastDayOfTargetMonth);

  return new Date(Date.UTC(targetYear, targetMonth0, dueDay, hours, minutes, seconds, ms)).toISOString();
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const now = new Date();
    const windowStart = new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      now.getUTCHours(),
      0,
      0,
      0,
    ));
    const windowEnd = new Date(windowStart.getTime() + 60 * 60 * 1000);

    logStep("Starting hourly billing run", { now: now.toISOString(), windowStart: windowStart.toISOString(), windowEnd: windowEnd.toISOString() });

    // Find agencies due in this hour window (UTC).
    const { data: dueAgencies, error: dueErr } = await supabase
      .from("agency_users")
      .select("id, name, billing_status, billing_anchor_at, next_billing_at")
      .in("billing_status", ["active", "grace_period"])
      .not("next_billing_at", "is", null)
      .gte("next_billing_at", windowStart.toISOString())
      .lt("next_billing_at", windowEnd.toISOString());

    // Also include agencies that are active but have never been anchored (next_billing_at is null);
    // those will be anchored at the moment of first billing (only if they have >= 1 active listing).
    const { data: bootstrapAgencies, error: bootstrapErr } = await supabase
      .from("agency_users")
      .select("id, name, billing_status, billing_anchor_at, next_billing_at")
      .in("billing_status", ["active", "grace_period"])
      .is("next_billing_at", null);

    if (dueErr) throw dueErr;
    if (bootstrapErr) throw bootstrapErr;

    const byId = new Map<string, any>();
    for (const a of (dueAgencies ?? [])) byId.set(a.id, a);
    for (const a of (bootstrapAgencies ?? [])) byId.set(a.id, a);
    const agencies = Array.from(byId.values());

    if (!agencies || agencies.length === 0) {
      logStep("No agencies due in this window");
      return new Response(JSON.stringify({ message: "No agencies due in this hour window", processed: 0, windowStart: windowStart.toISOString(), windowEnd: windowEnd.toISOString() }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logStep("Found candidate agencies", { count: agencies.length });

    let successCount = 0;
    let failureCount = 0;
    let skippedCount = 0;
    const results: any[] = [];

    for (const agency of agencies) {
      try {
        logStep("Processing agency", { agencyId: agency.id, name: agency.name, next_billing_at: agency.next_billing_at, billing_anchor_at: agency.billing_anchor_at });

        // Check if agency has active listings
        const { count: listingCount } = await supabase
          .from("listings")
          .select("*", { count: "exact", head: true })
          .eq("agency_id", agency.id)
          .eq("is_active", true);

        if ((listingCount ?? 0) === 0) {
          logStep("Agency has no active listings, skipping", { agencyId: agency.id });
          skippedCount++;
          results.push({ agency_id: agency.id, status: "skipped", reason: "no_active_listings" });
          continue;
        }

        const periodStart = agency.next_billing_at ?? windowStart.toISOString();

        // Call create-billing-cycle via internal HTTP
        const createCycleUrl = `${SUPABASE_URL}/functions/v1/create-billing-cycle`;
        const response = await fetch(createCycleUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          },
          body: JSON.stringify({ agency_id: agency.id, period_start: periodStart }),
        });

        const result = await response.json();

        if (!response.ok) {
          logStep("Billing cycle creation failed", { agencyId: agency.id, error: result.error });
          failureCount++;
          results.push({ agency_id: agency.id, status: "failed", error: result.error });
        } else {
          logStep("Billing cycle created successfully", {
            agencyId: agency.id,
            cycleId: result.cycle?.id,
            alreadyExisted: result.already_existed,
          });
          successCount++;
          results.push({
            agency_id: agency.id,
            status: result.already_existed ? "already_existed" : "created",
            cycle_id: result.cycle?.id,
          });

          // If this is the first ever billing for this agency, set the anchor at the billing moment.
          // (Do NOT anchor on upload or on Stripe setup payment.)
          const anchorAt = agency.billing_anchor_at ?? periodStart;
          const nextBillingAt = computeNextBillingAtFromAnchor(anchorAt, periodStart);

          // First, try a strict optimistic update for existing schedules
          let advanceErr = null;
          let updatedCount = 0;

          if (agency.next_billing_at) {
            const { error, data } = await supabase
              .from("agency_users")
              .update({
                billing_anchor_at: anchorAt,
                next_billing_at: nextBillingAt,
                last_billed_at: periodStart,
              })
              .eq("id", agency.id)
              .eq("next_billing_at", agency.next_billing_at)
              .select("id");

            advanceErr = error;
            updatedCount = data?.length ?? 0;
          }

          // If no row was updated (first billing or schedule drift), fall back to a simple id-based update.
          if (!advanceErr && updatedCount === 0) {
            const { error } = await supabase
              .from("agency_users")
              .update({
                billing_anchor_at: anchorAt,
                next_billing_at: nextBillingAt,
                last_billed_at: periodStart,
              })
              .eq("id", agency.id);

            advanceErr = error;
          }

          if (advanceErr) {
            logStep("Failed to advance next_billing_at", { agencyId: agency.id, error: advanceErr });
          } else {
            logStep("Advanced next_billing_at", { agencyId: agency.id, next_billing_at: nextBillingAt });
          }
        }
      } catch (agencyError: any) {
        const msg = agencyError instanceof Error ? agencyError.message : String(agencyError);
        logStep("Error processing agency", { agencyId: agency.id, error: msg });
        failureCount++;
        results.push({ agency_id: agency.id, status: "error", error: msg });
      }
    }

    const summary = {
      date: now.toISOString(),
      window_start: windowStart.toISOString(),
      window_end: windowEnd.toISOString(),
      total_agencies: agencies.length,
      success: successCount,
      failed: failureCount,
      skipped: skippedCount,
      results,
    };

    logStep("Billing run complete", summary);

    return new Response(JSON.stringify(summary), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    const msg = e instanceof Error ? e.message : String(e);
    logStep("Fatal error", { error: msg });
    console.error("billing-run error:", e);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
