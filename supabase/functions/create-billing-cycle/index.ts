// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CREATE-BILLING-CYCLE] ${new Date().toISOString()} ${step}${detailsStr}`);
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

function calculateFees(listingCount: number, isFirstMonth: boolean) {
  const { BASE_FEE, INCLUDED_LISTINGS, TIERS } = BILLING_CONFIG;

  if (listingCount === 0) {
    return { baseFee: 0, overageCharges: 0, total: 0, tierBreakdown: [], formulaString: "No active listings — $0.00" };
  }

  const baseFee = isFirstMonth ? 0 : BASE_FEE;
  const overage = Math.max(listingCount - INCLUDED_LISTINGS, 0);
  const tierBreakdown: Array<{ label: string; count: number; rate: number; amount: number }> = [];
  let overageCharges = 0;
  const formulaParts: string[] = [];

  formulaParts.push(isFirstMonth ? "Base: $0 (first month)" : `Base: $${baseFee}`);

  if (overage > 0) {
    let remaining = overage;
    for (const tier of TIERS) {
      if (remaining <= 0) break;
      const tierCapacity = tier.max === Infinity ? remaining : tier.max - tier.min + 1;
      const inThisTier = Math.min(remaining, tierCapacity);
      const amount = Math.round(inThisTier * tier.rate * 100) / 100;
      overageCharges += amount;
      const label = tier.max === Infinity ? `${tier.min}+` : `${tier.min}-${tier.max}`;
      tierBreakdown.push({ label, count: inThisTier, rate: tier.rate, amount });
      formulaParts.push(`${inThisTier}×$${tier.rate} (${label})=$${amount}`);
      remaining -= inThisTier;
    }
  }

  const total = Math.round((baseFee + overageCharges) * 100) / 100;
  return { baseFee, overageCharges: Math.round(overageCharges * 100) / 100, total, tierBreakdown, formulaString: formulaParts.join(" + ") };
}

