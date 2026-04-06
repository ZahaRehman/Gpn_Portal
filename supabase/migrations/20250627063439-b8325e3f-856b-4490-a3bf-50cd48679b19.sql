
-- Create policy for INSERT operations - users can only insert changelog entries for their own listings
CREATE POLICY "Users can only create changelog entries for their own listings" 
  ON public.listing_changelog 
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 
      FROM public.listings 
      WHERE id = listing_changelog.listing_id 
      AND agency_id = auth.uid()
    )
  );
