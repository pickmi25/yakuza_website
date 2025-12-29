-- Drop and recreate the update policy with explicit roles
DROP POLICY IF EXISTS "Anyone can update their own draft applications" ON public.dealer_enquiries;

-- Grant update permission to anon role
GRANT UPDATE ON public.dealer_enquiries TO anon;
GRANT UPDATE ON public.dealer_enquiries TO authenticated;

-- Create the policy with explicit anon role
CREATE POLICY "Anyone can update their own draft applications" 
ON public.dealer_enquiries 
AS PERMISSIVE
FOR UPDATE 
TO anon, authenticated
USING (status = 'draft')
WITH CHECK (status IN ('draft', 'pending'));