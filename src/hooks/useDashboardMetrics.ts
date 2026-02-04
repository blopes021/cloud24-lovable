import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface DashboardMetrics {
  serviceOrders: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
  };
  quotes: {
    total: number;
    draft: number;
    sent: number;
    approved: number;
    totalValue: number;
  };
  approvals: {
    total: number;
    pending: number;
    approved: number;
    revision: number;
  };
  financial: {
    income: number;
    expense: number;
    pending: number;
  };
}

export function useDashboardMetrics() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();

  useEffect(() => {
    const fetchMetrics = async () => {
      if (!company) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        // Fetch all data in parallel
        const [
          osResult,
          quotesResult,
          approvalsResult,
          transactionsResult,
        ] = await Promise.all([
          supabase
            .from("service_orders")
            .select("id, status")
            .eq("company_id", company.id),
          supabase
            .from("quotes")
            .select("id, status, total")
            .eq("company_id", company.id),
          supabase
            .from("layout_approvals")
            .select("id, status")
            .eq("company_id", company.id),
          supabase
            .from("transactions")
            .select("id, type, status, amount")
            .eq("company_id", company.id),
        ]);

        // Process service orders
        const serviceOrders = osResult.data || [];
        const osMetrics = {
          total: serviceOrders.length,
          pending: serviceOrders.filter((o) => o.status === "pending").length,
          inProgress: serviceOrders.filter((o) => o.status === "in_progress").length,
          completed: serviceOrders.filter((o) => o.status === "completed").length,
        };

        // Process quotes
        const quotes = quotesResult.data || [];
        const quotesMetrics = {
          total: quotes.length,
          draft: quotes.filter((q) => q.status === "draft").length,
          sent: quotes.filter((q) => q.status === "sent").length,
          approved: quotes.filter((q) => q.status === "approved").length,
          totalValue: quotes.reduce((sum, q) => sum + Number(q.total || 0), 0),
        };

        // Process approvals
        const approvals = approvalsResult.data || [];
        const approvalsMetrics = {
          total: approvals.length,
          pending: approvals.filter((a) => a.status === "pending").length,
          approved: approvals.filter((a) => a.status === "approved").length,
          revision: approvals.filter((a) => a.status === "revision_requested").length,
        };

        // Process financial
        const transactions = transactionsResult.data || [];
        const financialMetrics = {
          income: transactions
            .filter((t) => t.type === "income" && t.status === "paid")
            .reduce((sum, t) => sum + Number(t.amount || 0), 0),
          expense: transactions
            .filter((t) => t.type === "expense" && t.status === "paid")
            .reduce((sum, t) => sum + Number(t.amount || 0), 0),
          pending: transactions
            .filter((t) => t.status === "pending")
            .reduce((sum, t) => sum + Number(t.amount || 0), 0),
        };

        setMetrics({
          serviceOrders: osMetrics,
          quotes: quotesMetrics,
          approvals: approvalsMetrics,
          financial: financialMetrics,
        });
      } catch (error) {
        console.error("Error fetching dashboard metrics:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMetrics();
  }, [company]);

  return { metrics, isLoading };
}
