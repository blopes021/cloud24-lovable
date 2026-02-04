import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  LayoutDashboard,
  Settings,
  Bot,
  Users,
  LogOut,
  Menu,
  X,
  Smartphone,
  Package,
  Wrench,
  FileText,
  DollarSign,
  MessageCircle,
  Shield,
  Target,
  FileImage,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "./ThemeToggle";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationDropdown } from "./NotificationDropdown";
import { UserMenu } from "./UserMenu";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { company, profile, signOut } = useAuth();

  const baseNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Smartphone, label: "WhatsApp", href: "/dashboard/instancias" },
    { icon: MessageCircle, label: "Atendimento", href: "/dashboard/chat" },
    { icon: Users, label: "Contatos", href: "/dashboard/contatos" },
    { icon: Target, label: "Funil de Vendas", href: "/dashboard/funil" },
    { icon: Package, label: "Produtos", href: "/dashboard/produtos" },
    { icon: Wrench, label: "Ordens de Serviço", href: "/dashboard/os" },
    { icon: FileText, label: "Orçamentos", href: "/dashboard/orcamentos" },
    { icon: FileImage, label: "Aprovações", href: "/dashboard/aprovacoes" },
    { icon: DollarSign, label: "Financeiro", href: "/dashboard/financeiro" },
    { icon: Bot, label: "Agente IA", href: "/dashboard/agente-ia" },
    { icon: Settings, label: "Configurações", href: "/dashboard/configuracoes" },
  ];

  const navItems = profile?.is_superadmin
    ? [...baseNavItems, { icon: Shield, label: "Super Admin", href: "/superadmin" }]
    : baseNavItems;

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const getPlanLabel = (plan?: string) => {
    switch (plan) {
      case "starter":
        return "Plano Starter";
      case "pro":
        return "Plano Professional";
      case "enterprise":
        return "Plano Enterprise";
      default:
        return "Plano Starter";
    }
  };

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
              <p className="font-semibold text-sm">{company?.name || "Minha Empresa"}</p>
              <p className="text-xs text-muted-foreground">{getPlanLabel(company?.plan)}</p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-border">
              <Button
                variant="ghost"
                className="w-full justify-start gap-3"
                onClick={handleLogout}
              >
                <LogOut className="w-5 h-5" />
                Sair
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-accent rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <GlobalSearch />
          </div>
          
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationDropdown />
            <UserMenu />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
