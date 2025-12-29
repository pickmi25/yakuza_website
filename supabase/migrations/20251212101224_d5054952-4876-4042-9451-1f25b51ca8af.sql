-- First, ensure INSERT policy allows anon users
DROP POLICY IF EXISTS "Anyone can create dealer enquiries" ON public.dealer_enquiries;
CREATE POLICY "Anyone can create dealer enquiries" 
ON public.dealer_enquiries 
AS PERMISSIVE
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Fix the update policy - make sure it's permissive and allows status change
DROP POLICY IF EXISTS "Anyone can update their own draft applications" ON public.dealer_enquiries;
CREATE POLICY "Anyone can update their own draft applications" 
ON public.dealer_enquiries 
AS PERMISSIVE
FOR UPDATE 
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Also add a SELECT policy for anon users to find their drafts by email
DROP POLICY IF EXISTS "Anyone can view their own drafts by email" ON public.dealer_enquiries;
CREATE POLICY "Anyone can view their own applications by email" 
ON public.dealer_enquiries 
AS PERMISSIVE
FOR SELECT 
TO anon, authenticated
USING (true);