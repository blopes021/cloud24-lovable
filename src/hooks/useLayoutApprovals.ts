import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface LayoutApproval {
  id: string;
  company_id: string;
  contact_id: string | null;
  quote_id: string | null;
  service_order_id: string | null;
  title: string;
  description: string | null;
  access_token: string;
  status: "pending" | "approved" | "revision_requested";
  approved_at: string | null;
  approved_by_name: string | null;
  approved_by_email: string | null;
  revision_requested_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  contact?: {
    id: string;
    name: string;
    email: string | null;
    whatsapp: string | null;
  };
  files?: LayoutFile[];
  comments?: LayoutComment[];
}

export interface LayoutFile {
  id: string;
  approval_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  version: number;
  created_at: string;
}

export interface LayoutComment {
  id: string;
  approval_id: string;
  author_name: string;
  author_email: string | null;
  is_internal: boolean;
  content: string;
  created_at: string;
}

export function useLayoutApprovals() {
  const [approvals, setApprovals] = useState<LayoutApproval[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchApprovals = async () => {
    if (!company) return;

    setIsLoading(true);
    const { data, error } = await supabase
      .from("layout_approvals")
      .select(`
        *,
        contact:contacts(id, name, email),
        files:layout_files(*),
        comments:layout_comments(*)
      `)
      .eq("company_id", company.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching approvals:", error);
    } else {
      setApprovals((data as LayoutApproval[]) || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchApprovals();

    // Subscribe to realtime updates
    if (company) {
      const channel = supabase
        .channel("approvals-changes")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "layout_approvals",
            filter: `company_id=eq.${company.id}`,
          },
          () => {
            fetchApprovals();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [company]);

  const createApproval = async (
    approval: Partial<LayoutApproval>,
    files?: File[]
  ) => {
    if (!company) return { error: new Error("No company") };

    const { data, error } = await supabase
      .from("layout_approvals")
      .insert({
        company_id: company.id,
        title: approval.title || "Nova Aprovação",
        description: approval.description,
        contact_id: approval.contact_id,
        quote_id: approval.quote_id,
        service_order_id: approval.service_order_id,
        expires_at: approval.expires_at,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar aprovação",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    // Upload files if provided
    if (files && files.length > 0) {
      for (const file of files) {
        await uploadFile(data.id, file);
      }
    }

    toast({ title: "Aprovação criada!" });
    await fetchApprovals();
    return { error: null, data };
  };

  const uploadFile = async (approvalId: string, file: File) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${approvalId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("layouts")
      .upload(fileName, file);

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return { error: uploadError };
    }

    const { data: urlData } = supabase.storage
      .from("layouts")
      .getPublicUrl(fileName);

    const { error: insertError } = await supabase.from("layout_files").insert({
      approval_id: approvalId,
      file_name: file.name,
      file_url: urlData.publicUrl,
      file_type: file.type,
      file_size: file.size,
    });

    return { error: insertError };
  };

  const updateApproval = async (id: string, updates: Partial<LayoutApproval>) => {
    const { error } = await supabase
      .from("layout_approvals")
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

    await fetchApprovals();
    return { error: null };
  };

  const deleteApproval = async (id: string) => {
    const { error } = await supabase.from("layout_approvals").delete().eq("id", id);

    if (error) {
      toast({
        title: "Erro ao excluir",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Aprovação removida" });
    await fetchApprovals();
    return { error: null };
  };

  const addComment = async (
    approvalId: string,
    content: string,
    authorName: string,
    authorEmail?: string,
    isInternal = false
  ) => {
    const { error } = await supabase.from("layout_comments").insert({
      approval_id: approvalId,
      content,
      author_name: authorName,
      author_email: authorEmail,
      is_internal: isInternal,
    });

    if (error) {
      toast({
        title: "Erro ao adicionar comentário",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    await fetchApprovals();
    return { error: null };
  };

  const getApprovalUrl = (token: string) => {
    return `${window.location.origin}/aprovacao/${token}`;
  };

  const sendApprovalViaWhatsApp = async (
    approvalId: string,
    instanceId: string,
    phone: string
  ) => {
    const approval = approvals.find((a) => a.id === approvalId);
    if (!approval) return { error: new Error("Approval not found") };

    const url = getApprovalUrl(approval.access_token);
    const message = `Olá! 👋\n\nSeu layout está pronto para aprovação:\n\n📋 *${approval.title}*\n${approval.description ? `\n${approval.description}\n` : ""}\n🔗 Clique no link abaixo para visualizar e aprovar:\n${url}\n\n_Este link é exclusivo e pode expirar._`;

    try {
      const { error } = await supabase.functions.invoke("evolution-api", {
        body: {
          action: "sendText",
          instanceId,
          phone,
          message,
        },
      });

      if (error) {
        toast({
          title: "Erro ao enviar WhatsApp",
          description: error.message,
          variant: "destructive",
        });
        return { error };
      }

      toast({ title: "Link enviado via WhatsApp!" });
      return { error: null };
    } catch (err) {
      toast({
        title: "Erro ao enviar",
        description: "Não foi possível enviar a mensagem",
        variant: "destructive",
      });
      return { error: err as Error };
    }
  };

  return {
    approvals,
    isLoading,
    createApproval,
    updateApproval,
    deleteApproval,
    uploadFile,
    addComment,
    getApprovalUrl,
    sendApprovalViaWhatsApp,
    refetch: fetchApprovals,
  };
}
