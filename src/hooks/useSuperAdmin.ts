import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Company {
  id: string;
  name: string;
  slug: string;
  plan: string;
  max_instances: number;
  created_at: string;
  openrouter_api_key: string | null;
}

interface SystemUser {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  company_id: string | null;
  company_name?: string;
  is_superadmin: boolean;
  created_at: string;
}

interface AuditLog {
  id: string;
  user_id: string | null;
  company_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_data: any;
  new_data: any;
  created_at: string;
  user_name?: string;
  company_name?: string;
}

interface WhatsAppInstance {
  id: string;
  name: string;
  instance_name: string;
  status: string;
  phone_number: string | null;
  company_id: string;
  company_name?: string;
  messages_total: number;
  created_at: string;
}

interface SystemStats {
  totalCompanies: number;
  totalUsers: number;
  totalInstances: number;
  totalAgents: number;
  totalContacts: number;
  totalTickets: number;
  totalTransactions: number;
  planDistribution: { plan: string; count: number }[];
  instanceStatusDistribution: { status: string; count: number }[];
}

export function useSuperAdmin() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [instances, setInstances] = useState<WhatsAppInstance[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { profile } = useAuth();
  const { toast } = useToast();

  const isSuperAdmin = profile?.is_superadmin || false;

  const fetchStats = useCallback(async () => {
    if (!isSuperAdmin) return;

    try {
      const [
        companiesRes,
        profilesRes,
        instancesRes,
        agentsRes,
        contactsRes,
        ticketsRes,
        transactionsRes,
      ] = await Promise.all([
        supabase.from("companies").select("id, plan"),
        supabase.from("profiles").select("id"),
        supabase.from("whatsapp_instances").select("id, status"),
        supabase.from("ai_agents").select("id"),
        supabase.from("contacts").select("id"),
        supabase.from("tickets").select("id"),
        supabase.from("transactions").select("id"),
      ]);

      const planCounts: Record<string, number> = {};
      companiesRes.data?.forEach((c) => {
        planCounts[c.plan] = (planCounts[c.plan] || 0) + 1;
      });

      const instanceStatusCounts: Record<string, number> = {};
      instancesRes.data?.forEach((i) => {
        instanceStatusCounts[i.status] = (instanceStatusCounts[i.status] || 0) + 1;
      });

      setStats({
        totalCompanies: companiesRes.data?.length || 0,
        totalUsers: profilesRes.data?.length || 0,
        totalInstances: instancesRes.data?.length || 0,
        totalAgents: agentsRes.data?.length || 0,
        totalContacts: contactsRes.data?.length || 0,
        totalTickets: ticketsRes.data?.length || 0,
        totalTransactions: transactionsRes.data?.length || 0,
        planDistribution: Object.entries(planCounts).map(([plan, count]) => ({
          plan,
          count,
        })),
        instanceStatusDistribution: Object.entries(instanceStatusCounts).map(([status, count]) => ({
          status,
          count,
        })),
      });
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  }, [isSuperAdmin]);

  const fetchCompanies = useCallback(async () => {
    if (!isSuperAdmin) return;

    try {
      const { data, error } = await supabase
        .from("companies")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCompanies(data || []);
    } catch (err) {
      console.error("Error fetching companies:", err);
      toast({
        title: "Erro ao carregar empresas",
        description: "Não foi possível carregar a lista de empresas.",
        variant: "destructive",
      });
    }
  }, [isSuperAdmin, toast]);

  const fetchUsers = useCallback(async () => {
    if (!isSuperAdmin) return;

    try {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, user_id, full_name, avatar_url, company_id, is_superadmin, created_at")
        .order("created_at", { ascending: false });

      if (profilesError) throw profilesError;

      const companyIds = [...new Set(profiles?.map((p) => p.company_id).filter(Boolean))];
      const { data: companiesData } = await supabase
        .from("companies")
        .select("id, name")
        .in("id", companyIds);

      const companyMap = new Map(companiesData?.map((c) => [c.id, c.name]));

      const usersWithCompany: SystemUser[] = (profiles || []).map((p) => ({
        ...p,
        company_name: p.company_id ? companyMap.get(p.company_id) || "N/A" : "Sem empresa",
      }));

      setUsers(usersWithCompany);
    } catch (err) {
      console.error("Error fetching users:", err);
      toast({
        title: "Erro ao carregar usuários",
        description: "Não foi possível carregar a lista de usuários.",
        variant: "destructive",
      });
    }
  }, [isSuperAdmin, toast]);

  const fetchAuditLogs = useCallback(async () => {
    if (!isSuperAdmin) return;

    try {
      const { data, error } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      
      // Get user and company names
      const userIds = [...new Set(data?.map((l) => l.user_id).filter(Boolean))];
      const companyIds = [...new Set(data?.map((l) => l.company_id).filter(Boolean))];

      const [profilesRes, companiesRes] = await Promise.all([
        userIds.length > 0 
          ? supabase.from("profiles").select("user_id, full_name").in("user_id", userIds)
          : { data: [] as { user_id: string; full_name: string | null }[] },
        companyIds.length > 0
          ? supabase.from("companies").select("id, name").in("id", companyIds)
          : { data: [] as { id: string; name: string }[] },
      ]);

      const userMap = new Map<string, string | null>(
        profilesRes.data?.map((p) => [p.user_id, p.full_name] as [string, string | null]) || []
      );
      const companyMap = new Map<string, string>(
        companiesRes.data?.map((c) => [c.id, c.name] as [string, string]) || []
      );

      const logsWithNames: AuditLog[] = (data || []).map((l) => ({
        ...l,
        user_name: l.user_id ? userMap.get(l.user_id) || "Desconhecido" : "Sistema",
        company_name: l.company_id ? companyMap.get(l.company_id) || "N/A" : "N/A",
      }));

      setAuditLogs(logsWithNames);
    } catch (err) {
      console.error("Error fetching audit logs:", err);
    }
  }, [isSuperAdmin]);

  const fetchInstances = useCallback(async () => {
    if (!isSuperAdmin) return;

    try {
      const { data, error } = await supabase
        .from("whatsapp_instances")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const companyIds = [...new Set(data?.map((i) => i.company_id).filter(Boolean))];
      const { data: companiesData } = await supabase
        .from("companies")
        .select("id, name")
        .in("id", companyIds);

      const companyMap = new Map(companiesData?.map((c) => [c.id, c.name]));

      const instancesWithCompany: WhatsAppInstance[] = (data || []).map((i) => ({
        ...i,
        company_name: companyMap.get(i.company_id) || "N/A",
      }));

      setInstances(instancesWithCompany);
    } catch (err) {
      console.error("Error fetching instances:", err);
    }
  }, [isSuperAdmin]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchStats(), fetchCompanies(), fetchUsers(), fetchAuditLogs(), fetchInstances()]);
    setIsLoading(false);
  }, [fetchStats, fetchCompanies, fetchUsers, fetchAuditLogs, fetchInstances]);

  useEffect(() => {
    if (isSuperAdmin) {
      loadData();
    } else {
      setIsLoading(false);
    }
  }, [isSuperAdmin, loadData]);

  const updateCompanyPlan = async (
    companyId: string,
    plan: "starter" | "pro" | "enterprise",
    maxInstances: number
  ) => {
    try {
      const { error } = await supabase
        .from("companies")
        .update({ plan, max_instances: maxInstances })
        .eq("id", companyId);

      if (error) throw error;

      toast({
        title: "Plano atualizado",
        description: "O plano da empresa foi alterado com sucesso.",
      });

      await fetchCompanies();
      await fetchStats();
      return { error: null };
    } catch (err) {
      console.error("Error updating plan:", err);
      toast({
        title: "Erro ao atualizar plano",
        description: "Não foi possível alterar o plano.",
        variant: "destructive",
      });
      return { error: err as Error };
    }
  };

  const toggleSuperAdmin = async (userId: string, isSuperadmin: boolean) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_superadmin: isSuperadmin })
        .eq("user_id", userId);

      if (error) throw error;

      toast({
        title: isSuperadmin ? "Superadmin ativado" : "Superadmin removido",
        description: `O usuário agora ${isSuperadmin ? "é" : "não é mais"} superadmin.`,
      });

      await fetchUsers();
      return { error: null };
    } catch (err) {
      console.error("Error toggling superadmin:", err);
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status de superadmin.",
        variant: "destructive",
      });
      return { error: err as Error };
    }
  };

  const deleteCompany = async (companyId: string) => {
    try {
      const { error } = await supabase
        .from("companies")
        .delete()
        .eq("id", companyId);

      if (error) throw error;

      toast({
        title: "Empresa excluída",
        description: "A empresa foi removida do sistema.",
      });

      await loadData();
      return { error: null };
    } catch (err) {
      console.error("Error deleting company:", err);
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir a empresa.",
        variant: "destructive",
      });
      return { error: err as Error };
    }
  };

  const deleteInstance = async (instanceId: string) => {
    try {
      const { error } = await supabase
        .from("whatsapp_instances")
        .delete()
        .eq("id", instanceId);

      if (error) throw error;

      toast({
        title: "Instância excluída",
        description: "A instância foi removida do sistema.",
      });

      await fetchInstances();
      await fetchStats();
      return { error: null };
    } catch (err) {
      console.error("Error deleting instance:", err);
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir a instância.",
        variant: "destructive",
      });
      return { error: err as Error };
    }
  };

  return {
    isSuperAdmin,
    companies,
    users,
    auditLogs,
    instances,
    stats,
    isLoading,
    updateCompanyPlan,
    toggleSuperAdmin,
    deleteCompany,
    deleteInstance,
    refetch: loadData,
  };
}