function computeNextFromAnchor(anchorAtIso: string, billedPeriodStartIso: string) {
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

function computeBillingPeriodFromAnchor(periodStartIso: string, anchorAtIso?: string | null) {
  const startIso = new Date(periodStartIso).toISOString();

  if (anchorAtIso) {
    const endIso = computeNextFromAnchor(anchorAtIso, startIso);
    return { start: startIso, end: endIso };
  }

  // Fallback: approximate month add with clamping when anchor is unavailable.
  const start = new Date(startIso);
  const year = start.getUTCFullYear();
  const month0 = start.getUTCMonth();
  const day = start.getUTCDate();
  const hours = start.getUTCHours();
  const minutes = start.getUTCMinutes();
  const seconds = start.getUTCSeconds();
  const ms = start.getUTCMilliseconds();

  const targetMonthIndex = month0 + 1;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const targetMonth0 = ((targetMonthIndex % 12) + 12) % 12;

  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonth0 + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);

  const endIso = new Date(Date.UTC(targetYear, targetMonth0, clampedDay, hours, minutes, seconds, ms)).toISOString();
  return { start: startIso, end: endIso };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY_TEST")!;
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const { agency_id, period_start } = await req.json();
    if (!agency_id) {
      return new Response(JSON.stringify({ error: "agency_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logStep("Starting billing cycle creation", { agency_id, period_start });

    // 1. Look up agency
    const { data: agency, error: agencyErr } = await supabase
      .from("agency_users")
      .select("id, billing_anchor_at, next_billing_at, billing_status, account_approved_at")
      .eq("id", agency_id)
      .single();

    if (agencyErr || !agency) {
      logStep("Agency not found", { agency_id, error: agencyErr });
      return new Response(JSON.stringify({ error: "Agency not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Look up subscription
    const { data: subscription, error: subErr } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id, default_payment_method_id")
      .eq("agency_id", agency_id)
      .maybeSingle();

    if (subErr || !subscription?.stripe_customer_id) {
      logStep("Subscription/customer not found", { agency_id, error: subErr });
      return new Response(JSON.stringify({ error: "No Stripe customer found for agency" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Compute billing period (anchor timestamp)
    const startAt = period_start ?? agency.next_billing_at ?? agency.billing_anchor_at;
    if (!startAt) {
      logStep("Missing billing anchor/next_billing_at", { agency_id });
      return new Response(JSON.stringify({ error: "Agency is missing billing_anchor_at/next_billing_at" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const period = computeBillingPeriodFromAnchor(startAt, agency.billing_anchor_at);
    logStep("Computed billing period", period);

    // 4. Idempotency check
    const { data: existingCycle } = await supabase
      .from("monthly_billing_cycles")
      .select("*")
      .eq("agency_id", agency_id)
      .eq("billing_period_start", period.start)
      .maybeSingle();

    if (existingCycle) {
      logStep("Cycle already exists, returning existing", { cycleId: existingCycle.id });
      return new Response(JSON.stringify({ cycle: existingCycle, already_existed: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 5. Count active listings and get IDs
    const { data: activeListings, error: listErr } = await supabase
      .from("listings")
      .select("id, property_listing_id")
      .eq("agency_id", agency_id)
      .eq("is_active", true);

    if (listErr) throw listErr;

    const listingCount = activeListings?.length ?? 0;
    logStep("Active listings counted", { listingCount });

    // 6. Determine first month
    const { count: paidCycles } = await supabase
      .from("monthly_billing_cycles")
      .select("*", { count: "exact", head: true })
      .eq("agency_id", agency_id)
      .eq("status", "paid");

    const isFirstMonth = (paidCycles ?? 0) === 0;

    // 7. Calculate fees
    const fees = calculateFees(listingCount, isFirstMonth);
    logStep("Fees calculated", fees);

    // 8. Insert billing cycle
    const { data: cycle, error: insertErr } = await supabase
      .from("monthly_billing_cycles")
      .insert({
        agency_id,
        billing_period_start: period.start,
        billing_period_end: period.end,
        active_listing_count: listingCount,
        base_fee: fees.baseFee,
        additional_listing_fee: fees.overageCharges,
        total_amount: fees.total,
        is_first_month: isFirstMonth,
        calculation_formula: fees.formulaString,
        status: "pending",
        billing_model_type: "subscription",
      })
      .select()
      .single();

    if (insertErr || !cycle) {
      logStep("Failed to insert billing cycle", { error: insertErr });
      throw insertErr || new Error("Failed to insert cycle");
    }

    logStep("Billing cycle inserted", { cycleId: cycle.id });

    // 9. Insert listing snapshots
    if (activeListings && activeListings.length > 0) {
      const snapshots = activeListings.map((l: any) => ({
        billing_cycle_id: cycle.id,
        listing_id: l.id,
        property_listing_id: l.property_listing_id,
      }));

      const { error: snapErr } = await supabase
        .from("billing_listing_snapshots")
        .insert(snapshots);

      if (snapErr) {
        logStep("Failed to insert snapshots", { error: snapErr });
        // Non-fatal, continue
      }
    }

    // 10. Insert audit log
    await supabase.from("billing_audit_log").insert({
      agency_id,
      billing_cycle_id: cycle.id,
      action_type: "calculation",
      formula_used: fees.formulaString,
      new_value: {
        listing_count: listingCount,
        base_fee: fees.baseFee,
        overage: fees.overageCharges,
        total: fees.total,
        is_first_month: isFirstMonth,
      },
      notes: `Billing cycle created for period ${period.start} to ${period.end}`,
    });

    // 11. Create Stripe invoice if total > 0
    if (fees.total > 0) {
      logStep("Creating Stripe invoice", { total: fees.total });

      // Create invoice as draft first, then attach items explicitly
      const invoice = await stripe.invoices.create({
        customer: subscription.stripe_customer_id,
        default_payment_method: subscription.default_payment_method_id ?? undefined,
        auto_advance: false, // Keep as draft until we add items
        collection_method: "charge_automatically",
        metadata: { agency_id, billing_cycle_id: cycle.id },
      }, { idempotencyKey: `${cycle.id}-invoice` });

      const invoiceCurrency = (invoice.currency ?? "usd").toLowerCase();
      logStep("Draft invoice created", { invoiceId: invoice.id, currency: invoiceCurrency });

      // Base fee line item — attach to specific invoice
      if (fees.baseFee > 0) {
        await stripe.invoiceItems.create({
          customer: subscription.stripe_customer_id,
          invoice: invoice.id,
          amount: Math.round(fees.baseFee * 100),
          currency: invoiceCurrency,
          description: `Monthly base fee (includes ${BILLING_CONFIG.INCLUDED_LISTINGS} listings)`,
          metadata: { agency_id, billing_cycle_id: cycle.id },
        }, { idempotencyKey: `${cycle.id}-base` });
      }

      // Tier overage line items — attach to specific invoice
      for (let i = 0; i < fees.tierBreakdown.length; i++) {
        const tier = fees.tierBreakdown[i];
        await stripe.invoiceItems.create({
          customer: subscription.stripe_customer_id,
          invoice: invoice.id,
          amount: Math.round(tier.amount * 100),
          currency: invoiceCurrency,
          description: `Additional listings: ${tier.count} @ $${tier.rate.toFixed(2)} (tier ${tier.label})`,
          metadata: { agency_id, billing_cycle_id: cycle.id },
        }, { idempotencyKey: `${cycle.id}-tier-${i}` });
      }

      // Finalize the invoice (transitions from draft to open)
      await stripe.invoices.finalizeInvoice(invoice.id, {}, {
        idempotencyKey: `${cycle.id}-finalize`,
      });

      logStep("Invoice finalized", { invoiceId: invoice.id });

      // Pay the invoice
      const paidInvoice = await stripe.invoices.pay(invoice.id, {}, {
        idempotencyKey: `${cycle.id}-pay`,
      });

      logStep("Invoice paid", { invoiceId: paidInvoice.id, status: paidInvoice.status });

      // Update cycle with Stripe IDs
      await supabase
        .from("monthly_billing_cycles")
        .update({
          stripe_invoice_id: invoice.id,
          stripe_payment_intent_id: typeof paidInvoice.payment_intent === "string"
            ? paidInvoice.payment_intent
            : (paidInvoice.payment_intent as any)?.id ?? null,
          status: "invoiced",
        })
        .eq("id", cycle.id);
    } else {
      logStep("Zero total, marking as paid directly");
      await supabase
        .from("monthly_billing_cycles")
        .update({ status: "paid" })
        .eq("id", cycle.id);
    }

    // 12. Update subscription and agency
    await supabase
      .from("subscriptions")
      .update({ current_billing_cycle_id: cycle.id })
      .eq("agency_id", agency_id);

    await supabase
      .from("agency_users")
      .update({
        last_billing_date: new Date().toISOString().split("T")[0],
        last_billed_at: period.start,
      })
      .eq("id", agency_id);

    logStep("Billing cycle creation complete", { cycleId: cycle.id });

    return new Response(JSON.stringify({ cycle, fees }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    const msg = e instanceof Error ? e.message : String(e);
    logStep("Error", { error: msg, stack: e?.stack });
    console.error("create-billing-cycle error:", e);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
