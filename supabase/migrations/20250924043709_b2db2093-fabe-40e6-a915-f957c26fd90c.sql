-- Phase 1: Database Schema Migration (Fixed)
-- Add missing fields to subscribers table
ALTER TABLE public.subscribers 
ADD COLUMN IF NOT EXISTS payment_method_id TEXT,
ADD COLUMN IF NOT EXISTS agency_id UUID;

-- Add foreign key constraint to link subscribers to agency_users
ALTER TABLE public.subscribers 
ADD CONSTRAINT fk_subscribers_agency_id 
FOREIGN KEY (agency_id) REFERENCES public.agency_users(id) ON DELETE CASCADE;

-- Migrate existing Stripe data from agency_users to subscribers
-- First, create subscription records for users who have Stripe data but no subscription
INSERT INTO public.subscribers (
  email,
  agency_id,
  stripe_customer_id,
  payment_method_id,
  stripe_subscription_id,
  status,
  plan_name,
  created_at,
  updated_at
)
SELECT 
  au.email,
  au.id as agency_id,
  au.stripe_customer_id,
  au.payment_method_id,
  'temp_sub_' || au.id::text as stripe_subscription_id, -- Temporary subscription ID
  'active' as status,
  'premium' as plan_name,
  au.created_at,
  au.updated_at
FROM public.agency_users au
WHERE au.stripe_customer_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM public.subscribers s 
  WHERE s.email = au.email OR s.agency_id = au.id
);

-- Update existing subscribers with agency_id if missing
UPDATE public.subscribers 
SET agency_id = (
  SELECT au.id 
  FROM public.agency_users au 
  WHERE au.email = subscribers.email
)
WHERE agency_id IS NULL;

-- Update existing subscribers with Stripe data from agency_users if missing
UPDATE public.subscribers 
SET 
  stripe_customer_id = COALESCE(subscribers.stripe_customer_id, au.stripe_customer_id),
  payment_method_id = COALESCE(subscribers.payment_method_id, au.payment_method_id)
FROM public.agency_users au
WHERE subscribers.agency_id = au.id
AND (subscribers.stripe_customer_id IS NULL OR subscribers.payment_method_id IS NULL);

-- Remove Stripe fields from agency_users table
ALTER TABLE public.agency_users 
DROP COLUMN IF EXISTS stripe_customer_id,
DROP COLUMN IF EXISTS payment_method_id;