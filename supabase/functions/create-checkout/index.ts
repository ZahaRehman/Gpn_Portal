import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
    });
  }
  try {
    const supabaseClient = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "");
    const authHeader = req.headers.get("Authorization");
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    // Parse request body to get agencyId, tier, email, name
    const { agencyId, tier, email, name } = await req.json();
    if (!agencyId || !tier) {
      throw new Error("agencyId and tier are required");
    }
    console.log("Creating checkout session for agency:", agencyId, "tier:", tier);
    // Construct the setup price ID environment variable name
    const setupPriceEnvVar = `SETUP_${tier.toUpperCase()}_PRICE_ID`;
    const setupPriceId = Deno.env.get(setupPriceEnvVar);
    if (!setupPriceId) {
      throw new Error(`Missing env ${setupPriceEnvVar}`);
    }
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY_TEST") || "", {
      apiVersion: "2023-10-16",
    });
    // Check if customer exists
    const userEmail = email || user.email;
    const customers = await stripe.customers.list({
      email: userEmail,
      limit: 1,
    });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }
    // Get environment URLs
    const appUrl = Deno.env.get("APP_URL") || req.headers.get("origin");
    const successUrl = `${appUrl}/billing/success`;
    const cancelUrl = `${appUrl}/signup?step=4`;
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_creation: customerId ? undefined : "always",
      customer_email: customerId ? undefined : userEmail,
      line_items: [
        {
          price: setupPriceId,
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl + "?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: cancelUrl,
      metadata: {
        user_email: userEmail,
        agency_id: agencyId,
        tier: tier,
        setup_price_id: setupPriceId,
      },
      payment_method_options: {
        card: {
          setup_future_usage: "off_session",
        },
      },
    });
    console.log("Checkout session created:", session.id);
    return new Response(
      JSON.stringify({
        url: session.url,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return new Response(
      JSON.stringify({
        error: error?.message || "Failed to create checkout session",
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
        status: 500,
      },
    );
  }
});
