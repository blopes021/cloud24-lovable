import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface FinancialCategory {
  id: string;
  company_id: string;
  name: string;
  type: "income" | "expense";
  color: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  company_id: string;
  type: "income" | "expense";
  description: string;
  amount: number;
  due_date: string;
  paid_date: string | null;
  status: "pending" | "paid" | "overdue" | "cancelled";
  category_id: string | null;
  contact_id: string | null;
  service_order_id: string | null;
  quote_id: string | null;
  payment_method: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  category?: FinancialCategory | null;
  contact?: {
    id: string;
    name: string;
  } | null;
}

export interface CashFlowSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  pendingIncome: number;
  pendingExpense: number;
  overdueIncome: number;
  overdueExpense: number;
}

export function useFinancial() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchCategories = useCallback(async () => {
    if (!company) return;
    
    const { data, error } = await supabase
      .from("financial_categories")
      .select("*")
      .eq("company_id", company.id)
      .order("name");

    if (error) {
      console.error("Error fetching categories:", error);
    } else {
      setCategories((data as unknown as FinancialCategory[]) || []);
    }
  }, [company]);

  const fetchTransactions = useCallback(async (filters?: {
    type?: "income" | "expense";
    status?: Transaction["status"];
    startDate?: string;
    endDate?: string;
  }) => {
    if (!company) return;
    
    setIsLoading(true);
    let query = supabase
      .from("transactions")
      .select(`
        *,
        category:financial_categories(id, name, type, color),
        contact:contacts(id, name)
      `)
      .eq("company_id", company.id)
      .order("due_date", { ascending: false });

    if (filters?.type) {
      query = query.eq("type", filters.type);
    }
    if (filters?.status) {
      query = query.eq("status", filters.status);
    }
    if (filters?.startDate) {
      query = query.gte("due_date", filters.startDate);
    }
    if (filters?.endDate) {
      query = query.lte("due_date", filters.endDate);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching transactions:", error);
      toast({
        title: "Erro ao carregar transações",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setTransactions((data as unknown as Transaction[]) || []);
    }
    setIsLoading(false);
  }, [company, toast]);

  useEffect(() => {
    fetchCategories();
    fetchTransactions();
  }, [fetchCategories, fetchTransactions]);

  const createCategory = async (data: {
    name: string;
    type: "income" | "expense";
    color?: string;
  }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data: category, error } = await supabase
      .from("financial_categories")
      .insert({
        company_id: company.id,
        name: data.name,
        type: data.type,
        color: data.color || "#6366f1",
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar categoria",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Categoria criada!" });
    await fetchCategories();
    return { error: null, data: category as FinancialCategory };
  };

  const createTransaction = async (data: {
    type: "income" | "expense";
    description: string;
    amount: number;
    due_date: string;
    category_id?: string;
    contact_id?: string;
    service_order_id?: string;
    quote_id?: string;
    payment_method?: string;
    notes?: string;
  }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data: transaction, error } = await supabase
      .from("transactions")
      .insert({
        company_id: company.id,
        type: data.type,
        description: data.description,
        amount: data.amount,
        due_date: data.due_date,
        status: "pending",
        category_id: data.category_id || null,
        contact_id: data.contact_id || null,
        service_order_id: data.service_order_id || null,
        quote_id: data.quote_id || null,
        payment_method: data.payment_method || null,
        notes: data.notes || null,
      })
      .select(`
        *,
        category:financial_categories(id, name, type, color),
        contact:contacts(id, name)
      `)
      .single();

    if (error) {
      toast({
        title: "Erro ao criar transação",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Transação criada!" });
    await fetchTransactions();
    return { error: null, data: transaction as unknown as Transaction };
  };

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    const updateData: Record<string, unknown> = {};
    
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.amount !== undefined) updateData.amount = updates.amount;
    if (updates.due_date !== undefined) updateData.due_date = updates.due_date;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.category_id !== undefined) updateData.category_id = updates.category_id;
    if (updates.payment_method !== undefined) updateData.payment_method = updates.payment_method;
    if (updates.notes !== undefined) updateData.notes = updates.notes;
    if (updates.paid_date !== undefined) updateData.paid_date = updates.paid_date;
    
    if (updates.status === "paid" && !updates.paid_date) {
      updateData.paid_date = new Date().toISOString().split("T")[0];
    }

    const { error } = await supabase
      .from("transactions")
      .update(updateData)
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao atualizar transação",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Transação atualizada!" });
    await fetchTransactions();
    return { error: null };
  };

  const deleteTransaction = async (id: string) => {
    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao excluir transação",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Transação excluída!" });
    await fetchTransactions();
    return { error: null };
  };

  const markAsPaid = async (id: string, paymentMethod?: string) => {
    return updateTransaction(id, {
      status: "paid",
      paid_date: new Date().toISOString().split("T")[0],
      payment_method: paymentMethod,
    });
  };

  const getCashFlowSummary = useCallback((): CashFlowSummary => {
    const paidTransactions = transactions.filter((t) => t.status === "paid");
    const pendingTransactions = transactions.filter((t) => t.status === "pending");
    const overdueTransactions = transactions.filter((t) => t.status === "overdue");

    const totalIncome = paidTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = paidTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const pendingIncome = pendingTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const pendingExpense = pendingTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const overdueIncome = overdueTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const overdueExpense = overdueTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      pendingIncome,
      pendingExpense,
      overdueIncome,
      overdueExpense,
    };
  }, [transactions]);

  return {
    transactions,
    categories,
    isLoading,
    createCategory,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    markAsPaid,
    getCashFlowSummary,
    fetchTransactions,
    refetch: fetchTransactions,
  };
}
