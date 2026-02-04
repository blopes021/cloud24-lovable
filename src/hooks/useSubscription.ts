import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface PlanLimits {
  maxInstances: number;
  maxContacts: number;
  maxAgents: number;
  hasAdvancedReports: boolean;
  hasApiAccess: boolean;
  hasPrioritySupport: boolean;
}

export interface PlanInfo {
  id: "starter" | "pro" | "enterprise";
  name: string;
  description: string;
  price: number;
  limits: PlanLimits;
  features: string[];
}

export const PLANS: PlanInfo[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Para pequenas empresas começando",
    price: 97,
    limits: {
      maxInstances: 1,
      maxContacts: 500,
      maxAgents: 1,
      hasAdvancedReports: false,
      hasApiAccess: false,
      hasPrioritySupport: false,
    },
    features: [
      "1 Instância WhatsApp",
      "1.000 mensagens/mês",
      "Agente IA básico",
      "Suporte por email",
      "Analytics básico",
    ],
  },
  {
    id: "pro",
    name: "Professional",
    description: "Para empresas em crescimento",
    price: 197,
    limits: {
      maxInstances: 3,
      maxContacts: 2000,
      maxAgents: 5,
      hasAdvancedReports: true,
      hasApiAccess: false,
      hasPrioritySupport: true,
    },
    features: [
      "3 Instâncias WhatsApp",
      "10.000 mensagens/mês",
      "Agente IA avançado",
      "Suporte prioritário",
      "Analytics completo",
      "Múltiplos usuários",
      "Automações ilimitadas",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Para grandes operações",
    price: 497,
    limits: {
      maxInstances: 10,
      maxContacts: 10000,
      maxAgents: 20,
      hasAdvancedReports: true,
      hasApiAccess: true,
      hasPrioritySupport: true,
    },
    features: [
      "Instâncias ilimitadas",
      "Mensagens ilimitadas",
      "IA personalizada",
      "Suporte 24/7 dedicado",
      "API completa",
      "Usuários ilimitados",
      "Integrações custom",
      "SLA garantido",
    ],
  },
];

export function useSubscription() {
  const [isLoading, setIsLoading] = useState(false);
  const { company, refreshCompany } = useAuth();
  const { toast } = useToast();

  const currentPlan = PLANS.find((p) => p.id === company?.plan) || PLANS[0];

  const getUsageStats = useCallback(async () => {
    if (!company) return null;

    const [instancesResult, contactsResult, agentsResult] = await Promise.all([
      supabase
        .from("whatsapp_instances")
        .select("id", { count: "exact" })
        .eq("company_id", company.id),
      supabase
        .from("contacts")
        .select("id", { count: "exact" })
        .eq("company_id", company.id),
      supabase
        .from("ai_agents")
        .select("id", { count: "exact" })
        .eq("company_id", company.id),
    ]);

    return {
      instances: instancesResult.count || 0,
      contacts: contactsResult.count || 0,
      agents: agentsResult.count || 0,
    };
  }, [company]);

  const canCreateInstance = useCallback(async () => {
    const usage = await getUsageStats();
    if (!usage) return false;
    return usage.instances < currentPlan.limits.maxInstances;
  }, [currentPlan, getUsageStats]);

  const canCreateContact = useCallback(async () => {
    const usage = await getUsageStats();
    if (!usage) return false;
    return usage.contacts < currentPlan.limits.maxContacts;
  }, [currentPlan, getUsageStats]);

  const canCreateAgent = useCallback(async () => {
    const usage = await getUsageStats();
    if (!usage) return false;
    return usage.agents < currentPlan.limits.maxAgents;
  }, [currentPlan, getUsageStats]);

  const upgradePlan = async (newPlanId: "starter" | "pro" | "enterprise") => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    setIsLoading(true);

    const newPlan = PLANS.find((p) => p.id === newPlanId);
    if (!newPlan) {
      setIsLoading(false);
      return { error: new Error("Plano não encontrado") };
    }

    // Update max_instances based on plan
    const { error } = await supabase
      .from("companies")
      .update({
        plan: newPlanId,
        max_instances: newPlan.limits.maxInstances,
      })
      .eq("id", company.id);

    if (error) {
      toast({
        title: "Erro ao atualizar plano",
        description: error.message,
        variant: "destructive",
      });
      setIsLoading(false);
      return { error };
    }

    toast({
      title: "Plano atualizado!",
      description: `Seu plano foi alterado para ${newPlan.name}`,
    });

    await refreshCompany();
    setIsLoading(false);
    return { error: null };
  };

  const checkLimitReached = useCallback(
    async (resource: "instances" | "contacts" | "agents") => {
      const usage = await getUsageStats();
      if (!usage) return true;

      switch (resource) {
        case "instances":
          return usage.instances >= currentPlan.limits.maxInstances;
        case "contacts":
          return usage.contacts >= currentPlan.limits.maxContacts;
        case "agents":
          return usage.agents >= currentPlan.limits.maxAgents;
        default:
          return false;
      }
    },
    [currentPlan, getUsageStats]
  );

  return {
    currentPlan,
    plans: PLANS,
    isLoading,
    getUsageStats,
    canCreateInstance,
    canCreateContact,
    canCreateAgent,
    upgradePlan,
    checkLimitReached,
  };
}
