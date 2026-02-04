import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface ServiceOrderItem {
  id: string;
  service_order_id: string;
  product_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export function useServiceOrderItems(orderId?: string) {
  const [items, setItems] = useState<ServiceOrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchItems = useCallback(async () => {
    if (!orderId) return;

    setIsLoading(true);
    const { data, error } = await supabase
      .from("service_order_items")
      .select("*")
      .eq("service_order_id", orderId)
      .order("created_at");

    if (error) {
      console.error("Error fetching items:", error);
    } else {
      setItems(data || []);
    }
    setIsLoading(false);
  }, [orderId]);

  const addItem = async (item: {
    description: string;
    quantity: number;
    unit_price: number;
    product_id?: string;
  }) => {
    if (!orderId) return { error: new Error("Order ID required") };

    const total_price = item.quantity * item.unit_price;

    const { data, error } = await supabase
      .from("service_order_items")
      .insert({
        service_order_id: orderId,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price,
        product_id: item.product_id || null,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao adicionar item",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    await fetchItems();
    await updateOrderCost();
    return { error: null, data: data as ServiceOrderItem };
  };

  const removeItem = async (itemId: string) => {
    const { error } = await supabase
      .from("service_order_items")
      .delete()
      .eq("id", itemId);

    if (error) {
      toast({
        title: "Erro ao remover item",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    await fetchItems();
    await updateOrderCost();
    return { error: null };
  };

  const updateOrderCost = async () => {
    if (!orderId) return;

    const { data } = await supabase
      .from("service_order_items")
      .select("total_price")
      .eq("service_order_id", orderId);

    const totalCost = data?.reduce((sum, item) => sum + Number(item.total_price), 0) || 0;

    await supabase
      .from("service_orders")
      .update({ estimated_cost: totalCost })
      .eq("id", orderId);
  };

  const getTotalCost = () => {
    return items.reduce((sum, item) => sum + Number(item.total_price), 0);
  };

  return {
    items,
    isLoading,
    addItem,
    removeItem,
    fetchItems,
    getTotalCost,
  };
}
