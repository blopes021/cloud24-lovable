import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Ticket {
  id: string;
  company_id: string;
  contact_id: string | null;
  instance_id: string | null;
  queue_id: string | null;
  assigned_to: string | null;
  ticket_number: number;
  status: "open" | "pending" | "resolved" | "closed";
  last_message: string | null;
  last_message_at: string | null;
  unread_count: number;
  is_group: boolean;
  tags: string[];
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  contact?: {
    id: string;
    name: string;
    whatsapp: string | null;
    phone: string | null;
    email: string | null;
    profile_picture_url?: string | null;
  } | null;
  queue?: {
    id: string;
    name: string;
    color: string | null;
  } | null;
}

export interface Message {
  id: string;
  ticket_id: string;
  content: string;
  sender_type: "contact" | "user" | "bot";
  sender_id: string | null;
  sender_name: string | null;
  is_from_me: boolean;
  media_type: string | null;
  media_url: string | null;
  whatsapp_message_id: string | null;
  reply_to_message_id: string | null;
  reply_to?: Message | null;
  reactions?: MessageReaction[];
  created_at: string;
}

export interface MessageReaction {
  id: string;
  message_id: string;
  user_id: string | null;
  reaction: string;
  created_at: string;
}

export interface Queue {
  id: string;
  company_id: string;
  name: string;
  color: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [queues, setQueues] = useState<Queue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company, user } = useAuth();
  const { toast } = useToast();

  const fetchQueues = useCallback(async () => {
    if (!company) return;
    
    const { data, error } = await supabase
      .from("queues")
      .select("*")
      .eq("company_id", company.id)
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error fetching queues:", error);
    } else {
      setQueues(data || []);
    }
  }, [company]);

  const fetchTickets = useCallback(async (status?: string) => {
    if (!company) return;
    
    setIsLoading(true);
    let query = supabase
      .from("tickets")
      .select(`
        *,
        contact:contacts(id, name, whatsapp, phone, email, profile_picture_url),
        queue:queues(id, name, color)
      `)
      .eq("company_id", company.id)
      .order("last_message_at", { ascending: false, nullsFirst: false });

    if (status && status !== "all") {
      query = query.eq("status", status as "open" | "pending" | "resolved" | "closed");
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching tickets:", error);
      toast({
        title: "Erro ao carregar tickets",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setTickets((data as unknown as Ticket[]) || []);
    }
    setIsLoading(false);
  }, [company, toast]);

  useEffect(() => {
    fetchQueues();
    fetchTickets();
  }, [fetchQueues, fetchTickets]);

  // Real-time subscription
  useEffect(() => {
    if (!company) return;

    const channel = supabase
      .channel("tickets-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tickets",
          filter: `company_id=eq.${company.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            fetchTickets();
          } else if (payload.eventType === "UPDATE") {
            setTickets((prev) =>
              prev.map((t) =>
                t.id === payload.new.id ? { ...t, ...payload.new } : t
              )
            );
          } else if (payload.eventType === "DELETE") {
            setTickets((prev) => prev.filter((t) => t.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [company, fetchTickets]);

  const createTicket = async (data: {
    contact_id?: string;
    queue_id?: string;
    instance_id?: string;
  }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data: ticket, error } = await supabase
      .from("tickets")
      .insert({
        company_id: company.id,
        contact_id: data.contact_id || null,
        queue_id: data.queue_id || null,
        instance_id: data.instance_id || null,
        assigned_to: user?.id || null,
        status: "open",
      })
      .select(`
        *,
        contact:contacts(id, name, whatsapp, phone, email, profile_picture_url),
        queue:queues(id, name, color)
      `)
      .single();

    if (error) {
      toast({
        title: "Erro ao criar ticket",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Ticket criado!" });
    return { error: null, data: ticket as unknown as Ticket };
  };

  const updateTicket = async (id: string, updates: Partial<Ticket>) => {
    const updateData: Record<string, unknown> = {};
    
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.queue_id !== undefined) updateData.queue_id = updates.queue_id;
    if (updates.assigned_to !== undefined) updateData.assigned_to = updates.assigned_to;
    if (updates.tags !== undefined) updateData.tags = updates.tags;
    if (updates.unread_count !== undefined) updateData.unread_count = updates.unread_count;
    
    if (updates.status === "closed" || updates.status === "resolved") {
      updateData.closed_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("tickets")
      .update(updateData)
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao atualizar ticket",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    return { error: null };
  };

  const createQueue = async (data: { name: string; color?: string; description?: string }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data: queue, error } = await supabase
      .from("queues")
      .insert({
        company_id: company.id,
        name: data.name,
        color: data.color || "#6366f1",
        description: data.description || null,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar fila",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Fila criada!" });
    await fetchQueues();
    return { error: null, data: queue };
  };

  return {
    tickets,
    queues,
    isLoading,
    fetchTickets,
    createTicket,
    updateTicket,
    createQueue,
    refetch: fetchTickets,
  };
}

export function useMessages(ticketId: string | null, onReplyClick?: (message: Message) => void) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user, profile } = useAuth();

  const fetchMessages = useCallback(async () => {
    if (!ticketId) {
      setMessages([]);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
    } else {
      const messagesWithReplies = (data as unknown as Message[]) || [];
      // Fetch reactions for all messages
      const messageIds = messagesWithReplies.map(m => m.id);
      if (messageIds.length > 0) {
        const { data: reactions } = await supabase
          .from("message_reactions")
          .select("*")
          .in("message_id", messageIds);
        
        // Attach reactions to messages
        messagesWithReplies.forEach(msg => {
          msg.reactions = (reactions || []).filter(r => r.message_id === msg.id);
          // Attach reply_to message if exists
          if (msg.reply_to_message_id) {
            msg.reply_to = messagesWithReplies.find(m => m.id === msg.reply_to_message_id) || null;
          }
        });
      }
      setMessages(messagesWithReplies);
    }
    setIsLoading(false);
  }, [ticketId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Real-time subscription for messages
  useEffect(() => {
    if (!ticketId) return;

    const channel = supabase
      .channel(`messages-${ticketId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `ticket_id=eq.${ticketId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as unknown as Message]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [ticketId]);

  const sendMessage = async (content: string, replyToId?: string, mediaUrl?: string, mediaType?: string) => {
    if (!ticketId || (!content.trim() && !mediaUrl)) return { error: new Error("Dados inválidos") };

    const { error } = await supabase
      .from("messages")
      .insert({
        ticket_id: ticketId,
        content: content.trim() || (mediaType ? `[${mediaType}]` : ""),
        sender_type: "user",
        sender_id: user?.id || null,
        sender_name: profile?.full_name || "Atendente",
        is_from_me: true,
        reply_to_message_id: replyToId || null,
        media_url: mediaUrl || null,
        media_type: mediaType || null,
      });

    if (error) {
      toast({
        title: "Erro ao enviar mensagem",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
    
    setReplyingTo(null);

    // Update ticket last message
    await supabase
      .from("tickets")
      .update({
        last_message: content.trim(),
        last_message_at: new Date().toISOString(),
      })
      .eq("id", ticketId);

    return { error: null };
  };

  const addReaction = async (messageId: string, reaction: string) => {
    const { error } = await supabase
      .from("message_reactions")
      .insert({
        message_id: messageId,
        user_id: user?.id || null,
        reaction,
      });
    
    if (error && !error.message.includes("duplicate")) {
      toast({
        title: "Erro ao reagir",
        description: error.message,
        variant: "destructive",
      });
    } else {
      fetchMessages();
    }
  };

  const removeReaction = async (reactionId: string) => {
    await supabase.from("message_reactions").delete().eq("id", reactionId);
    fetchMessages();
  };

  return {
    messages,
    isLoading,
    sendMessage,
    refetch: fetchMessages,
    replyingTo,
    setReplyingTo,
    addReaction,
    removeReaction,
  };
}
