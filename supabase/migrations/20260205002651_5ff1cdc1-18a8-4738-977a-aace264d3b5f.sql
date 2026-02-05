-- Add reply_to_message_id column to messages table for reply functionality
ALTER TABLE public.messages 
ADD COLUMN IF NOT EXISTS reply_to_message_id UUID REFERENCES public.messages(id);

-- Create message_reactions table for reaction functionality
CREATE TABLE IF NOT EXISTS public.message_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID,
  reaction TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create unique constraint to prevent duplicate reactions from same user
CREATE UNIQUE INDEX IF NOT EXISTS message_reactions_unique 
ON public.message_reactions(message_id, COALESCE(user_id, '00000000-0000-0000-0000-000000000000'), reaction);

-- Enable RLS
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for message_reactions
CREATE POLICY "Users can view reactions in their company tickets"
ON public.message_reactions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.messages m
    JOIN public.tickets t ON m.ticket_id = t.id
    WHERE m.id = message_id
    AND user_belongs_to_company(auth.uid(), t.company_id)
  )
);

CREATE POLICY "Users can add reactions to messages in their company"
ON public.message_reactions
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.messages m
    JOIN public.tickets t ON m.ticket_id = t.id
    WHERE m.id = message_id
    AND user_belongs_to_company(auth.uid(), t.company_id)
  )
);

CREATE POLICY "Users can delete their own reactions"
ON public.message_reactions
FOR DELETE
USING (user_id = auth.uid());

-- Enable realtime for reactions
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;