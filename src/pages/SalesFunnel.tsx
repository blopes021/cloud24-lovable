import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  DollarSign,
  User,
  Calendar,
  MoreHorizontal,
  Loader2,
  Target,
  TrendingUp,
  Phone,
  Edit,
  Trash2,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSalesFunnel, Deal, PipelineStage } from "@/hooks/useSalesFunnel";
import { useContacts } from "@/hooks/useContacts";

const SalesFunnel = () => {
  const { stages, deals, isLoading, createDeal, updateDeal, moveDeal, deleteDeal, getDealsByStage, getStageStats } = useSalesFunnel();
  const { contacts } = useContacts();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [draggedDeal, setDraggedDeal] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    contact_id: "",
    stage_id: "",
    value: "",
    probability: "50",
    expected_close_date: "",
    description: "",
    source: "",
    next_follow_up: "",
  });

  const resetForm = () => {
    setForm({
      title: "",
      contact_id: "",
      stage_id: stages[0]?.id || "",
      value: "",
      probability: "50",
      expected_close_date: "",
      description: "",
      source: "",
      next_follow_up: "",
    });
    setEditingDeal(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setForm((prev) => ({ ...prev, stage_id: stages[0]?.id || "" }));
    setDialogOpen(true);
  };

  const handleOpenEdit = (deal: Deal) => {
    setEditingDeal(deal);
    setForm({
      title: deal.title,
      contact_id: deal.contact_id || "",
      stage_id: deal.stage_id,
      value: deal.value.toString(),
      probability: deal.probability.toString(),
      expected_close_date: deal.expected_close_date || "",
      description: deal.description || "",
      source: deal.source || "",
      next_follow_up: deal.next_follow_up || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) return;

    const dealData = {
      title: form.title,
      contact_id: form.contact_id || null,
      stage_id: form.stage_id,
      value: parseFloat(form.value) || 0,
      probability: parseInt(form.probability) || 50,
      expected_close_date: form.expected_close_date || null,
      description: form.description || null,
      source: form.source || null,
      next_follow_up: form.next_follow_up || null,
    };

    if (editingDeal) {
      await updateDeal(editingDeal.id, dealData);
    } else {
      await createDeal(dealData);
    }

    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este negócio?")) {
      await deleteDeal(id);
    }
  };

  const handleDragStart = (dealId: string) => {
    setDraggedDeal(dealId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (stageId: string) => {
    if (draggedDeal) {
      await moveDeal(draggedDeal, stageId);
      setDraggedDeal(null);
    }
  };

  const stats = getStageStats();
  const totalValue = deals.reduce((sum, d) => sum + (d.value || 0), 0);
  const openDeals = deals.filter((d) => !d.won_at && !d.lost_at).length;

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
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Funil de Vendas</h1>
            <p className="text-muted-foreground">
              Gerencie seus negócios e oportunidades
            </p>
          </div>
          <Button onClick={handleOpenCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Negócio
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Negócios Ativos</CardTitle>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{openDeals}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
              <DollarSign className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taxa Conversão</CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {deals.length > 0
                  ? Math.round((deals.filter((d) => d.won_at).length / deals.length) * 100)
                  : 0}
                %
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Follow-ups Pendentes</CardTitle>
              <Phone className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {deals.filter((d) => d.next_follow_up && new Date(d.next_follow_up) <= new Date()).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kanban Board */}
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.slice(0, -1).map((stage) => (
            <div
              key={stage.id}
              className="flex-shrink-0 w-80"
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(stage.id)}
            >
              <div className="bg-card rounded-xl border border-border">
                <div
                  className="p-4 border-b border-border flex items-center justify-between"
                  style={{ borderTopColor: stage.color || "#6366f1", borderTopWidth: 3 }}
                >
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{stage.name}</h3>
                    <Badge variant="secondary">{getDealsByStage(stage.id).length}</Badge>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    R$ {stats.find((s) => s.stage.id === stage.id)?.totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 0 }) || 0}
                  </span>
                </div>

                <div className="p-2 space-y-2 min-h-[200px] max-h-[60vh] overflow-y-auto">
                  {getDealsByStage(stage.id).map((deal) => (
                    <DealCard
                      key={deal.id}
                      deal={deal}
                      onEdit={handleOpenEdit}
                      onDelete={handleDelete}
                      onDragStart={handleDragStart}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deal Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingDeal ? "Editar Negócio" : "Novo Negócio"}</DialogTitle>
            <DialogDescription>
              Preencha as informações do negócio
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Título *</Label>
              <Input
                placeholder="Nome do negócio"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cliente</Label>
                <Select value={form.contact_id || "none"} onValueChange={(v) => setForm({ ...form, contact_id: v === "none" ? "" : v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {contacts.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Etapa</Label>
                <Select value={form.stage_id} onValueChange={(v) => setForm({ ...form, stage_id: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {stages.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valor</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Probabilidade (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={form.probability}
                  onChange={(e) => setForm({ ...form, probability: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data Prevista</Label>
                <Input
                  type="date"
                  value={form.expected_close_date}
                  onChange={(e) => setForm({ ...form, expected_close_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Próximo Follow-up</Label>
                <Input
                  type="date"
                  value={form.next_follow_up}
                  onChange={(e) => setForm({ ...form, next_follow_up: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Origem</Label>
              <Select value={form.source || "none"} onValueChange={(v) => setForm({ ...form, source: v === "none" ? "" : v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Não informada</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="referral">Indicação</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="google">Google</SelectItem>
                  <SelectItem value="cold_call">Prospecção</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                placeholder="Detalhes do negócio..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleSubmit}>
              {editingDeal ? "Salvar" : "Criar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

interface DealCardProps {
  deal: Deal;
  onEdit: (deal: Deal) => void;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
}

function DealCard({ deal, onEdit, onDelete, onDragStart }: DealCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      draggable
      onDragStart={() => onDragStart(deal.id)}
      className="bg-background rounded-lg border border-border p-3 cursor-grab hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm line-clamp-1">{deal.title}</h4>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(deal)}>
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(deal.id)} className="text-destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {deal.contact && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
          <User className="w-3 h-3" />
          {deal.contact.name}
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-primary">
          R$ {deal.value.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
        </span>
        {deal.expected_close_date && (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {new Date(deal.expected_close_date).toLocaleDateString("pt-BR")}
          </span>
        )}
      </div>

      {deal.next_follow_up && new Date(deal.next_follow_up) <= new Date() && (
        <Badge variant="destructive" className="mt-2 text-xs">
          Follow-up pendente
        </Badge>
      )}
    </motion.div>
  );
}

export default SalesFunnel;
