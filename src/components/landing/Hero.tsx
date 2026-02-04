import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquare, Bot, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
      </div>

      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent border border-primary/20 mb-6">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Plataforma Multi-Empresa
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Automatize seu{" "}
              <span className="gradient-text">WhatsApp</span> com{" "}
              <span className="gradient-text">Inteligência Artificial</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
              Conecte sua empresa ao WhatsApp, crie agentes de IA personalizados 
              e gerencie múltiplas instâncias em uma única plataforma.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/registro">
                <Button variant="hero" size="xl" className="w-full sm:w-auto">
                  Começar Gratuitamente
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <a href="#recursos">
                <Button variant="outline" size="xl" className="w-full sm:w-auto">
                  Ver Recursos
                </Button>
              </a>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-8 mt-12 pt-8 border-t border-border">
              <div>
                <p className="text-3xl font-bold gradient-text">+500</p>
                <p className="text-sm text-muted-foreground">Empresas Ativas</p>
              </div>
              <div>
                <p className="text-3xl font-bold gradient-text">1M+</p>
                <p className="text-sm text-muted-foreground">Mensagens/Mês</p>
              </div>
              <div>
                <p className="text-3xl font-bold gradient-text">99.9%</p>
                <p className="text-sm text-muted-foreground">Uptime</p>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10">
              {/* Main Dashboard Preview */}
              <div className="bg-card rounded-2xl shadow-card-hover border border-border p-4 animate-float">
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold">WhatsApp Conectado</p>
                      <p className="text-sm text-whatsapp">● Online</p>
                    </div>
                  </div>
                  
                  {/* Chat Preview */}
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="bg-muted rounded-lg rounded-tl-none px-4 py-2 max-w-[80%]">
                        <p className="text-sm">Olá! Preciso de ajuda com meu pedido.</p>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <div className="bg-primary text-primary-foreground rounded-lg rounded-tr-none px-4 py-2 max-w-[80%]">
                        <p className="text-sm">Claro! Sou seu assistente virtual. Qual o número do pedido?</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating AI Badge */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute -right-4 top-1/4 bg-card rounded-xl shadow-card-hover border border-border p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Agente IA</p>
                    <p className="text-xs text-whatsapp">Respondendo...</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating Stats */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                className="absolute -left-4 bottom-1/4 bg-card rounded-xl shadow-card-hover border border-border p-4"
              >
                <p className="text-2xl font-bold gradient-text">847</p>
                <p className="text-xs text-muted-foreground">Mensagens Hoje</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
