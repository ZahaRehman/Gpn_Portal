-- Add contact preference field to agency_users table
ALTER TABLE public.agency_users 
ADD COLUMN contact_preference text DEFAULT 'append' CHECK (contact_preference IN ('override', 'append'));