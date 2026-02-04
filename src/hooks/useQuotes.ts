import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface QuoteItem {
  id: string;
  quote_id: string;
  product_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface Quote {
  id: string;
  company_id: string;
  contact_id: string | null;
  service_order_id: string | null;
  quote_number: number;
  title: string;
  description: string | null;
  status: "draft" | "sent" | "approved" | "rejected" | "expired";
  subtotal: number;
  discount: number | null;
  tax: number | null;
  total: number;
  valid_until: string | null;
  terms: string | null;
  notes: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
  contact?: {
    id: string;
    name: string;
    email: string | null;
    whatsapp: string | null;
  } | null;
  items?: QuoteItem[];
}

export function useQuotes() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchQuotes = useCallback(async () => {
    if (!company) return;
    
    setIsLoading(true);
    const { data, error } = await supabase
      .from("quotes")
      .select(`
        *,
        contact:contacts(id, name, email, whatsapp)
      `)
      .eq("company_id", company.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching quotes:", error);
      toast({
        title: "Erro ao carregar orçamentos",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setQuotes((data as unknown as Quote[]) || []);
    }
    setIsLoading(false);
  }, [company, toast]);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  const createQuote = async (data: {
    title: string;
    description?: string;
    contact_id?: string;
    service_order_id?: string;
    valid_until?: string;
    terms?: string;
    notes?: string;
  }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data: quote, error } = await supabase
      .from("quotes")
      .insert({
        company_id: company.id,
        title: data.title,
        description: data.description || null,
        contact_id: data.contact_id || null,
        service_order_id: data.service_order_id || null,
        valid_until: data.valid_until || null,
        terms: data.terms || null,
        notes: data.notes || null,
        status: "draft",
      })
      .select(`
        *,
        contact:contacts(id, name, email, whatsapp)
      `)
      .single();

    if (error) {
      toast({
        title: "Erro ao criar orçamento",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Orçamento criado!" });
    await fetchQuotes();
    return { error: null, data: quote as unknown as Quote };
  };

  const updateQuote = async (id: string, updates: Partial<Quote>) => {
    const updateData: Record<string, unknown> = {};
    
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.contact_id !== undefined) updateData.contact_id = updates.contact_id;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.discount !== undefined) updateData.discount = updates.discount;
    if (updates.tax !== undefined) updateData.tax = updates.tax;
    if (updates.valid_until !== undefined) updateData.valid_until = updates.valid_until;
    if (updates.terms !== undefined) updateData.terms = updates.terms;
    if (updates.notes !== undefined) updateData.notes = updates.notes;
    
    if (updates.status === "approved") {
      updateData.approved_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("quotes")
      .update(updateData)
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao atualizar orçamento",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Orçamento atualizado!" });
    await fetchQuotes();
    return { error: null };
  };

  const deleteQuote = async (id: string) => {
    const { error } = await supabase
      .from("quotes")
      .delete()
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao excluir orçamento",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Orçamento excluído!" });
    await fetchQuotes();
    return { error: null };
  };

  const addQuoteItem = async (quoteId: string, item: {
    description: string;
    quantity: number;
    unit_price: number;
    product_id?: string;
  }) => {
    const total_price = item.quantity * item.unit_price;

    const { data, error } = await supabase
      .from("quote_items")
      .insert({
        quote_id: quoteId,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price,
        product_id: item.product_id || null,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao adicionar item",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    // Update quote totals
    await recalculateQuoteTotals(quoteId);
    
    return { error: null, data: data as QuoteItem };
  };

  const removeQuoteItem = async (itemId: string, quoteId: string) => {
    const { error } = await supabase
      .from("quote_items")
      .delete()
      .eq("id", itemId);

    if (error) {
      toast({
        title: "Erro ao remover item",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    await recalculateQuoteTotals(quoteId);
    return { error: null };
  };

  const recalculateQuoteTotals = async (quoteId: string) => {
    const { data: items } = await supabase
      .from("quote_items")
      .select("total_price")
      .eq("quote_id", quoteId);

    const subtotal = items?.reduce((sum, item) => sum + Number(item.total_price), 0) || 0;

    const { data: quote } = await supabase
      .from("quotes")
      .select("discount, tax")
      .eq("id", quoteId)
      .single();

    const discount = Number(quote?.discount) || 0;
    const tax = Number(quote?.tax) || 0;
    const total = subtotal - discount + tax;

    await supabase
      .from("quotes")
      .update({ subtotal, total })
      .eq("id", quoteId);

    await fetchQuotes();
  };

  const getQuoteItems = async (quoteId: string) => {
    const { data, error } = await supabase
      .from("quote_items")
      .select("*")
      .eq("quote_id", quoteId)
      .order("created_at");

    if (error) {
      console.error("Error fetching quote items:", error);
      return [];
    }

    return data as QuoteItem[];
  };

  return {
    quotes,
    isLoading,
    createQuote,
    updateQuote,
    deleteQuote,
    addQuoteItem,
    removeQuoteItem,
    getQuoteItems,
    refetch: fetchQuotes,
  };
}
