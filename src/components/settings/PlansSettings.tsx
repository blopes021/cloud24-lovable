import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import { useSubscription, type PlanInfo } from "@/hooks/useSubscription";

export function PlansSettings() {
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

  const getUsagePercentage = (used: number, max: number) => {
    return Math.min((used / max) * 100, 100);
  };

  return (
    <div className="space-y-8">
      {/* Current Plan Usage */}
      {usage && (
        <Card className="border-primary/20 shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-4">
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

      {/* All Plans */}
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan, index) => {
          const isCurrentPlan = plan.id === currentPlan.id;
          const isUpgrade = plans.indexOf(plan) > plans.indexOf(currentPlan);

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className={`relative rounded-2xl p-6 ${
                plan.id === "pro"
                  ? "bg-card border-2 border-primary shadow-glow"
                  : "bg-card border border-border shadow-card"
              }`}
            >
              {plan.id === "pro" && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="gradient-primary px-3 py-1 rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3 text-primary-foreground" />
                    <span className="text-xs font-medium text-primary-foreground">
                      Mais Popular
                    </span>
                  </div>
                </div>
              )}

              {isCurrentPlan && (
                <div className="absolute -top-3 right-4">
                  <div className="bg-primary px-2 py-1 rounded-full">
                    <span className="text-xs font-medium text-primary-foreground">
                      Atual
                    </span>
                  </div>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
                <p className="text-muted-foreground text-xs mb-3">
                  {plan.description}
                </p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-sm text-muted-foreground">R$</span>
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">/mês</span>
                </div>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.slice(0, 5).map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 text-primary" />
                    </div>
                    <span className="text-xs">{feature}</span>
                  </li>
                ))}
              </ul>

              {isCurrentPlan ? (
                <Button disabled className="w-full" size="sm">
                  Plano Atual
                </Button>
              ) : (
                <Button
                  variant={plan.id === "pro" ? "hero" : "outline"}
                  className="w-full"
                  size="sm"
                  onClick={() => {
                    setSelectedPlan(plan);
                    setIsUpgradeDialogOpen(true);
                  }}
                >
                  {isUpgrade ? "Upgrade" : "Alterar"}
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Upgrade Dialog */}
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
                      <span className="text-2xl font-bold">
                        {selectedPlan.price}
                      </span>
                      <span className="text-sm text-muted-foreground">/mês</span>
                    </div>
                  </div>
                </div>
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
                  {isLoading ? "Processando..." : "Confirmar"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
