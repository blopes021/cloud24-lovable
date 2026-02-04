import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface CompanyUser {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string;
  role: "admin" | "member";
  created_at: string;
}

export function useCompanyUsers() {
  const [users, setUsers] = useState<CompanyUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchUsers = useCallback(async () => {
    if (!company) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      // Fetch profiles with their roles
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, user_id, full_name, avatar_url, created_at")
        .eq("company_id", company.id);

      if (profilesError) throw profilesError;

      // Fetch roles for these users
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role")
        .eq("company_id", company.id);

      if (rolesError) throw rolesError;

      // Create a map of roles by user_id
      const roleMap = new Map(roles?.map((r) => [r.user_id, r.role]) || []);

      // Combine data - we don't have direct access to auth.users email,
      // so we'll use a placeholder or fetch it differently
      const combinedUsers: CompanyUser[] = (profiles || []).map((profile) => ({
        id: profile.id,
        user_id: profile.user_id,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        email: "", // Will be populated if we have access
        role: (roleMap.get(profile.user_id) as "admin" | "member") || "member",
        created_at: profile.created_at,
      }));

      setUsers(combinedUsers);
    } catch (err) {
      console.error("Error fetching users:", err);
      toast({
        title: "Erro ao carregar usuários",
        description: "Não foi possível carregar a lista de usuários.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [company, toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const updateUserRole = async (userId: string, newRole: "admin" | "member") => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    try {
      const { error } = await supabase
        .from("user_roles")
        .update({ role: newRole })
        .eq("user_id", userId)
        .eq("company_id", company.id);

      if (error) throw error;

      toast({
        title: "Permissão atualizada",
        description: `O usuário agora é ${newRole === "admin" ? "Administrador" : "Membro"}.`,
      });

      await fetchUsers();
      return { error: null };
    } catch (err) {
      console.error("Error updating role:", err);
      toast({
        title: "Erro ao atualizar permissão",
        description: "Não foi possível alterar a permissão do usuário.",
        variant: "destructive",
      });
      return { error: err as Error };
    }
  };

  const removeUser = async (userId: string) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    try {
      // Remove role first
      await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .eq("company_id", company.id);

      // Update profile to remove company association
      await supabase
        .from("profiles")
        .update({ company_id: null })
        .eq("user_id", userId);

      toast({
        title: "Usuário removido",
        description: "O usuário foi removido da empresa.",
      });

      await fetchUsers();
      return { error: null };
    } catch (err) {
      console.error("Error removing user:", err);
      toast({
        title: "Erro ao remover usuário",
        description: "Não foi possível remover o usuário.",
        variant: "destructive",
      });
      return { error: err as Error };
    }
  };

  return {
    users,
    isLoading,
    updateUserRole,
    removeUser,
    refetch: fetchUsers,
  };
}
