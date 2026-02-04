import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Wrench,
  FileText,
  CheckSquare,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

interface PendingItem {
  id: string;
  type: "os" | "quote" | "approval";
  title: string;
  number: number;
  status: string;
  date: string;
  contactName?: string;
}

export function PendingItems() {
  const [items, setItems] = useState<PendingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();

  useEffect(() => {
    const fetchPendingItems = async () => {
      if (!company) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const [osResult, quotesResult, approvalsResult] = await Promise.all([
          supabase
            .from("service_orders")
            .select("id, title, order_number, status, created_at, contact:contacts(name)")
            .eq("company_id", company.id)
            .in("status", ["pending", "in_progress", "waiting_parts"])
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("quotes")
            .select("id, title, quote_number, status, created_at, contact:contacts(name)")
            .eq("company_id", company.id)
            .in("status", ["draft", "sent"])
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("layout_approvals")
            .select("id, title, status, created_at, contact:contacts(name)")
            .eq("company_id", company.id)
            .eq("status", "pending")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        const pendingItems: PendingItem[] = [];

        // Add service orders
        (osResult.data || []).forEach((os: any) => {
          pendingItems.push({
            id: os.id,
            type: "os",
            title: os.title,
            number: os.order_number,
            status: os.status,
            date: os.created_at,
            contactName: os.contact?.name,
          });
        });

        // Add quotes
        (quotesResult.data || []).forEach((quote: any) => {
          pendingItems.push({
            id: quote.id,
            type: "quote",
            title: quote.title,
            number: quote.quote_number,
            status: quote.status,
            date: quote.created_at,
            contactName: quote.contact?.name,
          });
        });

        // Add approvals
        (approvalsResult.data || []).forEach((approval: any, index: number) => {
          pendingItems.push({
            id: approval.id,
            type: "approval",
            title: approval.title,
            number: index + 1,
            status: approval.status,
            date: approval.created_at,
            contactName: approval.contact?.name,
          });
        });

        // Sort by date descending
        pendingItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        setItems(pendingItems.slice(0, 10));
      } catch (error) {
        console.error("Error fetching pending items:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPendingItems();
  }, [company]);

  const getIcon = (type: string) => {
    switch (type) {
      case "os":
        return Wrench;
      case "quote":
        return FileText;
      case "approval":
        return CheckSquare;
      default:
        return Clock;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "os":
        return "OS";
      case "quote":
        return "Orçamento";
      case "approval":
        return "Aprovação";
      default:
        return "";
    }
  };

  const getLink = (item: PendingItem) => {
    switch (item.type) {
      case "os":
        return "/dashboard/ordens-servico";
      case "quote":
        return "/dashboard/orcamentos";
      case "approval":
        return "/dashboard/aprovacoes";
      default:
        return "/dashboard";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "waiting_parts":
        return "bg-orange-100 text-orange-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "sent":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendente";
      case "in_progress":
        return "Em Andamento";
      case "waiting_parts":
        return "Aguardando Peças";
      case "draft":
        return "Rascunho";
      case "sent":
        return "Enviado";
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl border border-border shadow-card">
        <div className="p-6 border-b border-border">
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="divide-y divide-border">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="flex-1">
                <Skeleton className="h-4 w-48 mb-2" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border shadow-card p-8 text-center">
        <CheckSquare className="w-12 h-12 mx-auto text-green-500 mb-4" />
        <h3 className="font-semibold text-lg mb-2">Tudo em dia!</h3>
        <p className="text-muted-foreground">
          Não há itens pendentes no momento.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
          <h2 className="text-lg font-semibold">Itens Pendentes</h2>
          <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded-full">
            {items.length}
          </span>
        </div>
      </div>
      <div className="divide-y divide-border">
        {items.map((item) => {
          const Icon = getIcon(item.type);
          return (
            <Link
              key={`${item.type}-${item.id}`}
              to={getLink(item)}
              className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <Icon className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {getTypeLabel(item.type)} #{item.number}
                  </span>
                </div>
                <p className="font-medium truncate">{item.title}</p>
                {item.contactName && (
                  <p className="text-sm text-muted-foreground truncate">
                    {item.contactName}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(item.status)}`}>
                  {getStatusLabel(item.status)}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
