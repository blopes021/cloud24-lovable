import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface PipelineStage {
  id: string;
  company_id: string;
  name: string;
  color: string | null;
  position: number;
  is_active: boolean;
  created_at: string;
}

export interface Deal {
  id: string;
  company_id: string;
  contact_id: string | null;
  stage_id: string;
  assigned_to: string | null;
  title: string;
  description: string | null;
  value: number;
  probability: number;
  expected_close_date: string | null;
  won_at: string | null;
  lost_at: string | null;
  lost_reason: string | null;
  source: string | null;
  tags: string[];
  next_follow_up: string | null;
  last_activity_at: string;
  created_at: string;
  updated_at: string;
  contact?: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
  };
  stage?: PipelineStage;
}

export interface DealActivity {
  id: string;
  deal_id: string;
  user_id: string | null;
  activity_type: string;
  title: string;
  description: string | null;
  scheduled_at: string | null;
  completed_at: string | null;
  created_at: string;
}

const DEFAULT_STAGES = [
  { name: "Lead", color: "#6366f1", position: 0 },
  { name: "Contato", color: "#8b5cf6", position: 1 },
  { name: "Proposta", color: "#a855f7", position: 2 },
  { name: "Negociação", color: "#f59e0b", position: 3 },
  { name: "Fechado Ganho", color: "#22c55e", position: 4 },
  { name: "Fechado Perdido", color: "#ef4444", position: 5 },
];

export function useSalesFunnel() {
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchStages = async () => {
    if (!company) return;

    const { data, error } = await supabase
      .from("pipeline_stages")
      .select("*")
      .eq("company_id", company.id)
      .order("position", { ascending: true });

    if (error) {
      console.error("Error fetching stages:", error);
      return;
    }

    // If no stages exist, create default ones
    if (!data || data.length === 0) {
      await createDefaultStages();
      return;
    }

    setStages(data);
  };

  const createDefaultStages = async () => {
    if (!company) return;

    const stagesToCreate = DEFAULT_STAGES.map((s) => ({
      company_id: company.id,
      name: s.name,
      color: s.color,
      position: s.position,
    }));

    const { data, error } = await supabase
      .from("pipeline_stages")
      .insert(stagesToCreate)
      .select();

    if (!error && data) {
      setStages(data);
    }
  };

  const fetchDeals = async () => {
    if (!company) return;

    const { data, error } = await supabase
      .from("deals")
      .select("*, contact:contacts(*), stage:pipeline_stages(*)")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching deals:", error);
      return;
    }

    setDeals(data || []);
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchStages();
      await fetchDeals();
      setIsLoading(false);
    };

    loadData();

    // Subscribe to realtime updates
    if (company) {
      const channel = supabase
        .channel("deals-changes")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "deals",
            filter: `company_id=eq.${company.id}`,
          },
          () => {
            fetchDeals();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [company]);

  const createDeal = async (deal: Partial<Deal>) => {
    if (!company) return { error: new Error("No company") };

    const { data, error } = await supabase
      .from("deals")
      .insert({
        company_id: company.id,
        title: deal.title || "Novo Negócio",
        stage_id: deal.stage_id,
        contact_id: deal.contact_id,
        assigned_to: deal.assigned_to,
        description: deal.description,
        value: deal.value || 0,
        probability: deal.probability || 50,
        expected_close_date: deal.expected_close_date,
        source: deal.source,
        next_follow_up: deal.next_follow_up,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar negócio",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Negócio criado!" });
    await fetchDeals();
    return { error: null, data };
  };

  const updateDeal = async (id: string, updates: Partial<Deal>) => {
    const { error } = await supabase
      .from("deals")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    await fetchDeals();
    return { error: null };
  };

  const moveDeal = async (dealId: string, newStageId: string) => {
    return updateDeal(dealId, { stage_id: newStageId });
  };

  const deleteDeal = async (id: string) => {
    const { error } = await supabase.from("deals").delete().eq("id", id);

    if (error) {
      toast({
        title: "Erro ao excluir",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Negócio removido" });
    await fetchDeals();
    return { error: null };
  };

  const getDealsByStage = (stageId: string) => {
    return deals.filter((d) => d.stage_id === stageId);
  };

  const getStageStats = () => {
    return stages.map((stage) => {
      const stageDeals = getDealsByStage(stage.id);
      return {
        stage,
        count: stageDeals.length,
        totalValue: stageDeals.reduce((sum, d) => sum + (d.value || 0), 0),
      };
    });
  };

  return {
    stages,
    deals,
    isLoading,
    createDeal,
    updateDeal,
    moveDeal,
    deleteDeal,
    getDealsByStage,
    getStageStats,
    refetch: () => {
      fetchStages();
      fetchDeals();
    },
  };
}
