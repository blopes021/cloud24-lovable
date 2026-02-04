import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface CompanyUpdateData {
  name?: string;
  openrouter_api_key?: string | null;
}

export function useCompanySettings() {
  const [isUpdating, setIsUpdating] = useState(false);
  const { company, refreshCompany } = useAuth();
  const { toast } = useToast();

  const updateCompany = async (data: CompanyUpdateData) => {
    if (!company) {
      toast({
        title: "Erro",
        description: "Empresa não encontrada.",
        variant: "destructive",
      });
      return { error: new Error("Empresa não encontrada") };
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from("companies")
        .update(data)
        .eq("id", company.id);

      if (error) throw error;

      await refreshCompany();

      toast({
        title: "Configurações salvas",
        description: "As informações da empresa foram atualizadas.",
      });

      return { error: null };
    } catch (err) {
      console.error("Error updating company:", err);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível atualizar as configurações.",
        variant: "destructive",
      });
      return { error: err as Error };
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    company,
    isUpdating,
    updateCompany,
  };
}
