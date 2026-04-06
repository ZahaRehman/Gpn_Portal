
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from "https://esm.sh/stripe@14.21.0"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { persistSession: false } }
  )

  try {
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const { data: userData } = await supabaseClient.auth.getUser(token)
    const user = userData.user
    if (!user?.email) throw new Error('User not authenticated or email not available')

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY_TEST') || '', {
      apiVersion: '2023-10-16',
    })

    const customers = await stripe.customers.list({ email: user.email, limit: 1 })
    let customerId = customers.data[0]?.id

    if (!customerId) {
      await supabaseClient.from('subscribers').upsert({
        email: user.email,
        user_id: user.id,
        subscribed: false,
        updated_at: new Date().toISOString(),
      })
      return new Response(JSON.stringify({ subscribed: false }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'active',
      limit: 1,
    })
    
    const hasActiveSub = subscriptions.data.length > 0
    const subscription = subscriptions.data[0]
    const subscriptionEnd = hasActiveSub 
      ? new Date(subscription.current_period_end * 1000).toISOString()
      : null

    await supabaseClient.from('subscribers').upsert({
      email: user.email,
      user_id: user.id,
      stripe_customer_id: customerId,
      subscribed: hasActiveSub,
      subscription_end: subscriptionEnd,
      updated_at: new Date().toISOString(),
    })

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      subscription_end: subscriptionEnd,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
