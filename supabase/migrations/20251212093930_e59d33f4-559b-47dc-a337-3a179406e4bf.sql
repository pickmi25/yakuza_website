-- Drop and recreate the update policy as PERMISSIVE (default)
DROP POLICY IF EXISTS "Anyone can update their own draft applications" ON public.dealer_enquiries;

-- Create the policy explicitly as PERMISSIVE
CREATE POLICY "Anyone can update their own draft applications" 
ON public.dealer_enquiries 
AS PERMISSIVE
FOR UPDATE 
TO public
USING (status = 'draft')
WITH CHECK (status IN ('draft', 'pending'));