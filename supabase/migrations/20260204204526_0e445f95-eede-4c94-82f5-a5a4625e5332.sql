-- =====================================================
-- CRM MODULE: Contacts, Products, OS, Quotes, Financial
-- =====================================================

-- Enum for OS status
CREATE TYPE public.os_status AS ENUM ('pending', 'in_progress', 'waiting_parts', 'completed', 'cancelled');

-- Enum for quote status
CREATE TYPE public.quote_status AS ENUM ('draft', 'sent', 'approved', 'rejected', 'expired');

-- Enum for transaction type
CREATE TYPE public.transaction_type AS ENUM ('income', 'expense');

-- Enum for transaction status
CREATE TYPE public.transaction_status AS ENUM ('pending', 'paid', 'overdue', 'cancelled');

-- Enum for ticket status
CREATE TYPE public.ticket_status AS ENUM ('open', 'pending', 'resolved', 'closed');

-- =====================================================
-- CONTACTS (Customers/Clients)
-- =====================================================
CREATE TABLE public.contacts (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    whatsapp TEXT,
    document TEXT, -- CPF/CNPJ
    address TEXT,
    city TEXT,
    state TEXT,
    zip_code TEXT,
    notes TEXT,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =====================================================
-- PRODUCT CATEGORIES
-- =====================================================
CREATE TABLE public.product_categories (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =====================================================
-- PRODUCTS/SERVICES
-- =====================================================
CREATE TABLE public.products (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES public.product_categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    sku TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    cost DECIMAL(10,2) DEFAULT 0,
    stock_quantity INTEGER DEFAULT 0,
    min_stock INTEGER DEFAULT 0,
    is_service BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =====================================================
-- SERVICE ORDERS (OS)
-- =====================================================
CREATE TABLE public.service_orders (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
    assigned_to UUID, -- User ID of the technician
    order_number SERIAL,
    title TEXT NOT NULL,
    description TEXT,
    status os_status NOT NULL DEFAULT 'pending',
    priority INTEGER DEFAULT 2, -- 1=low, 2=medium, 3=high
    equipment TEXT,
    serial_number TEXT,
    diagnosis TEXT,
    solution TEXT,
    estimated_cost DECIMAL(10,2),
    final_cost DECIMAL(10,2),
    estimated_date DATE,
    completed_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- OS Items (products/services used in the OS)
CREATE TABLE public.service_order_items (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    service_order_id UUID REFERENCES public.service_orders(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =====================================================
-- QUOTES (Orçamentos)
-- =====================================================
CREATE TABLE public.quotes (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
    service_order_id UUID REFERENCES public.service_orders(id) ON DELETE SET NULL,
    quote_number SERIAL,
    title TEXT NOT NULL,
    description TEXT,
    status quote_status NOT NULL DEFAULT 'draft',
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,
    tax DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL DEFAULT 0,
    valid_until DATE,
    notes TEXT,
    terms TEXT,
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Quote Items
CREATE TABLE public.quote_items (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    quote_id UUID REFERENCES public.quotes(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =====================================================
-- FINANCIAL (Transactions)
-- =====================================================
CREATE TABLE public.financial_categories (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    type transaction_type NOT NULL,
    color TEXT DEFAULT '#6366f1',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.transactions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES public.financial_categories(id) ON DELETE SET NULL,
    contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
    service_order_id UUID REFERENCES public.service_orders(id) ON DELETE SET NULL,
    quote_id UUID REFERENCES public.quotes(id) ON DELETE SET NULL,
    type transaction_type NOT NULL,
    status transaction_status NOT NULL DEFAULT 'pending',
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    paid_date DATE,
    payment_method TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =====================================================
-- CHAT / TICKETS SYSTEM
-- =====================================================

-- Queues (Filas de atendimento)
CREATE TABLE public.queues (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    color TEXT DEFAULT '#6366f1',
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tickets (Conversations)
CREATE TABLE public.tickets (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    instance_id UUID REFERENCES public.whatsapp_instances(id) ON DELETE SET NULL,
    contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
    queue_id UUID REFERENCES public.queues(id) ON DELETE SET NULL,
    assigned_to UUID, -- User ID
    ticket_number SERIAL,
    status ticket_status NOT NULL DEFAULT 'open',
    last_message TEXT,
    last_message_at TIMESTAMP WITH TIME ZONE,
    unread_count INTEGER DEFAULT 0,
    tags TEXT[] DEFAULT '{}',
    is_group BOOLEAN DEFAULT false,
    closed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Messages (Chat history)
CREATE TABLE public.messages (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID REFERENCES public.tickets(id) ON DELETE CASCADE NOT NULL,
    sender_type TEXT NOT NULL CHECK (sender_type IN ('contact', 'user', 'bot')),
    sender_id TEXT, -- contact phone or user id
    sender_name TEXT,
    content TEXT NOT NULL,
    media_type TEXT, -- text, image, audio, video, document
    media_url TEXT,
    is_from_me BOOLEAN DEFAULT false,
    whatsapp_message_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Quick Replies (Respostas rápidas)
CREATE TABLE public.quick_replies (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
    shortcut TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =====================================================
-- ENABLE RLS ON ALL NEW TABLES
-- =====================================================
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quick_replies ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS POLICIES FOR CRM TABLES
-- =====================================================

-- Contacts
CREATE POLICY "Users can view contacts in their company" ON public.contacts
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage contacts in their company" ON public.contacts
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Product Categories
CREATE POLICY "Users can view categories in their company" ON public.product_categories
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage categories in their company" ON public.product_categories
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Products
CREATE POLICY "Users can view products in their company" ON public.products
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage products in their company" ON public.products
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Service Orders
CREATE POLICY "Users can view OS in their company" ON public.service_orders
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage OS in their company" ON public.service_orders
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Service Order Items
CREATE POLICY "Users can view OS items" ON public.service_order_items
FOR SELECT USING (
    service_order_id IN (SELECT id FROM public.service_orders WHERE company_id = public.get_user_company_id(auth.uid()))
);

CREATE POLICY "Users can manage OS items" ON public.service_order_items
FOR ALL USING (
    service_order_id IN (SELECT id FROM public.service_orders WHERE company_id = public.get_user_company_id(auth.uid()))
);

-- Quotes
CREATE POLICY "Users can view quotes in their company" ON public.quotes
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage quotes in their company" ON public.quotes
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Quote Items
CREATE POLICY "Users can view quote items" ON public.quote_items
FOR SELECT USING (
    quote_id IN (SELECT id FROM public.quotes WHERE company_id = public.get_user_company_id(auth.uid()))
);

CREATE POLICY "Users can manage quote items" ON public.quote_items
FOR ALL USING (
    quote_id IN (SELECT id FROM public.quotes WHERE company_id = public.get_user_company_id(auth.uid()))
);

-- Financial Categories
CREATE POLICY "Users can view financial categories" ON public.financial_categories
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage financial categories" ON public.financial_categories
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Transactions
CREATE POLICY "Users can view transactions in their company" ON public.transactions
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage transactions in their company" ON public.transactions
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Queues
CREATE POLICY "Users can view queues in their company" ON public.queues
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage queues in their company" ON public.queues
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Tickets
CREATE POLICY "Users can view tickets in their company" ON public.tickets
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage tickets in their company" ON public.tickets
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- Messages
CREATE POLICY "Users can view messages from their tickets" ON public.messages
FOR SELECT USING (
    ticket_id IN (SELECT id FROM public.tickets WHERE company_id = public.get_user_company_id(auth.uid()))
);

CREATE POLICY "Users can manage messages from their tickets" ON public.messages
FOR ALL USING (
    ticket_id IN (SELECT id FROM public.tickets WHERE company_id = public.get_user_company_id(auth.uid()))
);

-- Quick Replies
CREATE POLICY "Users can view quick replies" ON public.quick_replies
FOR SELECT USING (company_id = public.get_user_company_id(auth.uid()));

CREATE POLICY "Users can manage quick replies" ON public.quick_replies
FOR ALL USING (company_id = public.get_user_company_id(auth.uid()));

-- =====================================================
-- TRIGGERS FOR updated_at
-- =====================================================
CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON public.contacts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_service_orders_updated_at BEFORE UPDATE ON public.service_orders
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON public.quotes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON public.transactions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON public.tickets
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- ENABLE REALTIME FOR TICKETS AND MESSAGES
-- =====================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.tickets;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;