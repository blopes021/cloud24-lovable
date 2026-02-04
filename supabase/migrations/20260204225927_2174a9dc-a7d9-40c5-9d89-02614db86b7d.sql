-- Add fields for graphics/visual communication products
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS product_type TEXT DEFAULT 'simple',
ADD COLUMN IF NOT EXISTS unit TEXT DEFAULT 'un',
ADD COLUMN IF NOT EXISTS width_cm NUMERIC,
ADD COLUMN IF NOT EXISTS height_cm NUMERIC,
ADD COLUMN IF NOT EXISTS material TEXT,
ADD COLUMN IF NOT EXISTS finishing TEXT,
ADD COLUMN IF NOT EXISTS production_time_hours INTEGER,
ADD COLUMN IF NOT EXISTS price_per_m2 NUMERIC,
ADD COLUMN IF NOT EXISTS min_m2 NUMERIC DEFAULT 0.1,
ADD COLUMN IF NOT EXISTS setup_cost NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS colors INTEGER,
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Add comments for documentation
COMMENT ON COLUMN public.products.product_type IS 'simple, dimensional, banner, letter_box, signage, print, adhesive';
COMMENT ON COLUMN public.products.unit IS 'un, m2, m, kg, hour';
COMMENT ON COLUMN public.products.price_per_m2 IS 'Price per square meter for dimensional products';
COMMENT ON COLUMN public.products.setup_cost IS 'Fixed setup/design cost';

-- Create materials table for graphics
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'substrate',
  unit TEXT NOT NULL DEFAULT 'm2',
  cost_per_unit NUMERIC NOT NULL DEFAULT 0,
  width_cm NUMERIC,
  stock_quantity NUMERIC DEFAULT 0,
  min_stock NUMERIC DEFAULT 0,
  supplier TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

COMMENT ON COLUMN public.materials.type IS 'substrate, vinyl, ink, finishing, hardware';

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_materials_company_id ON public.materials(company_id);
CREATE INDEX IF NOT EXISTS idx_materials_type ON public.materials(type);

-- Enable RLS
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;

-- RLS policies for materials
CREATE POLICY "Users can view materials in their company"
ON public.materials FOR SELECT
USING (company_id = get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage materials in their company"
ON public.materials FOR ALL
USING (company_id = get_user_company_id(auth.uid()));

-- Create product_materials junction table
CREATE TABLE IF NOT EXISTS public.product_materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES public.materials(id) ON DELETE CASCADE,
  quantity_per_unit NUMERIC NOT NULL DEFAULT 1,
  wastage_percent NUMERIC DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_materials_product_id ON public.product_materials(product_id);
CREATE INDEX IF NOT EXISTS idx_product_materials_material_id ON public.product_materials(material_id);

-- Enable RLS
ALTER TABLE public.product_materials ENABLE ROW LEVEL SECURITY;

-- RLS policies for product_materials
CREATE POLICY "Users can view product materials"
ON public.product_materials FOR SELECT
USING (product_id IN (
  SELECT id FROM products WHERE company_id = get_user_company_id(auth.uid())
));

CREATE POLICY "Users can manage product materials"
ON public.product_materials FOR ALL
USING (product_id IN (
  SELECT id FROM products WHERE company_id = get_user_company_id(auth.uid())
));