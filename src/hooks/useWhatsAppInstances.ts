import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface WhatsAppInstance {
  id: string;
  company_id: string;
  name: string;
  instance_name: string;
  phone_number: string | null;
  status: "connected" | "disconnected" | "connecting";
  qr_code: string | null;
  messages_total: number;
  last_activity: string | null;
  created_at: string;
  updated_at: string;
}

export function useWhatsAppInstances() {
  const [instances, setInstances] = useState<WhatsAppInstance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchInstances = useCallback(async () => {
    if (!company) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("whatsapp_instances")
        .select("*")
        .eq("company_id", company.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching instances:", error);
        toast({
          title: "Erro ao carregar instâncias",
          description: error.message,
          variant: "destructive",
        });
      } else {
        setInstances((data as WhatsAppInstance[]) || []);
      }
    } catch (err) {
      console.error("Error fetching instances:", err);
    } finally {
      setIsLoading(false);
    }
  }, [company, toast]);

  useEffect(() => {
    fetchInstances();
  }, [fetchInstances]);

  const createInstance = async (name: string) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const instanceName = `${company.slug}-${Date.now().toString(36)}`;

    const { data, error } = await supabase
      .from("whatsapp_instances")
      .insert({
        company_id: company.id,
        name,
        instance_name: instanceName,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar instância",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({
      title: "Instância criada!",
      description: "Agora conecte com seu WhatsApp.",
    });

    await fetchInstances();
    return { error: null, data };
  };

  const connectInstance = async (instanceId: string) => {
    // Call Evolution API to get QR code
    const { data, error } = await supabase.functions.invoke("evolution-api", {
      body: {
        action: "connect",
        instanceId,
      },
    });

    if (error) {
      toast({
        title: "Erro ao conectar",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    await fetchInstances();
    return { error: null, data };
  };

  const disconnectInstance = async (instanceId: string) => {
    const { error } = await supabase.functions.invoke("evolution-api", {
      body: {
        action: "disconnect",
        instanceId,
      },
    });

    if (error) {
      toast({
        title: "Erro ao desconectar",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    await fetchInstances();
    return { error: null };
  };

  const deleteInstance = async (instanceId: string) => {
    const { error } = await supabase
      .from("whatsapp_instances")
      .delete()
      .eq("id", instanceId);

    if (error) {
      toast({
        title: "Erro ao excluir instância",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({
      title: "Instância removida",
      description: "A instância foi excluída com sucesso.",
    });

    await fetchInstances();
    return { error: null };
  };

  return {
    instances,
    isLoading,
    createInstance,
    connectInstance,
    disconnectInstance,
    deleteInstance,
    refetch: fetchInstances,
  };
}
