import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Contact } from "./useContacts";

export type OSStatus = "pending" | "in_progress" | "waiting_parts" | "completed" | "cancelled";

export interface ServiceOrder {
  id: string;
  company_id: string;
  contact_id: string | null;
  assigned_to: string | null;
  order_number: number;
  title: string;
  description: string | null;
  status: OSStatus;
  priority: number;
  equipment: string | null;
  serial_number: string | null;
  diagnosis: string | null;
  solution: string | null;
  estimated_cost: number | null;
  final_cost: number | null;
  estimated_date: string | null;
  completed_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  contact?: Contact;
}

export function useServiceOrders() {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchOrders = async () => {
    if (!company) return;
    
    setIsLoading(true);
    const { data, error } = await supabase
      .from("service_orders")
      .select("*, contact:contacts(*)")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Erro ao carregar OS",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setOrders(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [company]);

  const createOrder = async (order: Omit<Partial<ServiceOrder>, 'id' | 'company_id' | 'order_number' | 'created_at' | 'updated_at' | 'contact'> & { title: string }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data, error } = await supabase
      .from("service_orders")
      .insert({
        title: order.title,
        description: order.description,
        contact_id: order.contact_id,
        assigned_to: order.assigned_to,
        status: order.status ?? "pending",
        priority: order.priority ?? 2,
        equipment: order.equipment,
        serial_number: order.serial_number,
        diagnosis: order.diagnosis,
        solution: order.solution,
        estimated_cost: order.estimated_cost,
        final_cost: order.final_cost,
        estimated_date: order.estimated_date,
        notes: order.notes,
        company_id: company.id,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar OS",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "OS criada!", description: `OS #${data.order_number} criada.` });
    await fetchOrders();
    return { error: null, data };
  };

  const updateOrder = async (id: string, updates: Partial<ServiceOrder>) => {
    const updateData: any = { ...updates };
    
    // Add completed_date when status changes to completed
    if (updates.status === "completed") {
      updateData.completed_date = new Date().toISOString();
    }

    const { error } = await supabase
      .from("service_orders")
      .update(updateData)
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao atualizar OS",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "OS atualizada!" });
    await fetchOrders();
    return { error: null };
  };

  const deleteOrder = async (id: string) => {
    const { error } = await supabase.from("service_orders").delete().eq("id", id);

    if (error) {
      toast({
        title: "Erro ao excluir OS",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "OS removida" });
    await fetchOrders();
    return { error: null };
  };

  return {
    orders,
    isLoading,
    createOrder,
    updateOrder,
    deleteOrder,
    refetch: fetchOrders,
  };
}
