-- ============================================
-- SALES FUNNEL (Funil de Vendas)
-- ============================================

-- Table for sales pipeline stages
CREATE TABLE public.pipeline_stages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#6366f1',
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for deals/opportunities
CREATE TABLE public.deals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  stage_id UUID NOT NULL REFERENCES public.pipeline_stages(id) ON DELETE RESTRICT,
  assigned_to UUID,
  title TEXT NOT NULL,
  description TEXT,
  value NUMERIC DEFAULT 0,
  probability INTEGER DEFAULT 50,
  expected_close_date DATE,
  won_at TIMESTAMP WITH TIME ZONE,
  lost_at TIMESTAMP WITH TIME ZONE,
  lost_reason TEXT,
  source TEXT,
  tags TEXT[] DEFAULT '{}',
  next_follow_up DATE,
  last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for deal activities/history
CREATE TABLE public.deal_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  deal_id UUID NOT NULL REFERENCES public.deals(id) ON DELETE CASCADE,
  user_id UUID,
  activity_type TEXT NOT NULL, -- note, call, email, meeting, task, stage_change
  title TEXT NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ============================================
-- LAYOUT APPROVAL (Aprovação de Layouts)
-- ============================================

-- Table for layout approvals with public token access
CREATE TABLE public.layout_approvals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  quote_id UUID REFERENCES public.quotes(id) ON DELETE SET NULL,
  service_order_id UUID REFERENCES public.service_orders(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  access_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, revision_requested
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by_name TEXT,
  approved_by_email TEXT,
  revision_requested_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for layout files
CREATE TABLE public.layout_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  approval_id UUID NOT NULL REFERENCES public.layout_approvals(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  version INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for layout comments/feedback
CREATE TABLE public.layout_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  approval_id UUID NOT NULL REFERENCES public.layout_approvals(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_email TEXT,
  is_internal BOOLEAN DEFAULT false,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ============================================
-- RLS Policies
-- ============================================

-- Pipeline Stages
ALTER TABLE public.pipeline_stages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view stages in their company" 
  ON public.pipeline_stages FOR SELECT 
  USING (company_id = get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage stages in their company" 
  ON public.pipeline_stages FOR ALL 
  USING (company_id = get_user_company_id(auth.uid()));

-- Deals
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view deals in their company" 
  ON public.deals FOR SELECT 
  USING (company_id = get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage deals in their company" 
  ON public.deals FOR ALL 
  USING (company_id = get_user_company_id(auth.uid()));

-- Deal Activities
ALTER TABLE public.deal_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view activities in their deals" 
  ON public.deal_activities FOR SELECT 
  USING (deal_id IN (SELECT id FROM public.deals WHERE company_id = get_user_company_id(auth.uid())));

CREATE POLICY "Users can manage activities in their deals" 
  ON public.deal_activities FOR ALL 
  USING (deal_id IN (SELECT id FROM public.deals WHERE company_id = get_user_company_id(auth.uid())));

-- Layout Approvals
ALTER TABLE public.layout_approvals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view approvals in their company" 
  ON public.layout_approvals FOR SELECT 
  USING (company_id = get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage approvals in their company" 
  ON public.layout_approvals FOR ALL 
  USING (company_id = get_user_company_id(auth.uid()));

-- Layout Files
ALTER TABLE public.layout_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view files in their approvals" 
  ON public.layout_files FOR SELECT 
  USING (approval_id IN (SELECT id FROM public.layout_approvals WHERE company_id = get_user_company_id(auth.uid())));

CREATE POLICY "Users can manage files in their approvals" 
  ON public.layout_files FOR ALL 
  USING (approval_id IN (SELECT id FROM public.layout_approvals WHERE company_id = get_user_company_id(auth.uid())));

-- Layout Comments
ALTER TABLE public.layout_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments in their approvals" 
  ON public.layout_comments FOR SELECT 
  USING (approval_id IN (SELECT id FROM public.layout_approvals WHERE company_id = get_user_company_id(auth.uid())));

CREATE POLICY "Users can manage comments in their approvals" 
  ON public.layout_comments FOR ALL 
  USING (approval_id IN (SELECT id FROM public.layout_approvals WHERE company_id = get_user_company_id(auth.uid())));

-- ============================================
-- Storage for Layouts
-- ============================================

INSERT INTO storage.buckets (id, name, public) 
VALUES ('layouts', 'layouts', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view layouts" 
  ON storage.objects FOR SELECT 
  USING (bucket_id = 'layouts');

CREATE POLICY "Authenticated users can upload layouts" 
  ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'layouts' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their layouts" 
  ON storage.objects FOR UPDATE 
  USING (bucket_id = 'layouts' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their layouts" 
  ON storage.objects FOR DELETE 
  USING (bucket_id = 'layouts' AND auth.uid() IS NOT NULL);

-- ============================================
-- Function to create follow-up notifications
-- ============================================

CREATE OR REPLACE FUNCTION public.create_follow_up_notification()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.next_follow_up IS NOT NULL AND NEW.assigned_to IS NOT NULL THEN
    PERFORM create_notification(
      NEW.company_id,
      '/dashboard/funil',
      'Follow-up pendente para o negócio: ' || NEW.title,
      'Follow-up Agendado',
      'reminder',
      NEW.assigned_to
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_deal_follow_up
  AFTER INSERT OR UPDATE OF next_follow_up ON public.deals
  FOR EACH ROW
  EXECUTE FUNCTION public.create_follow_up_notification();

-- ============================================
-- Function to notify on stage changes
-- ============================================

CREATE OR REPLACE FUNCTION public.notify_stage_change()
RETURNS TRIGGER AS $$
DECLARE
  v_stage_name TEXT;
BEGIN
  IF OLD.stage_id IS DISTINCT FROM NEW.stage_id AND NEW.assigned_to IS NOT NULL THEN
    SELECT name INTO v_stage_name FROM public.pipeline_stages WHERE id = NEW.stage_id;
    
    PERFORM create_notification(
      NEW.company_id,
      '/dashboard/funil',
      'O negócio "' || NEW.title || '" foi movido para: ' || v_stage_name,
      'Negócio Atualizado',
      'info',
      NEW.assigned_to
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_deal_stage_change
  AFTER UPDATE OF stage_id ON public.deals
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_stage_change();

-- Enable realtime for deals
ALTER PUBLICATION supabase_realtime ADD TABLE public.deals;
ALTER PUBLICATION supabase_realtime ADD TABLE public.layout_approvals;