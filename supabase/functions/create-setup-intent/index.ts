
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
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY_TEST") || "", {
      apiVersion: "2023-10-16",
    });

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { email, priceId } = await req.json();
    if (!email) throw new Error("Email is required");
    
    // Use provided priceId or default to starter plan
    const defaultPriceId = priceId || Deno.env.get("MONTHLY_STARTER_PRICE_ID") || null;

    // Get user data from agency_users for name info
    const { data: agencyData, error: agencyError } = await supabaseClient
      .from('agency_users')
      .select('id, name, contact_name')
      .eq('email', email)
      .single();

    if (agencyError && agencyError.code !== 'PGRST116') throw agencyError; // PGRST116 is "not found"

    // Check for existing subscription data via agency_id
    const { data: subscriptionData, error: subscriptionError } = await supabaseClient
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('agency_id', agencyData?.id)
      .maybeSingle();

    // If user already has a stripe_customer_id, use it
    if (subscriptionData?.stripe_customer_id) {
      console.log(`Using existing stripe_customer_id: ${subscriptionData.stripe_customer_id}`);
      const setupIntent = await stripe.setupIntents.create({
        customer: subscriptionData.stripe_customer_id,
        payment_method_types: ['card'],
      });

      // Save the SetupIntent ID and other fields
      await supabaseClient
        .from('subscriptions')
        .update({ 
          setup_payment_intent_id: setupIntent.id,
          status: 'pending',
          price_id: defaultPriceId,
          setup_paid_at: new Date().toISOString()
        })
        .eq('agency_id', agencyData?.id);

      console.log(`Saved setup_payment_intent_id: ${setupIntent.id}`);

      return new Response(JSON.stringify({ clientSecret: setupIntent.client_secret }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Check for existing Stripe customer with the same email
    const existingCustomers = await stripe.customers.list({ email, limit: 1 });
    
    // Determine customer name from available data
    const customerName = agencyData?.name || agencyData?.contact_name || email.split('@')[0];
    let stripeCustomerId;

    if (existingCustomers.data.length > 0) {
      // Use existing customer
      stripeCustomerId = existingCustomers.data[0].id;
      console.log(`Found existing Stripe customer: ${stripeCustomerId}`);
    } else {
      // Create new customer
      const customer = await stripe.customers.create({
        email,
        name: customerName,
      });
      stripeCustomerId = customer.id;
      console.log(`Created new Stripe customer: ${stripeCustomerId}`);
    }

    // Update or create subscription record in the correct table
    if (subscriptionData) {
      // Update existing subscription
      const { error: updateError } = await supabaseClient
        .from('subscriptions')
        .update({ 
          stripe_customer_id: stripeCustomerId,
          status: 'pending',
          price_id: defaultPriceId,
          setup_paid_at: new Date().toISOString()
        })
        .eq('agency_id', agencyData?.id);

      if (updateError) {
        console.error("Error updating subscriptions:", updateError);
        throw new Error(`Failed to update subscriptions: ${updateError.message}`);
      }
    } else if (agencyData?.id) {
      // Create new subscription record
      const { error: insertError } = await supabaseClient
        .from('subscriptions')
        .insert({
          agency_id: agencyData.id,
          stripe_customer_id: stripeCustomerId,
          status: 'pending',
          price_id: defaultPriceId,
          setup_paid_at: new Date().toISOString()
        });

      if (insertError) {
        console.error("Error creating subscription record:", insertError);
        throw new Error(`Failed to create subscription record: ${insertError.message}`);
      }
    } else {
      console.log("No agency_id available, skipping subscription record creation");
    }

    // Create SetupIntent
    const setupIntent = await stripe.setupIntents.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
    });

    // Save the SetupIntent ID to the subscription record
    if (agencyData?.id) {
      await supabaseClient
        .from('subscriptions')
        .update({ 
          setup_payment_intent_id: setupIntent.id,
          status: 'pending',
          price_id: defaultPriceId,
          setup_paid_at: new Date().toISOString()
        })
        .eq('agency_id', agencyData.id);
      
      console.log(`Saved setup_payment_intent_id: ${setupIntent.id}`);
    }

    return new Response(JSON.stringify({ clientSecret: setupIntent.client_secret }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Error in create-setup-intent:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
