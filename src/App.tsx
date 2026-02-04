import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import WhatsAppInstances from "./pages/WhatsAppInstances";
import AIAgent from "./pages/AIAgent";
import Products from "./pages/Products";
import ServiceOrders from "./pages/ServiceOrders";
import Contacts from "./pages/Contacts";
import Chat from "./pages/Chat";
import Quotes from "./pages/Quotes";
import Financial from "./pages/Financial";
import Settings from "./pages/Settings";
import SuperAdmin from "./pages/SuperAdmin";
import SalesFunnel from "./pages/SalesFunnel";
import LayoutApprovals from "./pages/LayoutApprovals";
import PublicApproval from "./pages/PublicApproval";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <BrowserRouter>
          <AuthProvider>
            <Toaster />
            <Sonner />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/instancias"
              element={
                <ProtectedRoute>
                  <WhatsAppInstances />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/agente-ia"
              element={
                <ProtectedRoute>
                  <AIAgent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/contatos"
              element={
                <ProtectedRoute>
                  <Contacts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/produtos"
              element={
                <ProtectedRoute>
                  <Products />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/os"
              element={
                <ProtectedRoute>
                  <ServiceOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/chat"
              element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/orcamentos"
              element={
                <ProtectedRoute>
                  <Quotes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/financeiro"
              element={
                <ProtectedRoute>
                  <Financial />
                </ProtectedRoute>
              }
            />
            {/* Redirect old plans route to settings */}
            <Route
              path="/dashboard/planos"
              element={<Navigate to="/dashboard/configuracoes?tab=plans" replace />}
            />
            <Route
              path="/dashboard/configuracoes"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/superadmin"
              element={
                <ProtectedRoute>
                  <SuperAdmin />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/funil"
              element={
                <ProtectedRoute>
                  <SalesFunnel />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/aprovacoes"
              element={
                <ProtectedRoute>
                  <LayoutApprovals />
                </ProtectedRoute>
              }
            />
            {/* Public approval page - no auth required */}
            <Route path="/aprovacao/:token" element={<PublicApproval />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </ThemeProvider>
  </QueryClientProvider>
);

export default App;
