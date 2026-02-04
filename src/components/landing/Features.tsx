import { motion } from "framer-motion";
import { 
  MessageSquare, 
  Bot, 
  Building2, 
  Zap, 
  Shield, 
  BarChart3,
  Users,
  Settings
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Integração WhatsApp",
    description: "Conecte sua conta do WhatsApp via Evolution API com QR Code simples e rápido.",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: Bot,
    title: "Agente de IA Personalizado",
    description: "Configure seu próprio agente com IA via OpenRouter. Cada empresa usa sua própria API.",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Building2,
    title: "Multi-Empresa",
    description: "Gerencie múltiplas empresas e instâncias em uma única plataforma centralizada.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Zap,
    title: "Automações Inteligentes",
    description: "Crie fluxos automáticos de atendimento e respostas baseadas em contexto.",
    color: "from-yellow-500 to-orange-500",
  },
  {
    icon: Shield,
    title: "Segurança Total",
    description: "Suas chaves de API ficam seguras. Cada empresa gerencia suas próprias credenciais.",
    color: "from-red-500 to-rose-500",
  },
  {
    icon: BarChart3,
    title: "Analytics Avançado",
    description: "Acompanhe métricas de atendimento, taxa de resposta e performance do agente.",
    color: "from-indigo-500 to-purple-500",
  },
  {
    icon: Users,
    title: "Gestão de Usuários",
    description: "Controle acessos e permissões de cada membro da sua equipe.",
    color: "from-teal-500 to-green-500",
  },
  {
    icon: Settings,
    title: "Configuração Flexível",
    description: "Personalize comportamentos do bot, horários de atendimento e muito mais.",
    color: "from-gray-500 to-slate-500",
  },
];

const Features = () => {
  return (
    <section id="recursos" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Tudo que você precisa para{" "}
            <span className="gradient-text">automatizar seu atendimento</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Uma plataforma completa para conectar WhatsApp, IA e gestão empresarial
            em um só lugar.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group"
            >
              <div className="h-full bg-card rounded-2xl p-6 border border-border shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
