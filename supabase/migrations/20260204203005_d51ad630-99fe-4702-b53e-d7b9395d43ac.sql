-- Drop the overly permissive policy
DROP POLICY IF EXISTS "System can insert messages" ON public.chat_messages;

-- Create proper insert policy for chat_messages (via edge function with service role)
-- Messages can only be inserted by authenticated users through their instances
CREATE POLICY "Users can insert messages to their instances"
ON public.chat_messages FOR INSERT
WITH CHECK (
  instance_id IN (
    SELECT id FROM public.whatsapp_instances 
    WHERE company_id = public.get_user_company_id(auth.uid())
  )
);

-- Add policy for companies insert (needed for registration)
CREATE POLICY "Authenticated users can create companies"
ON public.companies FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Add policy for user_roles insert (for new company admins)
CREATE POLICY "Users can insert their own role"
ON public.user_roles FOR INSERT
WITH CHECK (user_id = auth.uid());