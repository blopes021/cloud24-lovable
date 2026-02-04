import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Wrench,
  Search,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  User,
  AlertTriangle,
  Eye,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useServiceOrders, OSStatus } from "@/hooks/useServiceOrders";
import { useContacts } from "@/hooks/useContacts";
import { ServiceOrderItemsManager } from "@/components/service-orders/ServiceOrderItemsManager";
import { GenerateQuoteButton } from "@/components/service-orders/GenerateQuoteButton";

const statusConfig: Record<OSStatus, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: "Pendente", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  in_progress: { label: "Em Andamento", color: "bg-blue-100 text-blue-800", icon: Wrench },
  waiting_parts: { label: "Aguardando Peças", color: "bg-orange-100 text-orange-800", icon: AlertTriangle },
  completed: { label: "Concluída", color: "bg-green-100 text-green-800", icon: CheckCircle },
  cancelled: { label: "Cancelada", color: "bg-red-100 text-red-800", icon: XCircle },
};

const ServiceOrders = () => {
  const { orders, isLoading, createOrder, updateOrder, deleteOrder } = useServiceOrders();
  const { contacts } = useContacts();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OSStatus | "all">("all");
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [viewingOrder, setViewingOrder] = useState<any>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    contact_id: "",
    equipment: "",
    serial_number: "",
    status: "pending" as OSStatus,
    priority: "2",
    estimated_cost: "",
    estimated_date: "",
    notes: "",
  });

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.order_number.toString().includes(searchQuery) ||
      o.contact?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      contact_id: "",
      equipment: "",
      serial_number: "",
      status: "pending",
      priority: "2",
      estimated_cost: "",
      estimated_date: "",
      notes: "",
    });
    setEditingOrder(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (order: any) => {
    setEditingOrder(order);
    setForm({
      title: order.title,
      description: order.description || "",
      contact_id: order.contact_id || "",
      equipment: order.equipment || "",
      serial_number: order.serial_number || "",
      status: order.status,
      priority: order.priority.toString(),
      estimated_cost: order.estimated_cost?.toString() || "",
      estimated_date: order.estimated_date || "",
      notes: order.notes || "",
    });
    setDialogOpen(true);
  };

  const handleOpenDetail = (order: any) => {
    setViewingOrder(order);
    setDetailDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) return;

    setIsCreating(true);

    const orderData = {
      title: form.title,
      description: form.description || null,
      contact_id: form.contact_id || null,
      equipment: form.equipment || null,
      serial_number: form.serial_number || null,
      status: form.status,
      priority: parseInt(form.priority),
      estimated_cost: parseFloat(form.estimated_cost) || null,
      estimated_date: form.estimated_date || null,
      notes: form.notes || null,
    };

    if (editingOrder) {
      await updateOrder(editingOrder.id, orderData);
    } else {
      await createOrder(orderData);
    }

    setIsCreating(false);
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta OS?")) {
      await deleteOrder(id);
    }
  };

  const handleStatusChange = async (id: string, newStatus: OSStatus) => {
    await updateOrder(id, { status: newStatus });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Ordens de Serviço</h1>
            <p className="text-muted-foreground">
              Gerencie suas ordens de serviço e manutenções
            </p>
          </div>

          <Button variant="hero" onClick={handleOpenCreate}>
            <Plus className="w-4 h-4" />
            Nova OS
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título, nº ou cliente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OSStatus | "all")}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="all">Todos os status</option>
            {Object.entries(statusConfig).map(([value, config]) => (
              <option key={value} value={value}>
                {config.label}
              </option>
            ))}
          </select>
        </div>

        {/* Orders Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order, index) => {
            const status = statusConfig[order.status];
            const StatusIcon = status.icon;
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-card rounded-2xl border border-border shadow-card p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-xs text-muted-foreground">
                      OS #{order.order_number}
                    </span>
                    <h3 className="font-semibold line-clamp-1">{order.title}</h3>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${status.color}`}>
                    <StatusIcon className="w-3 h-3" />
                    {status.label}
                  </span>
                </div>

                {order.contact && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <User className="w-4 h-4" />
                    {order.contact.name}
                  </div>
                )}

                {order.equipment && (
                  <p className="text-sm text-muted-foreground mb-3">
                    <strong>Equipamento:</strong> {order.equipment}
                  </p>
                )}

                {order.estimated_cost && (
                  <p className="text-sm font-medium mb-3">
                    Estimativa: R$ {order.estimated_cost.toFixed(2)}
                  </p>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("pt-BR")}
                  </span>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenDetail(order)}
                      title="Ver detalhes"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(order)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(order.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12 bg-card rounded-2xl border border-border">
            <Wrench className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma OS encontrada</p>
          </div>
        )}

        {/* Order Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingOrder ? `Editar OS #${editingOrder.order_number}` : "Nova Ordem de Serviço"}
              </DialogTitle>
              <DialogDescription>
                Preencha as informações da ordem de serviço
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Título *</Label>
                <Input
                  placeholder="Descrição breve do serviço"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cliente</Label>
                  <select
                    value={form.contact_id}
                    onChange={(e) => setForm({ ...form, contact_id: e.target.value })}
                    className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Selecione um cliente</option>
                    {contacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as OSStatus })}
                    className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {Object.entries(statusConfig).map(([value, config]) => (
                      <option key={value} value={value}>
                        {config.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Equipamento</Label>
                  <Input
                    placeholder="Ex: Notebook Dell"
                    value={form.equipment}
                    onChange={(e) => setForm({ ...form, equipment: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Número de Série</Label>
                  <Input
                    placeholder="S/N do equipamento"
                    value={form.serial_number}
                    onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Descrição do Problema</Label>
                <Textarea
                  placeholder="Descreva o problema relatado..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Prioridade</Label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="1">Baixa</option>
                    <option value="2">Média</option>
                    <option value="3">Alta</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Custo Estimado</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={form.estimated_cost}
                    onChange={(e) => setForm({ ...form, estimated_cost: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Previsão</Label>
                  <Input
                    type="date"
                    value={form.estimated_date}
                    onChange={(e) => setForm({ ...form, estimated_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  placeholder="Notas adicionais..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  onClick={handleSubmit}
                  disabled={isCreating || !form.title.trim()}
                >
                  {isCreating ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Detail Dialog with Items */}
        <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>OS #{viewingOrder?.order_number} - {viewingOrder?.title}</span>
                {viewingOrder && (
                  <GenerateQuoteButton order={viewingOrder} variant="hero" size="sm" />
                )}
              </DialogTitle>
              <DialogDescription>
                Detalhes da ordem de serviço e itens
              </DialogDescription>
            </DialogHeader>

            {viewingOrder && (
              <div className="space-y-6 py-4">
                {/* Order Info */}
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  {viewingOrder.contact && (
                    <div>
                      <span className="text-muted-foreground">Cliente:</span>{" "}
                      <span className="font-medium">{viewingOrder.contact.name}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground">Status:</span>{" "}
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig[viewingOrder.status as OSStatus].color}`}>
                      {statusConfig[viewingOrder.status as OSStatus].label}
                    </span>
                  </div>
                  {viewingOrder.equipment && (
                    <div>
                      <span className="text-muted-foreground">Equipamento:</span>{" "}
                      <span className="font-medium">{viewingOrder.equipment}</span>
                    </div>
                  )}
                  {viewingOrder.serial_number && (
                    <div>
                      <span className="text-muted-foreground">Nº Série:</span>{" "}
                      <span className="font-medium">{viewingOrder.serial_number}</span>
                    </div>
                  )}
                </div>

                {viewingOrder.description && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Descrição:</span>
                    <p className="mt-1 text-foreground">{viewingOrder.description}</p>
                  </div>
                )}

                {/* Items Manager */}
                <ServiceOrderItemsManager
                  orderId={viewingOrder.id}
                  onTotalChange={(total) => {
                    // Update local state if needed
                  }}
                />

                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setDetailDialogOpen(false)}
                  >
                    Fechar
                  </Button>
                  <Button
                    variant="hero"
                    className="flex-1"
                    onClick={() => {
                      setDetailDialogOpen(false);
                      handleOpenEdit(viewingOrder);
                    }}
                  >
                    <Edit className="w-4 h-4" />
                    Editar OS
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

export default ServiceOrders;
