import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Check,
  Smartphone,
  Users,
  Bot,
  BarChart3,
  Code,
  Headphones,
  Crown,
  Zap,
  ArrowRight,
} from "lucide-react";
import { useSubscription, PLANS, type PlanInfo } from "@/hooks/useSubscription";
import { useAuth } from "@/contexts/AuthContext";

const featureIcons: Record<string, React.ReactNode> = {
  "instância": <Smartphone className="h-4 w-4" />,
  "contato": <Users className="h-4 w-4" />,
  "agente": <Bot className="h-4 w-4" />,
  "relatório": <BarChart3 className="h-4 w-4" />,
  "api": <Code className="h-4 w-4" />,
  "suporte": <Headphones className="h-4 w-4" />,
};

const Plans = () => {
  const { currentPlan, plans, isLoading, getUsageStats, upgradePlan } =
    useSubscription();
  const { company } = useAuth();

  const [usage, setUsage] = useState<{
    instances: number;
    contacts: number;
    agents: number;
  } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanInfo | null>(null);
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState(false);

  useEffect(() => {
    loadUsage();
  }, []);

  const loadUsage = async () => {
    const stats = await getUsageStats();
    setUsage(stats);
  };

  const handleUpgrade = async () => {
    if (!selectedPlan) return;
    await upgradePlan(selectedPlan.id);
    setIsUpgradeDialogOpen(false);
    loadUsage();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const getUsagePercentage = (used: number, max: number) => {
    return Math.min((used / max) * 100, 100);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Planos e Assinatura</h1>
          <p className="text-muted-foreground">
            Gerencie seu plano e acompanhe o uso dos recursos
          </p>
        </div>

        {/* Current Plan Usage */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  Plano Atual: {currentPlan.name}
                </CardTitle>
                <CardDescription>{currentPlan.description}</CardDescription>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold">
                  {formatCurrency(currentPlan.price)}
                </p>
                <p className="text-sm text-muted-foreground">/mês</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {usage && (
              <div className="grid gap-6 md:grid-cols-3">
                {/* Instances Usage */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        Instâncias WhatsApp
                      </span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {usage.instances}/{currentPlan.limits.maxInstances}
                    </span>
                  </div>
                  <Progress
                    value={getUsagePercentage(
                      usage.instances,
                      currentPlan.limits.maxInstances
                    )}
                    className="h-2"
                  />
                </div>

                {/* Contacts Usage */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Contatos</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {usage.contacts}/{currentPlan.limits.maxContacts}
                    </span>
                  </div>
                  <Progress
                    value={getUsagePercentage(
                      usage.contacts,
                      currentPlan.limits.maxContacts
                    )}
                    className="h-2"
                  />
                </div>

                {/* Agents Usage */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bot className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Agentes IA</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {usage.agents}/{currentPlan.limits.maxAgents}
                    </span>
                  </div>
                  <Progress
                    value={getUsagePercentage(
                      usage.agents,
                      currentPlan.limits.maxAgents
                    )}
                    className="h-2"
                  />
                </div>
              </div>
            )}

            {/* Features */}
            <div className="pt-4 border-t">
              <h4 className="text-sm font-medium mb-3">Recursos incluídos:</h4>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {currentPlan.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* All Plans */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Todos os Planos</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const isCurrentPlan = plan.id === currentPlan.id;
              const isUpgrade =
                plans.indexOf(plan) > plans.indexOf(currentPlan);
              const isDowngrade =
                plans.indexOf(plan) < plans.indexOf(currentPlan);

              return (
                <Card
                  key={plan.id}
                  className={`relative ${
                    isCurrentPlan ? "border-primary border-2" : ""
                  }`}
                >
                  {isCurrentPlan && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                      Plano Atual
                    </Badge>
                  )}
                  {plan.id === "pro" && !isCurrentPlan && (
                    <Badge
                      variant="secondary"
                      className="absolute -top-3 left-1/2 -translate-x-1/2"
                    >
                      Mais Popular
                    </Badge>
                  )}
                  <CardHeader className="text-center pb-2">
                    <CardTitle className="flex items-center justify-center gap-2">
                      {plan.id === "enterprise" && (
                        <Crown className="h-5 w-5 text-amber-500" />
                      )}
                      {plan.id === "pro" && (
                        <Zap className="h-5 w-5 text-primary" />
                      )}
                      {plan.name}
                    </CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center space-y-4">
                    <div>
                      <span className="text-4xl font-bold">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-muted-foreground">/mês</span>
                    </div>

                    <div className="space-y-2 text-left">
                      {plan.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-primary shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter>
                    {isCurrentPlan ? (
                      <Button disabled className="w-full">
                        Plano Atual
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        variant={isDowngrade ? "outline" : "default"}
                        onClick={() => {
                          setSelectedPlan(plan);
                          setIsUpgradeDialogOpen(true);
                        }}
                      >
                        {isUpgrade ? "Fazer Upgrade" : "Fazer Downgrade"}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Plan Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Comparação de Recursos</CardTitle>
            <CardDescription>
              Veja em detalhes o que cada plano oferece
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Recurso</th>
                    {plans.map((plan) => (
                      <th
                        key={plan.id}
                        className={`text-center py-3 px-4 ${
                          plan.id === currentPlan.id ? "bg-primary/5" : ""
                        }`}
                      >
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-3 px-4 flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-muted-foreground" />
                      Instâncias WhatsApp
                    </td>
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={`text-center py-3 px-4 ${
                          plan.id === currentPlan.id ? "bg-primary/5" : ""
                        }`}
                      >
                        {plan.limits.maxInstances}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      Contatos
                    </td>
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={`text-center py-3 px-4 ${
                          plan.id === currentPlan.id ? "bg-primary/5" : ""
                        }`}
                      >
                        {plan.limits.maxContacts.toLocaleString("pt-BR")}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 flex items-center gap-2">
                      <Bot className="h-4 w-4 text-muted-foreground" />
                      Agentes IA
                    </td>
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={`text-center py-3 px-4 ${
                          plan.id === currentPlan.id ? "bg-primary/5" : ""
                        }`}
                      >
                        {plan.limits.maxAgents}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-muted-foreground" />
                      Relatórios Avançados
                    </td>
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={`text-center py-3 px-4 ${
                          plan.id === currentPlan.id ? "bg-primary/5" : ""
                        }`}
                      >
                        {plan.limits.hasAdvancedReports ? (
                          <Check className="h-5 w-5 text-primary mx-auto" />
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 flex items-center gap-2">
                      <Code className="h-4 w-4 text-muted-foreground" />
                      Acesso à API
                    </td>
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={`text-center py-3 px-4 ${
                          plan.id === currentPlan.id ? "bg-primary/5" : ""
                        }`}
                      >
                        {plan.limits.hasApiAccess ? (
                          <Check className="h-5 w-5 text-primary mx-auto" />
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 flex items-center gap-2">
                      <Headphones className="h-4 w-4 text-muted-foreground" />
                      Suporte Prioritário
                    </td>
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={`text-center py-3 px-4 ${
                          plan.id === currentPlan.id ? "bg-primary/5" : ""
                        }`}
                      >
                        {plan.limits.hasPrioritySupport ? (
                          <Check className="h-5 w-5 text-primary mx-auto" />
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Upgrade/Downgrade Dialog */}
        <Dialog open={isUpgradeDialogOpen} onOpenChange={setIsUpgradeDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedPlan &&
                plans.indexOf(selectedPlan) > plans.indexOf(currentPlan)
                  ? "Upgrade de Plano"
                  : "Downgrade de Plano"}
              </DialogTitle>
              <DialogDescription>
                {selectedPlan && (
                  <>
                    Você está alterando do plano{" "}
                    <strong>{currentPlan.name}</strong> para o plano{" "}
                    <strong>{selectedPlan.name}</strong>.
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            {selectedPlan && (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{selectedPlan.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedPlan.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">
                        {formatCurrency(selectedPlan.price)}
                      </p>
                      <p className="text-sm text-muted-foreground">/mês</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Novos limites:</p>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-muted-foreground" />
                      {selectedPlan.limits.maxInstances} instâncias WhatsApp
                    </li>
                    <li className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {selectedPlan.limits.maxContacts.toLocaleString("pt-BR")}{" "}
                      contatos
                    </li>
                    <li className="flex items-center gap-2">
                      <Bot className="h-4 w-4 text-muted-foreground" />
                      {selectedPlan.limits.maxAgents} agentes IA
                    </li>
                  </ul>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setIsUpgradeDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleUpgrade}
                    disabled={isLoading}
                  >
                    {isLoading ? "Processando..." : "Confirmar Alteração"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Plans;
