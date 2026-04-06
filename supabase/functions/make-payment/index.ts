
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

// Setup CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, priceId } = await req.json();

    if (!email || !priceId) {
      return new Response(JSON.stringify({ error: "Missing email or priceId." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Initialize Supabase client (service role key for writing/retrieving RLS-protected data)
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // 1. Lookup subscriber to get Stripe customer & payment method IDs
    const { data: user, error: userError } = await supabase
      .from("subscribers")
      .select("stripe_customer_id, payment_method_id")
      .eq("email", email)
      .maybeSingle();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "No subscriber found for the provided email." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    if (!user.stripe_customer_id || !user.payment_method_id) {
      return new Response(JSON.stringify({ error: "Missing Stripe customer ID or payment method ID." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // 2. Make payment with Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY_TEST") || "", {
      apiVersion: "2023-10-16",
    });

    // Create a PaymentIntent to make a one-time payment using the customer's default payment method
    const paymentIntent = await stripe.paymentIntents.create({
      customer: user.stripe_customer_id,
      payment_method: user.payment_method_id,
      amount: undefined, // Will fill in below.
      currency: "usd",
      confirm: true,
      off_session: true,
      automatic_payment_methods: { enabled: false },
    });

    // If the priceId is a Stripe Price ID, fetch it and use its amount
    const price = await stripe.prices.retrieve(priceId);
    if (!price?.unit_amount || !price.currency) {
      return new Response(JSON.stringify({ error: "Invalid priceId." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Update PaymentIntent with real amount if created above with undefined
    const updatedPaymentIntent = await stripe.paymentIntents.update(paymentIntent.id, {
      amount: price.unit_amount,
      currency: price.currency,
    });

    // Confirm PaymentIntent again after update
    const confirmedIntent = await stripe.paymentIntents.confirm(updatedPaymentIntent.id, {
      payment_method: user.payment_method_id,
    });

    return new Response(
      JSON.stringify({
        success: true,
        payment_intent: confirmedIntent.id,
        status: confirmedIntent.status,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    console.error("Make Payment Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || String(error) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
