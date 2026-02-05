import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Smartphone,
  QrCode,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
  Settings,
  Loader2,
  Search,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useWhatsAppInstances, WhatsAppInstance } from "@/hooks/useWhatsAppInstances";

const WhatsAppInstances = () => {
  const {
    instances,
    isLoading,
    createInstance,
    connectInstance,
    disconnectInstance,
    deleteInstance,
    stopPolling,
    isPolling,
    setWebhook,
    checkInstanceStatus,
  } = useWhatsAppInstances();

  const [newInstanceName, setNewInstanceName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [selectedInstance, setSelectedInstance] = useState<WhatsAppInstance | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState<string | null>(null);
  const [configuringWebhook, setConfiguringWebhook] = useState<string | null>(null);

  // Auto-close QR dialog when instance becomes connected
  useEffect(() => {
    if (selectedInstance && showQrDialog) {
      const updatedInstance = instances.find((i) => i.id === selectedInstance.id);
      if (updatedInstance?.status === "connected") {
        setShowQrDialog(false);
        setSelectedInstance(null);
        setQrCode(null);
        stopPolling();
      }
    }
  }, [instances, selectedInstance, showQrDialog, stopPolling]);

  const handleCreateInstance = async () => {
    if (!newInstanceName.trim()) return;

    setIsCreating(true);
    const { data, error } = await createInstance(newInstanceName);
    setIsCreating(false);

    if (error || !data) {
      // Errors are already toasted by the hook; keep the dialog open so the user can retry.
      return;
    }

    if (data) {
      setNewInstanceName("");
      setCreateDialogOpen(false);
      setSelectedInstance(data);
      handleConnect(data);
    }
  };

  const handleConnect = async (instance: WhatsAppInstance) => {
    setSelectedInstance(instance);
    setShowQrDialog(true);
    setQrCode(null);

    const { data } = await connectInstance(instance.id);
    if (data?.status === "connected") {
      // Already connected
      setShowQrDialog(false);
      setSelectedInstance(null);
    } else if (data?.qrCode) {
      setQrCode(data.qrCode);
    }
  };

  const handleCloseQrDialog = () => {
    setShowQrDialog(false);
    setSelectedInstance(null);
    setQrCode(null);
    stopPolling();
  };

  const handleDisconnect = async (id: string) => {
    await disconnectInstance(id);
  };

  const handleDelete = async (id: string) => {
    await deleteInstance(id);
  };

  const handleCheckStatus = async (id: string) => {
    setCheckingStatus(id);
    await checkInstanceStatus(id);
    setCheckingStatus(null);
  };

  const handleConfigureWebhook = async (id: string) => {
    setConfiguringWebhook(id);
    await setWebhook(id);
    setConfiguringWebhook(null);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Instâncias WhatsApp</h1>
            <p className="text-muted-foreground">
              Gerencie suas conexões com o WhatsApp via Evolution API
            </p>
          </div>

          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="hero">
                <Plus className="w-4 h-4" />
                Nova Instância
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Nova Instância</DialogTitle>
                <DialogDescription>
                  Crie uma nova conexão WhatsApp para sua empresa.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="instance-name">Nome da Instância</Label>
                  <Input
                    id="instance-name"
                    placeholder="Ex: WhatsApp Vendas"
                    value={newInstanceName}
                    onChange={(e) => setNewInstanceName(e.target.value)}
                  />
                </div>
                <Button
                  variant="hero"
                  className="w-full"
                  onClick={handleCreateInstance}
                  disabled={isCreating || !newInstanceName.trim()}
                >
                  {isCreating ? "Criando..." : "Criar Instância"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Instances Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {instances.map((instance, index) => (
            <motion.div
              key={instance.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        instance.status === "connected"
                          ? "bg-whatsapp/10 text-whatsapp"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Smartphone className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{instance.name}</h3>
                      <div className="flex items-center gap-2">
                        {instance.status === "connected" ? (
                          <CheckCircle className="w-4 h-4 text-whatsapp" />
                        ) : (
                          <XCircle className="w-4 h-4 text-muted-foreground" />
                        )}
                        <span className="text-sm text-muted-foreground">
                          {instance.status === "connected"
                            ? "Conectado"
                            : instance.status === "connecting"
                            ? "Conectando..."
                            : "Desconectado"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Número</p>
                    <p className="font-medium text-sm">
                      {instance.phone_number || "Aguardando conexão"}
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Total Mensagens</p>
                    <p className="font-medium text-sm">
                      {instance.messages_total.toLocaleString()}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground mb-4">
                  Última atividade:{" "}
                  {instance.last_activity
                    ? new Date(instance.last_activity).toLocaleString("pt-BR")
                    : "Nunca"}
                </p>

                <div className="flex gap-2">
                  {instance.status === "connected" ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDisconnect(instance.id)}
                      >
                        <RefreshCw className="w-4 h-4" />
                        Desconectar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCheckStatus(instance.id)}
                        disabled={checkingStatus === instance.id}
                        title="Verificar status da conexão"
                      >
                        {checkingStatus === instance.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Search className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleConfigureWebhook(instance.id)}
                        disabled={configuringWebhook === instance.id}
                        title="Configurar webhook para receber mensagens"
                      >
                        {configuringWebhook === instance.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Settings className="w-4 h-4" />
                        )}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="whatsapp"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleConnect(instance)}
                    >
                      <QrCode className="w-4 h-4" />
                      Conectar
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(instance.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {instances.length === 0 && (
          <div className="text-center py-16 bg-card rounded-2xl border border-border">
            <Smartphone className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma instância</h3>
            <p className="text-muted-foreground mb-4">
              Crie sua primeira conexão WhatsApp para começar.
            </p>
          </div>
        )}

        {/* QR Code Dialog */}
        <Dialog open={showQrDialog} onOpenChange={(open) => {
          if (!open) handleCloseQrDialog();
          else setShowQrDialog(open);
        }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Conectar WhatsApp</DialogTitle>
              <DialogDescription>
                Escaneie o QR Code com seu WhatsApp para conectar.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center py-6">
              <div className="w-64 h-64 bg-muted rounded-2xl flex items-center justify-center mb-4 overflow-hidden">
                {qrCode ? (
                  <img
                    src={qrCode.startsWith("data:") ? qrCode : `data:image/png;base64,${qrCode}`}
                    alt="QR Code"
                    className="w-full h-full object-contain p-2"
                    onError={(e) => {
                      console.error("QR Code image failed to load");
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">
                      Gerando QR Code...
                    </p>
                  </div>
                )}
              </div>
              {isPolling && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <div className="animate-pulse w-2 h-2 rounded-full bg-primary"></div>
                  Aguardando conexão...
                </div>
              )}
              <p className="text-sm text-muted-foreground text-center">
                Abra o WhatsApp no seu celular, vá em{" "}
                <strong>
                  Configurações → Dispositivos conectados → Conectar dispositivo
                </strong>
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleCloseQrDialog}
              >
                Fechar
              </Button>
              <Button
                variant="whatsapp"
                className="flex-1"
                onClick={() => selectedInstance && handleConnect(selectedInstance)}
              >
                <RefreshCw className={`w-4 h-4 ${isPolling ? 'animate-spin' : ''}`} />
                Atualizar QR
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default WhatsAppInstances;
