-- Add default_currency column to agency_users table
ALTER TABLE public.agency_users 
ADD COLUMN default_currency text;