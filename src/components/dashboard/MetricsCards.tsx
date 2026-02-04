import { Link } from "react-router-dom";
import {
  Wrench,
  FileText,
  CheckSquare,
  TrendingUp,
  Clock,
  AlertCircle,
  DollarSign,
} from "lucide-react";
import { DashboardMetrics } from "@/hooks/useDashboardMetrics";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricsCardsProps {
  metrics: DashboardMetrics | null;
  isLoading: boolean;
}

export function MetricsCards({ metrics, isLoading }: MetricsCardsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-card rounded-2xl p-6 border border-border">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-16 mb-2" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    );
  }

  if (!metrics) return null;

  const cards = [
    {
      title: "Ordens de Serviço",
      value: metrics.serviceOrders.total,
      icon: Wrench,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      link: "/dashboard/ordens-servico",
      details: [
        { label: "Pendentes", value: metrics.serviceOrders.pending, color: "text-yellow-500" },
        { label: "Em andamento", value: metrics.serviceOrders.inProgress, color: "text-blue-500" },
        { label: "Concluídas", value: metrics.serviceOrders.completed, color: "text-green-500" },
      ],
    },
    {
      title: "Orçamentos",
      value: metrics.quotes.total,
      icon: FileText,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      link: "/dashboard/orcamentos",
      subtitle: formatCurrency(metrics.quotes.totalValue),
      details: [
        { label: "Rascunhos", value: metrics.quotes.draft, color: "text-muted-foreground" },
        { label: "Enviados", value: metrics.quotes.sent, color: "text-blue-500" },
        { label: "Aprovados", value: metrics.quotes.approved, color: "text-green-500" },
      ],
    },
    {
      title: "Aprovações",
      value: metrics.approvals.total,
      icon: CheckSquare,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      link: "/dashboard/aprovacoes",
      details: [
        { label: "Aguardando", value: metrics.approvals.pending, color: "text-yellow-500", icon: Clock },
        { label: "Aprovadas", value: metrics.approvals.approved, color: "text-green-500" },
        { label: "Revisão", value: metrics.approvals.revision, color: "text-orange-500", icon: AlertCircle },
      ],
    },
    {
      title: "Financeiro",
      value: formatCurrency(metrics.financial.income - metrics.financial.expense),
      icon: DollarSign,
      color: metrics.financial.income >= metrics.financial.expense ? "text-green-500" : "text-red-500",
      bgColor: metrics.financial.income >= metrics.financial.expense ? "bg-green-500/10" : "bg-red-500/10",
      link: "/dashboard/financeiro",
      isValue: true,
      details: [
        { label: "Receitas", value: formatCurrency(metrics.financial.income), color: "text-green-500" },
        { label: "Despesas", value: formatCurrency(metrics.financial.expense), color: "text-red-500" },
        { label: "Pendente", value: formatCurrency(metrics.financial.pending), color: "text-yellow-500" },
      ],
    },
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.title}
            to={card.link}
            className="bg-card rounded-2xl p-5 border border-border shadow-card hover:shadow-lg hover:border-primary/30 transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-xl ${card.bgColor} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <p className="text-2xl font-bold">{card.value}</p>
              </div>
            </div>
            {card.subtitle && (
              <p className="text-sm text-muted-foreground mb-2">
                Total: {card.subtitle}
              </p>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
              {card.details.map((detail) => (
                <span key={detail.label} className="flex items-center gap-1">
                  <span className={`font-medium ${detail.color}`}>
                    {typeof detail.value === 'number' ? detail.value : detail.value}
                  </span>
                  <span className="text-muted-foreground">{detail.label}</span>
                </span>
              ))}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
