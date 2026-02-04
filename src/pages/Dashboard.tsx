import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Bot,
  Plus,
  Settings,
  Smartphone,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useWhatsAppInstances } from "@/hooks/useWhatsAppInstances";
import { useAuth } from "@/contexts/AuthContext";

const Dashboard = () => {
  const { instances, isLoading } = useWhatsAppInstances();
  const { company } = useAuth();

  // Calculate stats from real data
  const connectedInstances = instances.filter((i) => i.status === "connected").length;
  const totalMessages = instances.reduce((acc, i) => acc + i.messages_total, 0);

  const stats = [
    { label: "Mensagens Total", value: totalMessages.toLocaleString(), change: "+12%", positive: true },
    { label: "Instâncias Ativas", value: connectedInstances.toString(), change: `/${instances.length}`, positive: true },
    { label: "Taxa de Resposta", value: "94%", change: "+2%", positive: true },
    { label: "Tempo Médio", value: "1.2s", change: "-15%", positive: true },
  ];

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-card rounded-2xl p-6 border border-border shadow-card"
            >
              <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
              <div className="flex items-end justify-between">
                <p className="text-3xl font-bold">{stat.value}</p>
                <span
                  className={`text-sm font-medium ${
                    stat.positive ? "text-whatsapp" : "text-destructive"
                  }`}
                >
                  {stat.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Instances */}
        <div className="bg-card rounded-2xl border border-border shadow-card">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-lg font-semibold">Instâncias WhatsApp</h2>
            <Link to="/dashboard/instancias">
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4" />
                Adicionar
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-border">
            {isLoading ? (
              <div className="p-6 text-center text-muted-foreground">
                Carregando instâncias...
              </div>
            ) : instances.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                Nenhuma instância criada ainda.{" "}
                <Link to="/dashboard/instancias" className="text-primary hover:underline">
                  Criar primeira instância
                </Link>
              </div>
            ) : (
              instances.slice(0, 3).map((instance) => (
                <div
                  key={instance.id}
                  className="p-6 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        instance.status === "connected"
                          ? "bg-whatsapp/10 text-whatsapp"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-semibold">{instance.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {instance.phone_number || "Aguardando conexão"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {instance.messages_total} msgs
                      </p>
                      <div className="flex items-center gap-1">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            instance.status === "connected"
                              ? "bg-whatsapp"
                              : "bg-muted-foreground"
                          }`}
                        />
                        <span className="text-xs text-muted-foreground capitalize">
                          {instance.status === "connected"
                            ? "Conectado"
                            : "Desconectado"}
                        </span>
                      </div>
                    </div>
                    <Link to="/dashboard/instancias">
                      <Button variant="ghost" size="sm">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Agent Card */}
        <div className="mt-8 gradient-primary rounded-2xl p-8 text-primary-foreground">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Agente de IA</h3>
                  <p className="text-white/80 text-sm">
                    {company?.openrouter_api_key
                      ? "API configurada ✓"
                      : "Configure sua API OpenRouter"}
                  </p>
                </div>
              </div>
              <p className="text-white/80 max-w-md">
                Conecte sua API do OpenRouter e crie um agente inteligente para
                responder automaticamente seus clientes.
              </p>
            </div>
            <Link to="/dashboard/agente-ia">
              <Button variant="glass" size="lg">
                <Zap className="w-4 h-4" />
                Configurar
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default Dashboard;
