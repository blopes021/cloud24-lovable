import { useState } from "react";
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
  Copy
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
import { useToast } from "@/hooks/use-toast";

interface Instance {
  id: string;
  name: string;
  number: string;
  status: "connected" | "disconnected" | "connecting";
  messagesTotal: number;
  lastActivity: string;
}

const WhatsAppInstances = () => {
  const [instances, setInstances] = useState<Instance[]>([
    {
      id: "1",
      name: "WhatsApp Principal",
      number: "+55 11 99999-1234",
      status: "connected",
      messagesTotal: 15847,
      lastActivity: "Há 2 minutos",
    },
    {
      id: "2",
      name: "WhatsApp Suporte",
      number: "+55 11 99999-5678",
      status: "disconnected",
      messagesTotal: 8421,
      lastActivity: "Há 3 horas",
    },
  ]);
  
  const [newInstanceName, setNewInstanceName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);
  const { toast } = useToast();

  const handleCreateInstance = () => {
    if (!newInstanceName.trim()) return;
    
    setIsCreating(true);
    
    setTimeout(() => {
      const newInstance: Instance = {
        id: Date.now().toString(),
        name: newInstanceName,
        number: "Aguardando conexão",
        status: "disconnected",
        messagesTotal: 0,
        lastActivity: "Nunca",
      };
      
      setInstances([...instances, newInstance]);
      setNewInstanceName("");
      setIsCreating(false);
      setSelectedInstance(newInstance);
      setShowQrDialog(true);
      
      toast({
        title: "Instância criada!",
        description: "Escaneie o QR Code para conectar.",
      });
    }, 1000);
  };

  const handleConnect = (instance: Instance) => {
    setSelectedInstance(instance);
    setShowQrDialog(true);
  };

  const handleDisconnect = (id: string) => {
    setInstances(
      instances.map((i) =>
        i.id === id ? { ...i, status: "disconnected" as const, number: "Desconectado" } : i
      )
    );
    toast({
      title: "Instância desconectada",
      description: "A conexão WhatsApp foi encerrada.",
    });
  };

  const handleDelete = (id: string) => {
    setInstances(instances.filter((i) => i.id !== id));
    toast({
      title: "Instância removida",
      description: "A instância foi excluída com sucesso.",
    });
  };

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
          
          <Dialog>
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
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                      instance.status === "connected" 
                        ? "bg-whatsapp/10 text-whatsapp" 
                        : "bg-muted text-muted-foreground"
                    }`}>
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
                          {instance.status === "connected" ? "Conectado" : "Desconectado"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Número</p>
                    <p className="font-medium text-sm">{instance.number}</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Total Mensagens</p>
                    <p className="font-medium text-sm">{instance.messagesTotal.toLocaleString()}</p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground mb-4">
                  Última atividade: {instance.lastActivity}
                </p>

                <div className="flex gap-2">
                  {instance.status === "connected" ? (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleDisconnect(instance.id)}
                    >
                      <RefreshCw className="w-4 h-4" />
                      Desconectar
                    </Button>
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
        <Dialog open={showQrDialog} onOpenChange={setShowQrDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Conectar WhatsApp</DialogTitle>
              <DialogDescription>
                Escaneie o QR Code com seu WhatsApp para conectar.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center py-6">
              <div className="w-64 h-64 bg-muted rounded-2xl flex items-center justify-center mb-4">
                <div className="text-center">
                  <QrCode className="w-32 h-32 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    QR Code da Evolution API
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Abra o WhatsApp no seu celular, vá em{" "}
                <strong>Configurações → Dispositivos conectados → Conectar dispositivo</strong>
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowQrDialog(false)}>
                Cancelar
              </Button>
              <Button 
                variant="whatsapp" 
                className="flex-1"
                onClick={() => {
                  if (selectedInstance) {
                    setInstances(
                      instances.map((i) =>
                        i.id === selectedInstance.id 
                          ? { ...i, status: "connected" as const, number: "+55 11 99999-0000" } 
                          : i
                      )
                    );
                  }
                  setShowQrDialog(false);
                  toast({
                    title: "Conectado com sucesso!",
                    description: "Sua instância WhatsApp está ativa.",
                  });
                }}
              >
                Simular Conexão
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default WhatsAppInstances;
