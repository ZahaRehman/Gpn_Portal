// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Supabase client using the caller's JWT (anon key + auth header)
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user?.email) {
      return new Response(JSON.stringify({ error: "User not authenticated" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    // 1) Find agency id
    const { data: agencyRow, error: agencyErr } = await supabase
      .from("agency_users")
      .select("id")
      .eq("email", user.email)
      .maybeSingle();

    if (agencyErr || !agencyRow?.id) {
      return new Response(JSON.stringify({ error: "Agency not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 404,
      });
    }

    // 2) Read subscriptions row for PM + customer
    const { data: subRow, error: subErr } = await supabase
      .from("subscriptions")
      .select("default_payment_method_id, stripe_customer_id")
      .eq("agency_id", agencyRow.id)
      .maybeSingle();

    if (subErr || !subRow) {
      return new Response(JSON.stringify({ error: "Subscription not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 404,
      });
    }

    const customerId = subRow.stripe_customer_id ?? null;
    let paymentMethodId = subRow.default_payment_method_id ?? null;

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY_TEST") || "", {
      apiVersion: "2024-06-20",
    });

    // Fallback: if we don't have a PM on the row, try the Stripe customer's default PM
    if (!paymentMethodId && customerId) {
      const customer = await stripe.customers.retrieve(customerId, {
        expand: ["invoice_settings.default_payment_method"],
      });
      // @ts-ignore
      const pm = customer?.invoice_settings?.default_payment_method;
      paymentMethodId = typeof pm === "string" ? pm : pm?.id ?? null;
    }

    if (!paymentMethodId) {
      return new Response(JSON.stringify({ error: "No payment method found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 404,
      });
    }

    // Retrieve PM details
    const pm = await stripe.paymentMethods.retrieve(paymentMethodId);
    const cardData = {
      brand: pm.card?.brand ?? null,
      last4: pm.card?.last4 ?? null,
      expMonth: pm.card?.exp_month ?? null,
      expYear: pm.card?.exp_year ?? null,
    };

    return new Response(JSON.stringify({ paymentMethod: cardData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("Error retrieving payment details:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to retrieve payment details" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
