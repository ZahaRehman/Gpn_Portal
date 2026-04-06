
-- Enable Row Level Security on listing_changelog table
ALTER TABLE public.listing_changelog ENABLE ROW LEVEL SECURITY;

-- Create policy for SELECT operations - only verified agency users can view changelog entries
CREATE POLICY "Verified agency users can view changelog entries" 
  ON public.listing_changelog 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 
      FROM public.agency_users 
      WHERE id = auth.uid() 
      AND status = 'verified'
    )
  );

-- Create policy for INSERT operations - only verified agency users can create changelog entries
CREATE POLICY "Verified agency users can create changelog entries" 
  ON public.listing_changelog 
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 
      FROM public.agency_users 
      WHERE id = auth.uid() 
      AND status = 'verified'
    )
  );
