
-- Drop existing policies first
DROP POLICY IF EXISTS "Verified agency users can view changelog entries" ON public.listing_changelog;
DROP POLICY IF EXISTS "Verified agency users can create changelog entries" ON public.listing_changelog;
DROP POLICY IF EXISTS "Users can only create changelog entries for their own listings" ON public.listing_changelog;

-- Create new permissive policies that allow anyone to access the table
CREATE POLICY "Anyone can view changelog entries" 
  ON public.listing_changelog 
  FOR SELECT 
  USING (true);

CREATE POLICY "Anyone can create changelog entries" 
  ON public.listing_changelog 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Anyone can update changelog entries" 
  ON public.listing_changelog 
  FOR UPDATE 
  USING (true);
