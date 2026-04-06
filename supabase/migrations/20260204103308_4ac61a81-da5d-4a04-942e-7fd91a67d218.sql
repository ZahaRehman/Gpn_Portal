-- Create listing_edit_logs table for tracking all edits to listings
CREATE TABLE public.listing_edit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  agency_id UUID NOT NULL,
  user_email TEXT NOT NULL,
  action TEXT NOT NULL, -- 'field_update', 'submit_for_approval'
  field_path TEXT, -- The field that was updated (null for submit actions)
  xml_tag TEXT, -- The XML tag that was updated
  old_value TEXT, -- Previous value (truncated for large content)
  new_value TEXT, -- New value (truncated for large content)
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.listing_edit_logs ENABLE ROW LEVEL SECURITY;

-- Agencies can view their own edit logs
CREATE POLICY "Agencies can view their own edit logs"
ON public.listing_edit_logs
FOR SELECT
USING (agency_id = get_agency_id_by_email());

-- Admins can view all edit logs
CREATE POLICY "Admins can view all edit logs"
ON public.listing_edit_logs
FOR SELECT
USING (get_current_admin_role() = ANY (ARRAY['gpn_admin'::text, 'gpn_super_admin'::text]));

-- Create index for faster lookups by listing_id
CREATE INDEX idx_listing_edit_logs_listing_id ON public.listing_edit_logs(listing_id);
CREATE INDEX idx_listing_edit_logs_agency_id ON public.listing_edit_logs(agency_id);
CREATE INDEX idx_listing_edit_logs_created_at ON public.listing_edit_logs(created_at DESC);