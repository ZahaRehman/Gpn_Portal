-- Drop the existing policy first to avoid dependency issues
DROP POLICY IF EXISTS "Owner can read own subscription" ON public.subscriptions;

-- Now we can safely drop the user_id column and add agency_id
ALTER TABLE public.subscriptions DROP COLUMN user_id;
ALTER TABLE public.subscriptions ADD COLUMN agency_id uuid REFERENCES public.agency_users(id) ON DELETE CASCADE;

-- Migrate data from subscribers to subscriptions with proper handling of null dates
INSERT INTO public.subscriptions (
  stripe_customer_id,
  stripe_subscription_id,
  price_id,
  status,
  current_period_end,
  cancel_at_period_end,
  agency_id,
  updated_at
)
SELECT 
  stripe_customer_id,
  stripe_subscription_id,
  COALESCE(stripe_price_id, 'price_default') as price_id,
  status,
  COALESCE(current_period_end, now() + interval '1 month') as current_period_end,
  false as cancel_at_period_end,
  agency_id,
  COALESCE(updated_at, now()) as updated_at
FROM public.subscribers
WHERE stripe_customer_id IS NOT NULL 
  AND stripe_subscription_id IS NOT NULL
  AND agency_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- Create new RLS policies for subscriptions based on agency_id
CREATE POLICY "Agency users can read own subscriptions" 
  ON public.subscriptions 
  FOR SELECT 
  USING (agency_id IN (
    SELECT id FROM public.agency_users 
    WHERE email = auth.email()
  ));

CREATE POLICY "Agency users can update own subscriptions" 
  ON public.subscriptions 
  FOR UPDATE 
  USING (agency_id IN (
    SELECT id FROM public.agency_users 
    WHERE email = auth.email()
  ));

CREATE POLICY "Agency users can insert own subscriptions" 
  ON public.subscriptions 
  FOR INSERT 
  WITH CHECK (agency_id IN (
    SELECT id FROM public.agency_users 
    WHERE email = auth.email()
  ));

-- Add RLS policies for plan_limits table to make it readable
CREATE POLICY "Anyone can read plan limits" 
  ON public.plan_limits 
  FOR SELECT 
  USING (true);