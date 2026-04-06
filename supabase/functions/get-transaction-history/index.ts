import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function logStep(step: string, details?: any) {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[GET-TRANSACTION-HISTORY] ${step}${detailsStr}`);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY_TEST");
    if (!STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY_TEST is not set");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    // Supabase (service role) but authenticate user via bearer token
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr) throw new Error(`Authentication error: ${userErr.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");

    logStep("User authenticated", { userId: user.id, email: user.email });

    // 1) Find agency id for this user
    const { data: agencyRow, error: agencyErr } = await supabase
      .from("agency_users")
      .select("id")
      .eq("email", user.email)
      .maybeSingle();

    if (agencyErr) throw new Error(`Failed to fetch agency id: ${agencyErr.message}`);
    if (!agencyRow?.id) {
      // No agency row yet => no transactions
      return new Response(JSON.stringify({ transactions: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // 2) Read subscriptions row for this agency
    const { data: subRow, error: subErr } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("agency_id", agencyRow.id)
      .maybeSingle();

    if (subErr) throw new Error(`Failed to fetch subscriptions row: ${subErr.message}`);

    const customerId = subRow?.stripe_customer_id ?? null;
    if (!customerId) {
      // No Stripe customer yet => nothing to show
      return new Response(JSON.stringify({ transactions: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    logStep("Resolved Stripe customer", { customerId });

    const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });

    // 3) Fetch invoices (subscription bills)
    const invoices = await stripe.invoices.list({
      customer: customerId,
      limit: 24,
    });

    // 4) Fetch payment intents (setup fee & any other one-offs)
    const paymentIntents = await stripe.paymentIntents.list({
      customer: customerId,
      limit: 24,
    });

    // Build a set of PI IDs which are already represented by invoices, to avoid duplicates
    const piIdsFromInvoices = new Set(
      invoices.data
        .map((inv) => {
          const pi = inv.payment_intent;
          if (typeof pi === "string") return pi;
          // @ts-ignore
          return pi?.id ?? null;
        })
        .filter((x): x is string => !!x)
    );

    // Format invoices
    const invoiceTx = invoices.data.map((inv) => ({
      id: inv.id,
      type: "invoice" as const,
      number: inv.number ?? null,
      date: new Date(inv.created * 1000).toISOString(),
      amount: (inv.amount_paid ?? inv.total ?? 0) / 100,
      status: inv.status, // draft | open | paid | void | uncollectible
      currency: inv.currency?.toUpperCase() ?? null,
      url: inv.hosted_invoice_url ?? null,
      pdf: inv.invoice_pdf ?? null,
    }));

    // Format one-off PIs that are NOT tied to invoices (e.g., setup fee Checkout payment)
    const piTx = paymentIntents.data
      .filter((pi) => !piIdsFromInvoices.has(pi.id))
      .map((pi) => {
        const charge =
          typeof pi.latest_charge === "string"
            ? null
            : (pi.latest_charge as Stripe.Charge | null) ?? null;

        return {
          id: pi.id,
          type: "payment" as const,
          number: null,
          date: new Date(pi.created * 1000).toISOString(),
          amount: (pi.amount ?? 0) / 100,
          status: pi.status, // requires_payment_method | succeeded | canceled | ...
          currency: pi.currency?.toUpperCase() ?? null,
          url: (charge as any)?.receipt_url ?? null,
          pdf: null,
        };
      });

    // Merge & sort desc by date
    const transactions = [...invoiceTx, ...piTx].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    logStep("Returning transactions", { count: transactions.length });

    return new Response(JSON.stringify({ transactions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("Error in get-transaction-history:", error);
    return new Response(JSON.stringify({ error: error.message ?? String(error) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
