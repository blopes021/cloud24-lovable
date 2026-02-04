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
    description: "Ideal para pequenos negócios",
    price: 99,
    limits: {
      maxInstances: 1,
      maxContacts: 500,
      maxAgents: 1,
      hasAdvancedReports: false,
      hasApiAccess: false,
      hasPrioritySupport: false,
    },
    features: [
      "1 instância WhatsApp",
      "500 contatos",
      "1 agente IA",
      "Chat em tempo real",
      "CRM básico",
      "Suporte por email",
    ],
  },
  {
    id: "pro",
    name: "Professional",
    description: "Para empresas em crescimento",
    price: 249,
    limits: {
      maxInstances: 3,
      maxContacts: 2000,
      maxAgents: 5,
      hasAdvancedReports: true,
      hasApiAccess: false,
      hasPrioritySupport: true,
    },
    features: [
      "3 instâncias WhatsApp",
      "2.000 contatos",
      "5 agentes IA",
      "Relatórios avançados",
      "Suporte prioritário",
      "Integrações básicas",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Solução completa para grandes empresas",
    price: 499,
    limits: {
      maxInstances: 10,
      maxContacts: 10000,
      maxAgents: 20,
      hasAdvancedReports: true,
      hasApiAccess: true,
      hasPrioritySupport: true,
    },
    features: [
      "10 instâncias WhatsApp",
      "10.000 contatos",
      "20 agentes IA",
      "API completa",
      "Suporte dedicado",
      "Customizações",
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
