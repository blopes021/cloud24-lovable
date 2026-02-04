import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface AIAgent {
  id: string;
  company_id: string;
  instance_id: string | null;
  name: string;
  model: string;
  system_prompt: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function useAIAgents() {
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchAgents = async () => {
    if (!company) return;
    
    setIsLoading(true);
    const { data, error } = await supabase
      .from("ai_agents")
      .select("*")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching agents:", error);
      toast({
        title: "Erro ao carregar agentes",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setAgents(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAgents();
  }, [company]);

  const createAgent = async (name: string, model: string, systemPrompt: string) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data, error } = await supabase
      .from("ai_agents")
      .insert({
        company_id: company.id,
        name,
        model,
        system_prompt: systemPrompt,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar agente",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({
      title: "Agente criado!",
      description: "Seu agente de IA está pronto.",
    });

    await fetchAgents();
    return { error: null, data };
  };

  const updateAgent = async (agentId: string, updates: Partial<AIAgent>) => {
    const { error } = await supabase
      .from("ai_agents")
      .update(updates)
      .eq("id", agentId);

    if (error) {
      toast({
        title: "Erro ao atualizar agente",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({
      title: "Agente atualizado!",
      description: "As configurações foram salvas.",
    });

    await fetchAgents();
    return { error: null };
  };

  const deleteAgent = async (agentId: string) => {
    const { error } = await supabase
      .from("ai_agents")
      .delete()
      .eq("id", agentId);

    if (error) {
      toast({
        title: "Erro ao excluir agente",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({
      title: "Agente removido",
      description: "O agente foi excluído com sucesso.",
    });

    await fetchAgents();
    return { error: null };
  };

  const sendMessage = async (message: string, agent: AIAgent, conversationHistory: { role: string; content: string }[]) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const messages = [
      ...conversationHistory,
      { role: "user", content: message },
    ];

    const { data, error } = await supabase.functions.invoke("openrouter-chat", {
      body: {
        messages,
        model: agent.model,
        systemPrompt: agent.system_prompt,
        companyId: company.id,
      },
    });

    if (error) {
      return { error, data: null };
    }

    return { error: null, data };
  };

  return {
    agents,
    isLoading,
    createAgent,
    updateAgent,
    deleteAgent,
    sendMessage,
    refetch: fetchAgents,
  };
}
