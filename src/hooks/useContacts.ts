import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Contact {
  id: string;
  company_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  document: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  notes: string | null;
  tags: string[];
  profile_picture_url: string | null;
  created_at: string;
  updated_at: string;
}

export function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchContacts = async () => {
    if (!company) return;
    
    setIsLoading(true);
    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .eq("company_id", company.id)
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching contacts:", error);
      toast({
        title: "Erro ao carregar contatos",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setContacts(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchContacts();
  }, [company]);

  const createContact = async (contact: Omit<Partial<Contact>, 'id' | 'company_id' | 'created_at' | 'updated_at'> & { name: string }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data, error } = await supabase
      .from("contacts")
      .insert({
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        whatsapp: contact.whatsapp,
        document: contact.document,
        address: contact.address,
        city: contact.city,
        state: contact.state,
        zip_code: contact.zip_code,
        notes: contact.notes,
        tags: contact.tags || [],
        company_id: company.id,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar contato",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Contato criado!", description: "O contato foi adicionado." });
    await fetchContacts();
    return { error: null, data };
  };

  const updateContact = async (id: string, updates: Partial<Contact>) => {
    const { error } = await supabase
      .from("contacts")
      .update(updates)
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Contato atualizado!" });
    await fetchContacts();
    return { error: null };
  };

  const deleteContact = async (id: string) => {
    const { error } = await supabase.from("contacts").delete().eq("id", id);

    if (error) {
      toast({
        title: "Erro ao excluir",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Contato removido" });
    await fetchContacts();
    return { error: null };
  };

  return {
    contacts,
    isLoading,
    createContact,
    updateContact,
    deleteContact,
    refetch: fetchContacts,
  };
}
