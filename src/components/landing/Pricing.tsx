import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Starter",
    description: "Para pequenas empresas começando",
    price: "97",
    popular: false,
    features: [
      "1 Instância WhatsApp",
      "1.000 mensagens/mês",
      "Agente IA básico",
      "Suporte por email",
      "Analytics básico",
    ],
  },
  {
    name: "Professional",
    description: "Para empresas em crescimento",
    price: "197",
    popular: true,
    features: [
      "3 Instâncias WhatsApp",
      "10.000 mensagens/mês",
      "Agente IA avançado",
      "Suporte prioritário",
      "Analytics completo",
      "Múltiplos usuários",
      "Automações ilimitadas",
    ],
  },
  {
    name: "Enterprise",
    description: "Para grandes operações",
    price: "497",
    popular: false,
    features: [
      "Instâncias ilimitadas",
      "Mensagens ilimitadas",
      "IA personalizada",
      "Suporte 24/7 dedicado",
      "API completa",
      "Usuários ilimitados",
      "Integrações custom",
      "SLA garantido",
    ],
  },
];

const Pricing = () => {
  return (
    <section id="planos" className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Planos que <span className="gradient-text">cabem no seu bolso</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Escolha o plano ideal para sua empresa e comece a automatizar hoje mesmo.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative rounded-2xl p-8 ${
                plan.popular
                  ? "bg-card border-2 border-primary shadow-glow"
                  : "bg-card border border-border shadow-card"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="gradient-primary px-4 py-1 rounded-full flex items-center gap-1">
                    <Zap className="w-4 h-4 text-primary-foreground" />
                    <span className="text-sm font-medium text-primary-foreground">
                      Mais Popular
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

              <Link to="/registro">
                <Button
                  variant={plan.popular ? "hero" : "outline"}
                  className="w-full"
                  size="lg"
                >
                  Começar Agora
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
