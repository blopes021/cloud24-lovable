import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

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
  const [pollingInstanceId, setPollingInstanceId] = useState<string | null>(null);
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

  // Subscribe to realtime updates
  useEffect(() => {
    if (!company) return;

    const channel = supabase
      .channel(`whatsapp-instances-${company.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "whatsapp_instances",
          filter: `company_id=eq.${company.id}`,
        },
        (payload: RealtimePostgresChangesPayload<WhatsAppInstance>) => {
          console.log("Realtime update received:", payload);

          if (payload.eventType === "INSERT") {
            setInstances((prev) => [payload.new as WhatsAppInstance, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setInstances((prev) =>
              prev.map((instance) =>
                instance.id === (payload.new as WhatsAppInstance).id
                  ? (payload.new as WhatsAppInstance)
                  : instance
              )
            );
          } else if (payload.eventType === "DELETE") {
            setInstances((prev) =>
              prev.filter((instance) => instance.id !== (payload.old as WhatsAppInstance).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [company]);

  const createInstance = async (name: string): Promise<{ data: WhatsAppInstance | null; error: Error | null }> => {
    if (!company) {
      const error = new Error("Empresa não encontrada. Faça login novamente.");
      toast({
        title: "Não foi possível criar a instância",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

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

    // Ensure the instance exists on Evolution API before trying to connect.
    const { error: evolutionError } = await supabase.functions.invoke("evolution-api", {
      body: {
        action: "create",
        instanceName,
      },
    });

    if (evolutionError) {
      console.error("Error creating instance in Evolution API:", evolutionError);
      toast({
        title: "Erro ao provisionar instância",
        description: evolutionError.message,
        variant: "destructive",
      });

      // Best-effort rollback to avoid a dead instance record.
      await supabase.from("whatsapp_instances").delete().eq("id", (data as WhatsAppInstance).id);
      await fetchInstances();
      return { error: evolutionError as unknown as Error, data: null };
    }

    toast({
      title: "Instância criada!",
      description: "Agora conecte com seu WhatsApp.",
    });

    await fetchInstances();
    return { error: null, data: data as WhatsAppInstance };
  };

  // Check status of a specific instance
  const checkInstanceStatus = useCallback(async (instanceId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("evolution-api", {
        body: {
          action: "status",
          instanceId,
        },
      });
 
      if (error) {
        console.error("Error checking instance status:", error);
        return null;
      }
 
      console.log("Instance status check result:", data);
      return data;
    } catch (err) {
      console.error("Error checking instance status:", err);
      return null;
    }
  }, []);
 
  // Polling effect for when QR code dialog is open
  useEffect(() => {
    if (!pollingInstanceId) return;
 
    console.log("Starting polling for instance:", pollingInstanceId);
 
    const pollInterval = setInterval(async () => {
      const result = await checkInstanceStatus(pollingInstanceId);
      
      if (result?.status === "connected") {
        console.log("Instance connected via polling!");
        toast({
          title: "WhatsApp conectado!",
          description: "Sua instância está pronta para uso.",
        });
        setPollingInstanceId(null); // Stop polling
      }
    }, 3000); // Check every 3 seconds
 
    // Stop polling after 2 minutes
    const timeout = setTimeout(() => {
      console.log("Polling timeout reached");
      setPollingInstanceId(null);
    }, 120000);
 
    return () => {
      clearInterval(pollInterval);
      clearTimeout(timeout);
    };
  }, [pollingInstanceId, checkInstanceStatus, toast]);
 
  const connectInstance = async (instanceId: string) => {
    // Start polling when connecting
    setPollingInstanceId(instanceId);
 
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
      setPollingInstanceId(null);
      return { error, data: null };
    }

    // If already connected, stop polling
    if (data?.status === "connected") {
      setPollingInstanceId(null);
      toast({
        title: "WhatsApp conectado!",
        description: "Sua instância está pronta para uso.",
      });
    }
 
    await fetchInstances();
    return { error: null, data };
  };

  const disconnectInstance = async (instanceId: string) => {
    setPollingInstanceId(null); // Stop any polling
 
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

  const setWebhook = async (instanceId: string) => {
    const { data, error } = await supabase.functions.invoke("evolution-api", {
      body: {
        action: "setWebhook",
        instanceId,
      },
    });

    if (error) {
      console.error("Error setting webhook:", error);
      toast({
        title: "Erro ao configurar webhook",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({
      title: "Webhook configurado!",
      description: "As mensagens agora serão recebidas automaticamente.",
    });

    return { error: null, data };
  };

  return {
    instances,
    isLoading,
    createInstance,
    connectInstance,
    disconnectInstance,
    deleteInstance,
    refetch: fetchInstances,
    checkInstanceStatus,
    startPolling: setPollingInstanceId,
    stopPolling: () => setPollingInstanceId(null),
    isPolling: pollingInstanceId !== null,
    setWebhook,
  };
}
