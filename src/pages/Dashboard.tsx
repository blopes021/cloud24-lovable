import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  MessageSquare, 
  LayoutDashboard, 
  Settings, 
  Bot, 
  Users, 
  BarChart3,
  LogOut,
  Menu,
  X,
  Plus,
  Smartphone,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", active: true },
    { icon: Smartphone, label: "Instâncias WhatsApp", href: "/dashboard/instancias" },
    { icon: Bot, label: "Agente IA", href: "/dashboard/agente-ia" },
    { icon: Users, label: "Contatos", href: "/dashboard/contatos" },
    { icon: BarChart3, label: "Analytics", href: "/dashboard/analytics" },
    { icon: Settings, label: "Configurações", href: "/dashboard/configuracoes" },
  ];

  const stats = [
    { label: "Mensagens Hoje", value: "1,247", change: "+12%", positive: true },
    { label: "Contatos Ativos", value: "3,891", change: "+8%", positive: true },
    { label: "Taxa de Resposta", value: "94%", change: "+2%", positive: true },
    { label: "Tempo Médio", value: "1.2s", change: "-15%", positive: true },
  ];

  const instances = [
    { name: "WhatsApp Principal", status: "connected", messages: 847, number: "+55 11 99999-1234" },
    { name: "WhatsApp Suporte", status: "disconnected", messages: 0, number: "+55 11 99999-5678" },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.3 }}
            className="fixed lg:relative z-40 w-[280px] h-screen bg-card border-r border-border flex flex-col"
          >
            {/* Logo */}
            <div className="p-6 border-b border-border">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">
                  <span className="gradient-text">Zapi</span>
                  <span className="text-foreground">Connect</span>
                </span>
              </Link>
            </div>

            {/* Company Info */}
            <div className="p-4 mx-4 mt-4 rounded-xl bg-accent">
              <p className="font-semibold text-sm">Minha Empresa LTDA</p>
              <p className="text-xs text-muted-foreground">Plano Professional</p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    item.active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-border">
              <Link to="/">
                <Button variant="ghost" className="w-full justify-start gap-3">
                  <LogOut className="w-5 h-5" />
                  Sair
                </Button>
              </Link>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-4">
            <Button variant="hero" size="sm">
              <Plus className="w-4 h-4" />
              Nova Instância
            </Button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6">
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
                    <span className={`text-sm font-medium ${stat.positive ? "text-whatsapp" : "text-destructive"}`}>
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
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4" />
                  Adicionar
                </Button>
              </div>
              <div className="divide-y divide-border">
                {instances.map((instance) => (
                  <div key={instance.name} className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        instance.status === "connected" 
                          ? "bg-whatsapp/10 text-whatsapp" 
                          : "bg-muted text-muted-foreground"
                      }`}>
                        <Smartphone className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-semibold">{instance.name}</p>
                        <p className="text-sm text-muted-foreground">{instance.number}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">{instance.messages} msgs</p>
                        <div className="flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${
                            instance.status === "connected" ? "bg-whatsapp" : "bg-muted-foreground"
                          }`} />
                          <span className="text-xs text-muted-foreground capitalize">
                            {instance.status === "connected" ? "Conectado" : "Desconectado"}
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
                ))}
              </div>
            </div>

            {/* AI Agent Card */}
            <div className="mt-8 gradient-primary rounded-2xl p-8 text-primary-foreground">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                      <Bot className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Agente de IA</h3>
                      <p className="text-white/80 text-sm">Configure sua IA personalizada</p>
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
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
