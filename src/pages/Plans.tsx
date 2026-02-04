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
  Zap,
  ArrowRight,
  Crown,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSubscription, PLANS, type PlanInfo } from "@/hooks/useSubscription";

const Plans = () => {
  const { currentPlan, plans, isLoading, getUsageStats, upgradePlan } =
    useSubscription();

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
      minimumFractionDigits: 0,
    }).format(value);
  };

  const getUsagePercentage = (used: number, max: number) => {
    return Math.min((used / max) * 100, 100);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">
            Planos que <span className="gradient-text">cabem no seu bolso</span>
          </h1>
          <p className="text-muted-foreground">
            Gerencie seu plano e acompanhe o uso dos recursos
          </p>
        </div>

        {/* Current Plan Usage */}
        {usage && (
          <Card className="border-primary/20 shadow-card">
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
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-sm text-muted-foreground">R$</span>
                    <span className="text-3xl font-bold">{currentPlan.price}</span>
                    <span className="text-muted-foreground">/mês</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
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
            </CardContent>
          </Card>
        )}

        {/* All Plans - Same style as landing page */}
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => {
            const isCurrentPlan = plan.id === currentPlan.id;
            const isUpgrade =
              plans.indexOf(plan) > plans.indexOf(currentPlan);

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative rounded-2xl p-8 ${
                  plan.id === "pro"
                    ? "bg-card border-2 border-primary shadow-glow"
                    : "bg-card border border-border shadow-card"
                }`}
              >
                {plan.id === "pro" && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="gradient-primary px-4 py-1 rounded-full flex items-center gap-1">
                      <Zap className="w-4 h-4 text-primary-foreground" />
                      <span className="text-sm font-medium text-primary-foreground">
                        Mais Popular
                      </span>
                    </div>
                  </div>
                )}

                {isCurrentPlan && (
                  <div className="absolute -top-4 right-4">
                    <div className="bg-primary px-3 py-1 rounded-full">
                      <span className="text-xs font-medium text-primary-foreground">
                        Plano Atual
                      </span>
                    </div>
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {plan.description}
                  </p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-sm text-muted-foreground">R$</span>
                    <span className="text-5xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">/mês</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {isCurrentPlan ? (
                  <Button disabled className="w-full" size="lg">
                    Plano Atual
                  </Button>
                ) : (
                  <Button
                    variant={plan.id === "pro" ? "hero" : "outline"}
                    className="w-full"
                    size="lg"
                    onClick={() => {
                      setSelectedPlan(plan);
                      setIsUpgradeDialogOpen(true);
                    }}
                  >
                    {isUpgrade ? "Fazer Upgrade" : "Mudar para este plano"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Upgrade/Downgrade Dialog */}
        <Dialog open={isUpgradeDialogOpen} onOpenChange={setIsUpgradeDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedPlan &&
                plans.indexOf(selectedPlan) > plans.indexOf(currentPlan)
                  ? "Upgrade de Plano"
                  : "Alteração de Plano"}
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
                <div className="p-4 rounded-xl bg-muted">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{selectedPlan.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedPlan.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm text-muted-foreground">R$</span>
                        <span className="text-2xl font-bold">{selectedPlan.price}</span>
                        <span className="text-sm text-muted-foreground">/mês</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Recursos incluídos:</p>
                  <ul className="space-y-1">
                    {selectedPlan.features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary" />
                        {feature}
                      </li>
                    ))}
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
                    variant="hero"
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
